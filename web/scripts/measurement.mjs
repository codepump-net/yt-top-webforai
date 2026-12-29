export function citationBelongsToSite(citation, site) {
  try {
    const candidate = new URL(citation);
    const expected = new URL(site);
    const prefix = expected.pathname.replace(/\/$/, '');
    return (
      candidate.origin === expected.origin &&
      (prefix === '' ||
        candidate.pathname === prefix ||
        candidate.pathname.startsWith(prefix + '/'))
    );
  } catch {
    return false;
  }
}
// Map keys use identity but property lookup coerces arrays to strings. Accept one key type.
function validateVersion(catalog, version) {
  if (typeof version !== 'string' || !version.trim())
    throw new Error('Invalid measurement catalog version');
  if (
    catalog.version &&
    version !== catalog.version &&
    !Object.hasOwn(catalog.previousVersions ?? {}, version)
  )
    throw new Error('Unknown measurement catalog version');
}

// Resolve the default before grouping so the duplicate key and the report use the same version.
export function versionedObservations(rows, catalog) {
  if (!Array.isArray(rows)) throw new Error('Observation array required');
  return rows.map((row) => {
    const version = row.querySetVersion === undefined ? catalog.version : row.querySetVersion;
    if (version !== undefined) validateVersion(catalog, version);
    return row.querySetVersion === version ? row : { ...row, querySetVersion: version };
  });
}

// Catalogs are append-only. A previous run keeps the denominator used at collection time.
export function entriesForVersion(catalog, version) {
  validateVersion(catalog, version);
  const entries = catalog.queries ?? catalog.scenarios;
  if (version === catalog.version) return entries;
  const count = catalog.previousVersions?.[version];
  if (!Number.isInteger(count) || count < 1 || count > entries.length)
    throw new Error('Unknown measurement catalog version');
  return entries.slice(0, count);
}

export function mentionRates(rows, clinicAliases, siteAliases = []) {
  const matches = (row, names) =>
    names.some((name) => row.answer.toLowerCase().includes(name.toLowerCase()));
  const rate = (names) =>
    rows.length ? rows.filter((row) => matches(row, names)).length / rows.length : null;
  return {
    brandMentionRate: rate([...clinicAliases, ...siteAliases]),
    clinicMentionRate: rate(clinicAliases),
    siteMentionRate: rate(siteAliases),
  };
}

export function measureObservations(
  input,
  queries,
  site,
  aliases,
  originalSites = [],
  options = {},
) {
  if (!Array.isArray(input) || !Array.isArray(queries) || !aliases.length)
    throw new Error('Observation array, queries and aliases required');
  const { legacySites = [], siteAliases = [] } = options;
  const ids = new Set(queries.map((q) => q.id));
  const targets = new Map(queries.filter((q) => q.target).map((q) => [q.id, q.target]));
  const seen = new Set();
  const groups = new Map();
  for (const row of versionedObservations(input, options)) {
    if (
      !ids.has(row.queryId) ||
      !['ok', 'error'].includes(row.status) ||
      !row.engine ||
      !row.period ||
      !row.language ||
      !row.runId
    )
      throw new Error('Invalid observation identity');
    const key = JSON.stringify([
      row.engine,
      row.period,
      row.language,
      row.model ?? null,
      row.region ?? null,
      row.searchMode ?? null,
      row.querySetVersion ?? null,
    ]);
    const unique = [key, row.queryId, row.runId].join('|');
    if (seen.has(unique)) throw new Error('Duplicate observation');
    seen.add(unique);
    if (
      row.status === 'ok' &&
      (typeof row.answer !== 'string' ||
        !row.answer.trim() ||
        !Array.isArray(row.citations) ||
        row.citations.some((c) => typeof c !== 'string'))
    )
      throw new Error('Successful observation requires answer and citation URLs');
    if (row.accurate !== undefined && (typeof row.accurate !== 'boolean' || !row.reviewer))
      throw new Error('Accuracy requires a human label and reviewer');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return [...groups].map(([key, rows]) => {
    const good = rows.filter((r) => r.status === 'ok');
    const labeled = good.filter((r) => typeof r.accurate === 'boolean' && r.reviewer);
    const [engine, period, language, model, region, searchMode, querySetVersion] = JSON.parse(key);
    const current = (r) => r.citations.some((c) => citationBelongsToSite(c, site));
    const legacy = (r) =>
      r.citations.some((c) => legacySites.some((s) => citationBelongsToSite(c, s)));
    const citedNew = (r) => current(r) || legacy(r);
    const targeted = good.filter((r) => targets.has(r.queryId));
    const targetCount = targeted.filter((r) =>
      r.citations.some((c) =>
        [site, ...legacySites].some(
          (s) =>
            citationBelongsToSite(c, s) &&
            new URL(c).pathname === new URL(targets.get(r.queryId).replace(/^\//, ''), s).pathname,
        ),
      ),
    ).length;
    const citedOriginal = (r) =>
      r.citations.some((c) => originalSites.some((s) => citationBelongsToSite(c, s)));
    const newCount = good.filter(citedNew).length;
    const originalCount = good.filter(citedOriginal).length;
    const eitherCount = good.filter((r) => citedNew(r) || citedOriginal(r)).length;
    return {
      engine,
      period,
      language,
      model,
      region,
      searchMode,
      querySetVersion,
      attempts: rows.length,
      validAnswers: good.length,
      errors: rows.length - good.length,
      queryCoverage: ids.size ? new Set(good.map((r) => r.queryId)).size / ids.size : null,
      newSiteCitedAnswers: newCount,
      currentSiteCitedAnswers: good.filter(current).length,
      legacySiteCitedAnswers: good.filter(legacy).length,
      targetCitedAnswers: targetCount,
      targetCitationRate: targeted.length ? targetCount / targeted.length : null,
      originalSiteCitedAnswers: originalCount,
      eitherSiteCitedAnswers: eitherCount,
      citationRate: good.length ? newCount / good.length : null,
      originalSiteCitationRate: good.length ? originalCount / good.length : null,
      eitherSiteCitationRate: good.length ? eitherCount / good.length : null,
      ...mentionRates(good, aliases, siteAliases),
      humanLabeledAnswers: labeled.length,
      accuracyRate: labeled.length
        ? labeled.filter((r) => r.accurate).length / labeled.length
        : null,
    };
  });
}
