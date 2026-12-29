import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { expect, it } from 'vitest';
import pages from '../../../content/pages.json' with { type: 'json' };
import questions from '../../../content/measurement-queries.json' with { type: 'json' };
import conversations from '../../../content/measurement-conversations.json' with { type: 'json' };

it('keeps all patient routes including the disease hubs and measurement counts in sync', () => {
  execFileSync(process.execPath, ['../docs/tools/update-inventory.mjs', '--check']);
  const inventory = JSON.parse(fs.readFileSync('../docs/architecture/inventory.json', 'utf8'));
  const hubs = pages.filter((p) => p.template === 'disease-hub');
  expect(hubs.map((p) => p.id)).toEqual(
    expect.arrayContaining(['cardio-arrhythmia', 'cardio-cardiomyopathy']),
  );
  expect(inventory.routes.total).toBe(pages.length);
  expect(inventory.routes.byTemplate['disease-hub']).toBe(hubs.length);
  expect(inventory.features.reduce((sum, row) => sum + row.primaryRouteCount, 0)).toBe(
    pages.length,
  );
  const csv = fs.readFileSync('../docs/product/route-catalog.csv', 'utf8').split('\n');
  for (const hub of hubs) {
    const row = csv.find((line) => line.startsWith('"' + hub.id + '",'));
    expect(row).toContain('"F03"');
  }
  expect(inventory.content).toMatchObject({
    measurementQuestions: questions.queries.length,
    conversationScenarios: conversations.scenarios.length,
    conversationTurns: conversations.scenarios.flatMap((s) => s.turns).length,
  });
});
