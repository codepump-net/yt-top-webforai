import { expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import queries from '../../../content/measurement-queries.json' with { type: 'json' };
import conversations from '../../../content/measurement-conversations.json' with { type: 'json' };
import pages from '../../../content/pages.json' with { type: 'json' };
import rhythm from '../../../content/arrhythmia.json' with { type: 'json' };
import muscle from '../../../content/cardiomyopathy.json' with { type: 'json' };
import { measureObservations, entriesForVersion } from '../../scripts/measurement.mjs';
import { measureConversations } from '../../scripts/conversation-measurement.mjs';

const targetIds = [
  'cardio-arrhythmia',
  'cardio-arrhythmia-tests',
  'cardio-cardiomyopathy',
  ...rhythm.cards.map((c) => c.id),
  ...muscle.cards.map((c) => c.id),
];
const paths = pages.filter((p) => targetIds.includes(p.id)).map((p) => p.path);
const canonical = 'https://yttop.kr';
const legacy = 'https://codepump-net.github.io/yt-top-webforai';
const base = {
  engine: 'synthetic-test',
  period: 'test',
  language: 'ko',
  status: 'ok',
  answer: 'TOP 건강백과',
};

function withReports(check) {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'geo-catalog-'));
  const cwd = path.join(workspace, 'web');
  try {
    fs.mkdirSync(cwd);
    fs.mkdirSync(path.join(workspace, 'content'));
    for (const name of ['queries', 'conversations']) {
      const file = 'measurement-' + name + '.json';
      fs.copyFileSync('../content/' + file, path.join(workspace, 'content', file));
    }
    const run = (command, rows) => {
      const file = path.join(cwd, 'fixture.json');
      fs.writeFileSync(file, JSON.stringify(rows));
      const output = JSON.parse(
        execFileSync(process.execPath, [path.resolve('scripts/' + command + '.mjs'), file], {
          cwd,
          encoding: 'utf8',
          stdio: 'pipe',
        }),
      );
      const name = command === 'measure' ? 'ai-observations.json' : 'ai-conversations.json';
      const report = JSON.parse(fs.readFileSync(path.join(cwd, 'reports', name), 'utf8'));
      expect(report.metrics).toEqual(output);
      const versions = [...new Set(output.map((metric) => metric.querySetVersion))];
      expect(report.version).toBe(versions.length === 1 ? versions[0] : null);
      if (command === 'measure') {
        expect(report.catalogVersion).toBe(queries.version);
        expect(report.versions).toEqual(versions);
      }
      return output;
    };
    check(run);
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true });
  }
}

it('passes both catalogs to the command-line reports, keeping synthetic observations isolated', () => {
  withReports((run) => {
    const singles = queries.queries
      .filter((q) => paths.includes(q.target))
      .map((q) => ({
        ...base,
        queryId: q.id,
        querySetVersion: queries.version,
        runId: '1',
        citations: [canonical + q.target],
      }));
    const [now, old] = run('measure', [
      ...singles,
      {
        ...base,
        queryId: queries.queries[0].id,
        querySetVersion: '2026-09-28-v4',
        runId: '1',
        citations: [legacy + queries.queries[0].target],
      },
    ]);
    expect(now).toMatchObject({
      currentSiteCitedAnswers: 33,
      targetCitedAnswers: 33,
      siteMentionRate: 1,
    });
    expect(old).toMatchObject({
      queryCoverage: 1 / 73,
      legacySiteCitedAnswers: 1,
      targetCitationRate: 1,
    });
    const turns = conversations.scenarios
      .filter((s) => paths.includes(s.turns[0].target))
      .flatMap((s) =>
        s.turns.map((t) => ({
          ...base,
          scenarioId: s.id,
          turn: t.turn,
          prompt: t.prompt,
          conversationId: s.id,
          historyMode: 'same-thread',
          querySetVersion: conversations.version,
          citations: [canonical + t.target],
        })),
      );
    const [threads] = run('measure-conversations', turns);
    expect(threads).toMatchObject({
      completeConversations: 11,
      currentSiteCitedAnswers: 33,
      targetCitedAnswers: 33,
      siteMentionRate: 1,
      continuedCitationRate: 1,
    });
  });
});

