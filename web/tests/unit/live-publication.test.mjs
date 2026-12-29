import { expect, it } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { sha256 } from '../../scripts/content-contract.mjs';
import { videoSample } from '../../scripts/video-range.mjs';
const run = promisify(execFile);
const script = fileURLToPath(new URL('../../scripts/verify-live.mjs', import.meta.url));

it.each([
  ['', 'valid'],
  ['/review', 'valid'],
  ['/review', 'missing'],
  ['', 'wrong range'],
  ['', 'missing sample'],
  ['', 'lost occurrence'],
])(
  'checks deployed videos in the main verification command under "%s" (%s)',
  async (basePath, scenario) => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'clinic-video-'));
    const file = '/assets/cardio/' + 'a'.repeat(64);
    const paths = [file + '.mp4', file + '.webm'];
    const bytes = Buffer.from(Array.from({ length: 128 }, (_, i) => i));
    const requests = [];
    let html;
    const server = createServer((req, res) => {
      const route = req.url.slice(basePath.length);
      if (route === '/') return res.end(html);
      if (route === '/robots.txt') return res.end('User-agent: *\nAllow: /');
      if (route === '/sitemap.xml') return res.end('<urlset/>');
      if (paths.includes(route)) {
        requests.push([req.url, req.headers.range]);
        if (route === paths[1] && scenario === 'missing') return res.writeHead(404).end();
        res.writeHead(206, {
          'Content-Type': route.endsWith('.mp4') ? 'video/mp4' : 'video/webm',
          'Content-Range': scenario === 'wrong range' ? 'bytes 0-31/128' : 'bytes 32-63/128',
        });
        return res.end(bytes.subarray(32, 64));
      }
      res.writeHead(404).end();
    });
    try {
      server.listen(0, '127.0.0.1');
      await once(server, 'listening');
      const origin = 'http://127.0.0.1:' + server.address().port;
      const site = origin + basePath + '/';
      html =
        '<link rel="canonical" href="' +
        site +
        '"><meta name="robots" content="noindex"><main><h1>Test</h1><video src="' +
        basePath +
        paths[0] +
        '"></video><video><source src="' +
        basePath +
        paths[0] +
        '"><source src="' +
        basePath +
        paths[1] +
        '"></video></main>';
      const videos = Object.fromEntries(paths.map((path) => [path, videoSample(bytes)]));
      if (scenario === 'missing sample') delete videos[paths[1]];
      const manifest = {
        origin,
        basePath,
        commit: 'fixture',
        mode: 'review',
        videos,
        routes: [
          {
            path: '/',
            indexable: false,
            sha256: sha256(html),
            videoPaths: scenario === 'lost occurrence' ? paths : [paths[0], ...paths],
          },
        ],
      };
      await fs.mkdir(path.join(dir, 'reports'));
      await fs.writeFile(path.join(dir, 'reports/build-manifest.json'), JSON.stringify(manifest));
      const result = run(process.execPath, [script], {
        cwd: dir,
        env: { ...process.env, DEPLOY_URL: site, EXPECTED_MODE: 'review', EXPECTED_SHA: 'fixture' },
        timeout: 10000,
      });
      if (scenario === 'valid') await result;
      else await expect(result).rejects.toThrow(/video/i);
      const report = JSON.parse(
        await fs.readFile(path.join(dir, 'reports/live-verification.json'), 'utf8'),
      );
      if (scenario === 'valid') {
        expect(requests.sort()).toEqual(paths.map((p) => [basePath + p, 'bytes=32-63']));
        expect(report.videos).toHaveLength(2);
        expect(report.videos.every((item) => item.ok)).toBe(true);
      } else expect(report.failures.length).toBeGreaterThan(0);
    } finally {
      server.closeAllConnections();
      server.close();
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
);

it.each([
  ['review', [], 'Publication mode mismatch'],
  ['production', [{ path: '/', indexable: false }], 'must contain indexable patient pages'],
])(
  'rejects a %s manifest that cannot satisfy a public release before any fetch',
  async (mode, routes, message) => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'clinic-publication-'));
    try {
      await fs.mkdir(path.join(dir, 'reports'));
      await fs.writeFile(
        path.join(dir, 'reports/build-manifest.json'),
        JSON.stringify({ mode, routes }),
      );
      await expect(
        run(process.execPath, [script], {
          cwd: dir,
          env: { ...process.env, EXPECTED_MODE: 'production' },
          timeout: 10000,
        }),
      ).rejects.toThrow(message);
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
);
