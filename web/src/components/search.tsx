'use client';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search as SearchIcon } from 'lucide-react';
import {
  focusSearchResult,
  forgetSearch,
  previousSearch,
  rememberSearch,
  type SearchPosition,
} from '@/lib/reader-history';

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
  exactTerms?: string[];
};
const inCategory = (item: SearchItem, category: string) =>
  category === '전체' || (item.categories ?? [item.category]).includes(category);
const queryFromUrl = () =>
  (
    new URLSearchParams(window.location.hash.slice(1)).get('q') ??
    new URLSearchParams(window.location.search).get('q') ??
    ''
  ).slice(0, 120);
const normalize = (value: string) =>
  value
    .normalize('NFKC')
    .toLocaleLowerCase('ko')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/(?<!\d)2\s*(?:대|:)\s*1(?!\d)/g, '2:1');

function prepareItem(item: SearchItem, indexTexts: Map<string, string> | null) {
  const title = normalize(item.title);
  const description = normalize(item.description);
  const text = normalize(indexTexts?.get(item.url) ?? item.text);
  const headings = normalize(item.headings ?? '');
  const exactTerms = item.exactTerms?.map(normalize) ?? [];
  const terms = normalize([item.category, item.aliases, ...exactTerms].join(' '));
  const searchable = [title, description, headings, text, terms].join(' ');
  return { item, title, description, headings, exactTerms, searchable };
}

const pageSize = 50;

