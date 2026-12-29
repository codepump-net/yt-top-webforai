type Entry = { id: string; label: string };

// The static reader is usable while the deferred application scripts download.
// Capture intent before hydration without treating the browser's fragment scroll as input.
const watchInitialFragment = `
if (location.hash) {
  const guard = new AbortController();
  document.currentScript.fragmentGuard = guard;
  for (const event of ['wheel', 'pointerdown', 'keydown', 'touchmove']) {
    window.addEventListener(event, () => guard.abort(), { passive: true, signal: guard.signal });
  }
}`;

// Group starts are stable manuscript anchors, independent of section numbering in the layout.
const topics: Record<string, Record<string, string>> = {
  'cardio-dilated-cardiomyopathy': {
    p1: '질환과 증상',
    p5: '진단과 심전도',
    p8: '초음파와 MRI',
    p13: '가족검진',
    p15: '약물과 기기 치료',
    p18: '추적 관찰과 진료 준비',
  },
  'cardio-hypertrophic-cardiomyopathy': {
    p1: '질환과 증상',
    p5: '심전도와 심장초음파',
    p8: '유출로와 MRI',
    p12: '치료와 예방',
    p16: '가족검진',
    p18: '운동과 진료 준비',
  },
  'cardio-restrictive-cardiomyopathy': {
    p1: '질환과 증상',
    p5: '기본 검사와 심전도',
    p7: '초음파와 정밀검사',
    p12: '원인별 치료와 관리',
    p15: '가족검진',
    p16: '경과와 진료 준비',
  },
  'cardio-arrhythmogenic-cardiomyopathy': {
    p1: '질환과 증상',
    p4: '심전도와 홀터검사',
    p8: '영상 검사와 진단',
    p13: '치료와 예방',
    p16: '운동과 가족검진',
    p19: '경과와 진료 준비',
  },
};
function sectionLinks(entries: Entry[]) {
  return entries.map((entry) => (
    <a key={entry.id} href={'#' + entry.id}>
      {entry.label}
    </a>
  ));
}
export function ArticleNavigation({
  pageId,
  label,
  entries,
  expandable,
}: {
  pageId: string;
  label: string;
  entries: Entry[];
  expandable?: boolean;
}) {
  const groups: { title: string; links: Entry[] }[] = [];
  const headings = topics[pageId];
  if (headings) {
    for (const entry of entries) {
      const title = headings[entry.id];
      if (title) groups.push({ title, links: [] });
      groups.at(-1)?.links.push(entry);
    }
  } else if (expandable && entries.length > 8) {
    groups.push({ title: '나머지 목차 ' + (entries.length - 8) + '개', links: entries.slice(8) });
  }
  return (
    <aside className="article-sidebar">
      {expandable && (
        <script
          id="reader-fragment-guard"
          dangerouslySetInnerHTML={{ __html: watchInitialFragment }}
        />
      )}
      <details className="article-toc sidebar-box">
        <summary>{label}</summary>
        <nav className="toc-content" aria-label={label}>
          {!headings && sectionLinks(entries.slice(0, 8))}
          {groups.map((group) => (
            <details className="more-sections" key={group.title}>
              <summary>{group.title}</summary>
              {sectionLinks(group.links)}
            </details>
          ))}
        </nav>
      </details>
    </aside>
  );
}