it('reports coverage using each historical single-question denominator and rejects later IDs', () => {
  withReports((run) => {
    const versions = ['2026-09-11-v2', '2026-09-25-v3', '2026-09-28-v4', queries.version];
    const rows = versions.map((querySetVersion) => ({
      ...base,
      queryId: queries.queries[0].id,
      runId: '1',
      citations: [],
      querySetVersion,
    }));
    const metrics = run('measure', rows);
    expect(metrics.map((m) => m.querySetVersion)).toEqual(versions);
    expect(metrics.map((m) => m.queryCoverage)).toEqual([1 / 32, 1 / 53, 1 / 73, 1 / 106]);
    expect(run('measure', [rows[0]])).toEqual([metrics[0]]);
    expect(() => run('measure', [{ ...rows[0], queryId: queries.queries[32].id }])).toThrow(
      /Invalid observation/,
    );
    expect(() => run('measure', [{ ...rows[0], querySetVersion: 'bogus' }])).toThrow(
      /Unknown measurement/,
    );
  });
});

it('rejects non-string versions before grouping or looking up a historical catalog', () => {
  withReports((run) => {
    const single = { ...base, queryId: queries.queries[0].id, runId: '1', citations: [] };
    for (const version of [['2026-09-11-v2'], {}, 1, null, '', '  ']) {
      const row = { ...single, querySetVersion: version };
      expect(() => run('measure', [row, row])).toThrow(/version/i);
      expect(() => entriesForVersion(queries, version)).toThrow(/version/i);
    }
    const s = conversations.scenarios[0];
    const turn = s.turns[0];
    const row = {
      ...base,
      scenarioId: s.id,
      turn: turn.turn,
      prompt: turn.prompt,
      conversationId: '1',
      historyMode: 'same-thread',
      citations: [],
      querySetVersion: ['2026-09-25-v1'],
    };
    expect(() => run('measure-conversations', [row])).toThrow(/version/i);
  });
});

it('uses the same current version for grouping, duplicate detection and reports', () => {
  withReports((run) => {
    const single = { ...base, queryId: queries.queries[0].id, runId: '1', citations: [] };
    const explicit = { ...single, querySetVersion: queries.version };
    expect(run('measure', [single, { ...explicit, runId: '2' }])).toMatchObject([
      { querySetVersion: queries.version, attempts: 2, queryCoverage: 1 / 106 },
    ]);
    expect(() => run('measure', [single, explicit])).toThrow(/Duplicate/);
  });
});

it('normalizes omitted conversation versions and rejects mixed historical threads', () => {
  withReports((run) => {
    const s = conversations.scenarios[0];
    const rows = s.turns.map((t) => ({
      ...base,
      scenarioId: s.id,
      turn: t.turn,
      prompt: t.prompt,
      historyMode: 'same-thread',
      conversationId: '1',
      citations: [],
    }));
    rows[1].querySetVersion = conversations.version;
    expect(run('measure-conversations', rows)).toMatchObject([
      { querySetVersion: conversations.version, completeConversations: 1, attempts: 3 },
    ]);
    expect(() =>
      run('measure-conversations', [
        ...rows,
        { ...rows[0], querySetVersion: conversations.version },
      ]),
    ).toThrow(/Duplicate/);
    expect(() =>
      run('measure-conversations', [
        { ...rows[0], querySetVersion: '2026-09-25-v1' },
        ...rows.slice(1),
      ]),
    ).toThrow(/version mismatch/);
  });
});

