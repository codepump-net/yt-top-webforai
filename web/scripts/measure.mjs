import fs from 'node:fs/promises';
import { entriesForVersion, measureObservations, versionedObservations } from './measurement.mjs';
const file = process.argv[2];
if (!file) throw new Error('Usage: npm run measure -- path/to/private-observations.json');
const catalog = JSON.parse(await fs.readFile('../content/measurement-queries.json', 'utf8'));
const observations = versionedObservations(JSON.parse(await fs.readFile(file, 'utf8')), catalog);
const groups = Map.groupBy(observations, (row) => row.querySetVersion);
const metrics = [...groups].flatMap(([version, rows]) =>
  measureObservations(
    rows,
    entriesForVersion(catalog, version),
    catalog.site,
    catalog.aliases,
    catalog.originalSites ?? [],
    catalog,
  ),
);
await fs.mkdir('reports', { recursive: true });
await fs.writeFile(
  'reports/ai-observations.json',
  JSON.stringify(
    {
      site: catalog.site,
      version: groups.size === 1 ? observations[0].querySetVersion : null,
      catalogVersion: catalog.version,
      versions: [...groups.keys()],
      generatedAt: new Date().toISOString(),
      metrics,
      note: 'Observed samples only; no causal lift or high-frequency claim. Error responses are excluded from answer denominators.',
    },
    null,
    2,
  ),
);
console.log(JSON.stringify(metrics, null, 2));
