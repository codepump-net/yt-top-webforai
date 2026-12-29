import fs from 'node:fs/promises';
import { measureConversations } from './conversation-measurement.mjs';
import { entriesForVersion, versionedObservations } from './measurement.mjs';
const file = process.argv[2];
if (!file)
  throw new Error('Usage: npm run measure:conversations -- path/to/private-observations.json');
const catalog = JSON.parse(await fs.readFile('../content/measurement-conversations.json', 'utf8'));
const rows = versionedObservations(JSON.parse(await fs.readFile(file, 'utf8')), catalog);
const version = rows[0]?.querySetVersion ?? catalog.version;
if (rows.some((r) => r.querySetVersion !== version)) throw new Error('Scenario version mismatch');
const metrics = measureConversations(
  rows,
  entriesForVersion(catalog, version),
  catalog.site,
  catalog.aliases,
  catalog.originalSites,
  catalog,
);
await fs.mkdir('reports', { recursive: true });
await fs.writeFile(
  'reports/ai-conversations.json',
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      site: catalog.site,
      version,
      metrics,
      note: 'Observed samples only. Failed and incomplete conversations remain explicit. No causal lift claim.',
    },
    null,
    2,
  ),
);
console.log(JSON.stringify(metrics, null, 2));