export function Search({
  items,
  label = '궁금한 검사나 진료를 찾아보세요',
  filter = false,
  alphabetical = false,
  categories: orderedCategories,
  idlePrompt = false,
  indexReady = true,
  sitemapUrl,
  fullTextIndexUrl,
  resetLabel,
  placeholder,
}: {
  items: SearchItem[];
  label?: string;
  filter?: boolean;
  alphabetical?: boolean;
  categories?: string[];
  idlePrompt?: boolean;
  indexReady?: boolean;
  sitemapUrl?: string;
  fullTextIndexUrl?: string;
  resetLabel?: string;
  placeholder?: string;
}) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(pageSize);
  const [restored, setRestored] = useState<SearchPosition>();
  const previousOrder = restored?.order;
  function clearRestored() {
    forgetSearch();
    setRestored(undefined);
  }
  const resultList = useRef<HTMLDivElement>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [indexTexts, setIndexTexts] = useState<Map<string, string> | null>(null);
  const [indexFailed, setIndexFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  function retryIndex() {
    if (!indexFailed) return;
    setIndexFailed(false);
    setAttempt((n) => n + 1);
  }
  const needsIndex = !indexTexts && (searchFocused || Boolean(query.trim()));
  useEffect(() => {
    if (!fullTextIndexUrl || !needsIndex) return;
    const controller = new AbortController();
    fetch(fullTextIndexUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Search index unavailable');
        return response.json() as Promise<SearchItem[]>;
      })
      .then((index) => {
        if (controller.signal.aborted) return;
        setIndexTexts(new Map(index.map((item) => [item.url, item.text])));
        setIndexFailed(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setIndexFailed(true);
      });
    return () => controller.abort();
  }, [fullTextIndexUrl, needsIndex, attempt]);
  const [category, setCategory] = useState('전체');
  // Site search supplies a stable category list even while its index is loading.
  const categoryNames = useMemo(
    () => orderedCategories ?? [...new Set(items.map((p) => p.category))],
    [orderedCategories, items],
  );
  const categories = ['전체', ...categoryNames];
  const [showAll, setShowAll] = useState(false);
  const waiting = idlePrompt && !query.trim() && !previousOrder && category === '전체' && !showAll;
  const input = useRef<HTMLInputElement>(null);
  const attachInput = useCallback(
    (node: HTMLInputElement | null) => {
      input.current = node;
      if (!node) return;
      // A visitor can type into the static page before React attaches its change handler.
      if (node.value !== node.defaultValue) {
        setQuery(node.value);
        return;
      }
      setQuery(queryFromUrl());
      const saved = previousSearch();
      if (!saved) return;
      setLimit(saved.limit);
      setCategory(categoryNames[saved.category - 1] ?? '전체');
      setRestored(saved);
      setShowAll(saved.category === 0 && !saved.order && !queryFromUrl());
      if (saved.order) setQuery('');
    },
    [categoryNames, setShowAll],
  );
  useEffect(() => {
    let urlQuery = queryFromUrl();
    function restoreSearch() {
      // Ordinary in-page navigation (e.g. the skip link) must not clear local edits.
      if (location.hash && !new URLSearchParams(location.hash.slice(1)).has('q')) return;
      const next = queryFromUrl();
      if (next === urlQuery) return;
      urlQuery = next;
      setRestored(undefined);
      setQuery(next);
      setCategory('전체');
      setShowAll(false);
      setLimit(pageSize);
    }
    window.addEventListener('popstate', restoreSearch);
    window.addEventListener('hashchange', restoreSearch);
    return () => {
      window.removeEventListener('popstate', restoreSearch);
      window.removeEventListener('hashchange', restoreSearch);
    };
  }, []);
  // Normalize the full index once, not on each keystroke.
  const prepared = useMemo(
    () => items.map((item) => prepareItem(item, indexTexts)),
    [items, indexTexts],
  );
  const results = useMemo(() => {
    if (waiting) return [];
    if (previousOrder) return previousOrder.map((i) => items[i]).filter(Boolean);
    const phrase = normalize(query);
    const words = phrase.split(' ').filter(Boolean);
    if (!words.length) {
      const candidates = items.filter((item) => inCategory(item, category));
      return alphabetical
        ? candidates.sort((a, b) => a.title.localeCompare(b.title, 'ko'))
        : candidates;
    }
    return prepared
      .map(({ item, title, headings, description, exactTerms, searchable }) => {
        if (!inCategory(item, category) || !words.every((word) => searchable.includes(word)))
          return null;
        let score =
          title === phrase || exactTerms.includes(phrase)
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
        return { item, score };
      })
      .filter((result) => result !== null)
      .sort(
        (a, b) =>
          b.score - a.score || (alphabetical ? a.item.title.localeCompare(b.item.title, 'ko') : 0),
      )
      .map(({ item }) => item);
  }, [items, query, category, alphabetical, waiting, prepared, previousOrder]);
  const paged = idlePrompt && Boolean(query.trim() || previousOrder);
  const visible = paged ? results.slice(0, limit) : results;
  const pendingText = Boolean(fullTextIndexUrl && query.trim() && !indexTexts);
  function positionFor(item: SearchItem) {
    // Keep only numeric positions in this navigation entry. Locally edited queries
    // cannot be reconstructed from the URL, so preserve their result order instead.
    const position: SearchPosition = {
      limit: paged ? limit : results.length,
      // A URL query can be rerun with more matches after Back. Its rank may change.
      selected: items.indexOf(item),
      category: categories.indexOf(category),
    };
    if (previousOrder || query !== queryFromUrl()) {
      const indices = new Map(items.map((item, i) => [item, i]));
      position.order = results.map((item) => indices.get(item)!);
      if (pendingText || restored?.partial) position.partial = true;
    }
    return position;
  }
  const returnIndex = restored ? visible.indexOf(items[restored.selected]) : -1;
  useEffect(() => {
    if (indexReady && returnIndex >= 0 && (!pendingText || indexFailed))
      focusSearchResult(resultList.current?.querySelectorAll('a')[returnIndex]);
  }, [indexReady, returnIndex, pendingText, indexFailed]);
  // Loading can move a tabbed filter, result, or a link below the entire search.
  // Only reveal keyboard focus after the field, leaving the reader's scroll alone otherwise.
  useLayoutEffect(() => {
    const focused = document.activeElement;
    if (
      indexReady &&
      input.current &&
      focused?.matches('main :focus-visible, footer :focus-visible') &&
      input.current.compareDocumentPosition(focused) & Node.DOCUMENT_POSITION_FOLLOWING
    )
      focused.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [indexReady, indexTexts]);
  return (
    <div className={`search-widget ${alphabetical ? 'encyclopedia-search' : ''}`}>
      <label className="search-label" htmlFor="site-query">
        {label}
      </label>
      <div className="search-field">
        <SearchIcon size={22} />
        <input
          ref={attachInput}
          id="site-query"
          type="search"
          value={query}
          onFocus={() => {
            setSearchFocused(true);
            retryIndex();
          }}
          onChange={(e) => {
            if (!query.trim() && e.target.value.trim()) retryIndex();
            clearRestored();
            setQuery(e.target.value);
            setLimit(pageSize);
          }}
          placeholder={
            placeholder ??
            (alphabetical ? '증상이나 질환 이름을 입력하세요' : '예: 심장초음파, 내시경, 진료시간')
          }
          autoComplete="off"
          maxLength={120}
          aria-describedby="search-privacy"
        />
        {(resetLabel || previousOrder) && (
          <button
            type="button"
            className="search-reset"
            onClick={() => {
              clearRestored();
              setShowAll(false);
              setLimit(pageSize);
              setQuery('');
              setCategory('전체');
              input.current?.focus();
            }}
          >
            {resetLabel ?? '초기화'}
          </button>
        )}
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
              onClick={() => {
                clearRestored();
                setCategory(c);
                setLimit(pageSize);
              }}
            >
              {c}{' '}
              <span className={idlePrompt ? 'filter-count-slot' : undefined}>
                {indexReady && (
                  <span className="filter-count">
                    {c === '전체' ? items.length : items.filter((p) => inCategory(p, c)).length}개
                  </span>
                )}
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
      {(waiting || (indexReady && !(pendingText && !results.length))) && (
        <p className="result-count" role="status" aria-live="polite">
          {waiting ? (
            '검색어를 입력하거나 분야를 선택해 주세요.'
          ) : (
            <>
              {category !== '전체' ? `${category} · ` : ''}
              {restored?.partial
                ? '이전 검색 결과 중 일부 '
                : previousOrder
                  ? '이전 검색 결과 '
                  : query.trim()
                    ? `“${query.trim()}” 검색 결과 `
                    : category === '전체'
                      ? '전체 '
                      : ''}
              {results.length}개
              {restored?.partial &&
                ' · 본문 검색이 끝나기 전의 목록입니다. 전체 결과를 보려면 검색어를 다시 입력해 주세요.'}
            </>
          )}
        </p>
      )}
      {waiting && sitemapUrl && (
        <a className="text-link" href={sitemapUrl}>
          전체 페이지에서 찾기
        </a>
      )}
      {pendingText && (
        <p className="small" role="status">
          {indexFailed ? (
            <>
              본문 검색을 불러오지 못했습니다. 제목과 증상 이름으로 안내를 찾을 수 있습니다.{' '}
              <button className="button secondary" type="button" onClick={retryIndex}>
                본문 검색 다시 시도
              </button>
            </>
          ) : (
            '본문에서도 검색하고 있습니다.'
          )}
        </p>
      )}
      <div className="search-results library-grid" ref={resultList}>
        {visible.map((p) => (
          <a
            href={p.url}
            key={p.url}
            onClick={(event) => {
              if (!p.external) rememberSearch(event, positionFor(p));
            }}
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
      {visible.length < results.length && (
        <button
          className="button secondary"
          type="button"
          onClick={() => {
            setLimit(limit + pageSize);
            requestAnimationFrame(() => resultList.current?.querySelectorAll('a')[limit]?.focus());
          }}
        >
          더 보기 ({visible.length} / {results.length})
        </button>
      )}
      {indexReady && !waiting && !pendingText && results.length === 0 && (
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