it('covers every new and revised URL in single questions and follow-ups with real targets', () => {
  expect(paths).toHaveLength(33);
  for (const catalog of [queries, conversations]) {
    expect(catalog.site).toBe(canonical + '/');
    expect(catalog.legacySites).toContain(legacy + '/');
    const entries = catalog.queries ?? catalog.scenarios;
    expect(new Set(entries.map((x) => x.id)).size).toBe(entries.length);
    const targets = entries.flatMap((x) => x.turns ?? [x]).map((t) => t.target);
    expect(targets).toEqual(expect.arrayContaining(paths));
    for (const url of targets)
      expect(
        pages.some((p) => p.path === url && p.indexable),
        url,
      ).toBe(true);
  }
  for (const s of conversations.scenarios.filter((s) =>
    s.turns.some((t) => paths.includes(t.target)),
  )) {
    expect(s.turns.map((t) => t.turn)).toEqual([1, 2, 3]);
    for (const t of s.turns) {
      expect(t.accuracyChecks.length).toBeGreaterThan(0);
      expect(t.brandPrompted).toBe(/영통탑내과|TOP 건강백과/.test(t.prompt));
    }
  }
});
it('retains previous question sets without changing their coverage denominators', () => {
  expect(entriesForVersion(queries, '2026-09-28-v4')).toHaveLength(73);
  expect(entriesForVersion(conversations, '2026-09-25-v1')).toHaveLength(13);
  expect(() => entriesForVersion(conversations, 'unrecognized')).toThrow(/version/i);
});
it('counts a current or former URL once per answer, separates clinic and site mentions and checks the target path', () => {
  const q = queries.queries.find((q) => q.target === '/diseases/cardio/atrial-flutter/');
  const rows = [
    [base.answer, [canonical + q.target + '?ref=ai#x', legacy + q.target]],
    ['영통탑내과', [canonical + '/visit/', 'https://yttop.co.kr/']],
    ['top건강백과', [legacy + q.target]],
    ['other', ['https://yttop.kr.example.com/' + q.target, legacy + '-other/' + q.target]],
  ].map(([answer, citations], i) => ({
    ...base,
    answer,
    citations,
    queryId: q.id,
    runId: String(i),
  }));
  const [metrics] = measureObservations(
    rows,
    queries.queries,
    queries.site,
    queries.aliases,
    queries.originalSites,
    queries,
  );
  expect(metrics).toMatchObject({
    querySetVersion: queries.version,
    newSiteCitedAnswers: 3,
    currentSiteCitedAnswers: 2,
    legacySiteCitedAnswers: 2,
    originalSiteCitedAnswers: 1,
    eitherSiteCitedAnswers: 3,
    brandMentionRate: 0.75,
    clinicMentionRate: 0.25,
    siteMentionRate: 0.5,
    targetCitedAnswers: 2,
    targetCitationRate: 0.5,
  });
});
it('counts target citations across a full thread, excluding brand prompts from spontaneous mentions', () => {
  const s = conversations.scenarios.find(
    (s) => s.turns.every((t) => paths.includes(t.target)) && s.turns[2].brandPrompted,
  );
  const rows = s.turns.map((t) => ({
    ...base,
    ...t,
    scenarioId: s.id,
    conversationId: '1',
    historyMode: 'same-thread',
    citations: [canonical + t.target + '#source'],
    answer: t.turn === 3 ? '영통탑내과' : 'TOP 건강백과',
  }));
  const [metrics] = measureConversations(
    rows,
    conversations.scenarios,
    conversations.site,
    conversations.aliases,
    conversations.originalSites,
    conversations,
  );
  expect(metrics).toMatchObject({
    querySetVersion: conversations.version,
    newSiteCitedAnswers: 3,
    continuedCitationRate: 1,
    targetCitedAnswers: 3,
    unpromptedAnswers: 2,
    unpromptedBrandMentionRate: 1,
    unpromptedSiteMentionRate: 1,
    unpromptedClinicMentionRate: 0,
  });
});
