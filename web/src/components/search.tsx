'use client';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, Search as SearchIcon } from 'lucide-react';

export type SearchItem = {
  title: string;
  description: string;
  category: string;
  categories?: string[];
  url: string;
  text: string;
  headings?: string;
  detail?: boolean;
  guideRole?: string;
  external?: boolean;
  aliases?: string;
};
const inCategory = (item: SearchItem, category: string) =>
  category === '전체' || (item.categories ?? [item.category]).includes(category);
const subscribeToUrl = (callback: () => void) => {
  window.addEventListener('popstate', callback);
  window.addEventListener('hashchange', callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener('hashchange', callback);
  };
};
const queryFromUrl = () =>
  (
    new URLSearchParams(window.location.hash.slice(1)).get('q') ??
    new URLSearchParams(window.location.search).get('q') ??
    ''
  ).slice(0, 120);
const emptyQuery = () => '';
export function Search({
  items,
  label = '궁금한 검사나 진료를 찾아보세요',
  filter = false,
  alphabetical = false,
  categories: orderedCategories,
  idlePrompt = false,
  sitemapUrl,
  fullTextIndexUrl,
}: {
  items: SearchItem[];
  label?: string;
  filter?: boolean;
  alphabetical?: boolean;
  categories?: string[];
  idlePrompt?: boolean;
  sitemapUrl?: string;
  fullTextIndexUrl?: string;
}) {
  const initialQuery = useSyncExternalStore(subscribeToUrl, queryFromUrl, emptyQuery);
  const [editedQuery, setQuery] = useState<string | null>(null);
  const query = editedQuery ?? initialQuery;
  const [searchFocused, setSearchFocused] = useState(false);
  const [indexTexts, setIndexTexts] = useState<Map<string, string> | null>(null);
  const [indexFailed, setIndexFailed] = useState(false);
  const needsIndex = searchFocused || Boolean(query.trim());
  useEffect(() => {
    if (!fullTextIndexUrl || !needsIndex) return;
    const controller = new AbortController();
    fetch(fullTextIndexUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Search index unavailable');
        return response.json() as Promise<SearchItem[]>;
      })
      .then((index) => setIndexTexts(new Map(index.map((item) => [item.url, item.text]))))
      .catch(() => {
        if (!controller.signal.aborted) setIndexFailed(true);
      });
    return () => controller.abort();
  }, [fullTextIndexUrl, needsIndex]);
  const [category, setCategory] = useState('전체');
  const [showAll, setShowAll] = useState(false);
  const waiting = idlePrompt && !query.trim() && category === '전체' && !showAll;
  const input = useRef<HTMLInputElement>(null);
  const categories = ['전체', ...(orderedCategories ?? [...new Set(items.map((p) => p.category))])];
  const results = useMemo(() => {
    if (waiting) return [];
    const normalize = (value: string) =>
      value.normalize('NFKC').toLocaleLowerCase('ko').trim().replace(/\s+/g, ' ');
    const phrase = normalize(query);
    const words = phrase.split(' ').filter(Boolean);
    const candidates = items.filter((p) => inCategory(p, category));
    if (!words.length)
      return alphabetical
        ? candidates.sort((a, b) => a.title.localeCompare(b.title, 'ko'))
        : candidates;
    return candidates
      .map((item) => {
        const title = normalize(item.title),
          description = normalize(item.description);
        const text = normalize(indexTexts?.get(item.url) ?? item.text);
        const headings = normalize(item.headings ?? '');
        const terms = normalize(`${item.category} ${item.aliases ?? ''}`);
        if (
          !words.every((word) =>
            `${title} ${description} ${headings} ${text} ${terms}`.includes(word),
          )
        )
          return null;
        let score = 0;
        if (phrase) {
          score =
            title === phrase
              ? 10000
              : title.startsWith(phrase)
                ? 9000
                : title.includes(phrase)
                  ? 8000
                  : 0;
          score += words.reduce(
            (total, word) =>
              total +
              (title.includes(word)
                ? 500
                : headings.includes(word)
                  ? 80
                  : description.includes(word)
                    ? 40
                    : 1),
            0,
          );
          // For equally relevant body matches, prefer the dedicated patient guide.
          if (item.detail) score += 4;
        }
        return { item, score };
      })
      .filter((result) => result !== null)
      .sort(
        (a, b) =>
          b.score - a.score || (alphabetical ? a.item.title.localeCompare(b.item.title, 'ko') : 0),
      )
      .map(({ item }) => item);
  }, [items, query, category, alphabetical, waiting, indexTexts]);
  return (
    <div className={`search-widget ${alphabetical ? 'encyclopedia-search' : ''}`}>
      <label className="search-label" htmlFor="site-query">
        {label}
      </label>
      <div className="search-field">
        <SearchIcon size={22} />
        <input
          ref={input}
          id="site-query"
          type="search"
          value={query}
          onFocus={() => setSearchFocused(true)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            alphabetical ? '증상이나 질환 이름을 입력하세요' : '예: 심장초음파, 내시경, 진료시간'
          }
          autoComplete="off"
          maxLength={120}
          aria-describedby="search-privacy"
        />
      </div>
      <p className="small search-privacy" id="search-privacy">
        증상이나 검사 이름으로 검색하세요. 이름·연락처·주민등록번호 등 개인정보는 입력하지 마세요.
      </p>
      {filter && (
        <div className="filter-row" role="group" aria-label="분야 선택">
          {categories.map((c) => (
            <button
              type="button"
              key={c}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}{' '}
              <span className="filter-count">
                {c === '전체' ? items.length : items.filter((p) => inCategory(p, c)).length}개
              </span>
            </button>
          ))}
        </div>
      )}
      <noscript>
        <p className="notice-box">
          {idlePrompt && sitemapUrl ? (
            <a href={sitemapUrl}>전체 페이지에서 필요한 안내를 선택하세요.</a>
          ) : (
            '아래 전체 목록에서 필요한 안내를 선택할 수 있습니다.'
          )}
        </p>
      </noscript>
      {alphabetical && (
        <p className="small">
          전체 목록은 가나다순입니다. 검색하면 관련도가 높은 안내부터 보여드립니다.
        </p>
      )}
      <p className="result-count" role="status" aria-live="polite">
        {waiting ? (
          '검색어를 입력하거나 분야를 선택해 주세요.'
        ) : (
          <>
            {category !== '전체' ? `${category} · ` : ''}
            {query.trim() ? `“${query.trim()}” 검색 결과 ` : category === '전체' ? '전체 ' : ''}
            {results.length}개
          </>
        )}
      </p>
      {waiting && sitemapUrl && (
        <a className="text-link" href={sitemapUrl}>
          전체 페이지에서 찾기
        </a>
      )}
      {fullTextIndexUrl && query.trim() && !indexTexts && (
        <p className="small" role="status">
          {indexFailed
            ? '본문 검색을 불러오지 못했습니다. 제목과 증상 이름으로 안내를 찾을 수 있습니다.'
            : '본문에서도 검색하고 있습니다.'}
        </p>
      )}
      <div className="search-results library-grid">
        {!waiting &&
          results.map((p) => (
            <a
              href={p.url}
              key={p.url}
              className="result-card library-card"
              target={p.external ? '_blank' : undefined}
              rel={p.external ? 'noopener noreferrer' : undefined}
            >
              <div>
                <span className="eyebrow">
                  {category === '전체' ? p.category : category}
                  {p.guideRole ? ` · ${p.guideRole}` : ''}
                </span>
                <h2>{p.title}</h2>
                <p>{p.description}</p>
                {p.external && (
                  <span className="card-link">
                    병원 홈페이지에서 보기 <span className="sr-only"> (새 창)</span>
                  </span>
                )}
              </div>
              <ArrowUpRight size={22} />
            </a>
          ))}
      </div>
      {!waiting &&
        results.length === 0 &&
        (!fullTextIndexUrl || !query.trim() || indexTexts || indexFailed) && (
          <div className="empty-state">
            <h2>{query.trim() ? '검색 결과가 없습니다.' : '이 분야에 등록된 안내가 없습니다.'}</h2>
            <p>
              {query.trim()
                ? '다른 검사 이름이나 짧은 단어로 검색해 주세요.'
                : '전체 목록에서 다른 증상·질환 안내를 살펴보세요.'}
            </p>
            <button
              className="button secondary"
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('전체');
                setShowAll(true);
                input.current?.focus();
              }}
            >
              전체 목록 보기
            </button>
          </div>
        )}
    </div>
  );
}
