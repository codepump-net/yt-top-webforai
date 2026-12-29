'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { isHistoryTraversal } from '@/lib/reader-history';

type Drug = { id: string; korean: string; english: string };
type Picture = { src: string; alt: string; toggle?: HTMLButtonElement; label?: string };

function DrugSearch({ drugs }: { drugs: Drug[] }) {
  const [query, setQuery] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const normalize = (text: string) =>
    text
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s-]+/g, '');
  const key = normalize(query);
  const matches = key
    ? drugs.filter((d) => [d.korean, d.english].some((name) => normalize(name).includes(key)))
    : [];
  return (
    <div className="medicine-lookup">
      <label htmlFor="drug-name">주의할 약 성분명 찾기</label>
      <div className="search-field">
        <input
          type="search"
          id="drug-name"
          ref={field}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
          maxLength={80}
          spellCheck={false}
          placeholder="예) 온단세트론"
          aria-describedby="drug-help"
        />
        <button
          type="button"
          className="search-reset"
          onClick={() => {
            setQuery('');
            field.current?.focus();
          }}
        >
          지우기
        </button>
      </div>
      <p id="drug-help">
        제품명 대신 한글 또는 영문 성분명을 하나씩 입력하세요. 이 글의 {drugs.length}개 성분만
        검색합니다. <strong>검색되지 않아도 안전하다는 뜻은 아닙니다.</strong> 복용 전 의사나
        약사에게 확인하세요.
      </p>
      <div role="status">
        {key &&
          (matches.length
            ? matches.length + '개 성분이 검색됐습니다.'
            : '이 글에서 일치하는 성분을 찾지 못했습니다. 철자를 확인하고 약 봉투를 약사에게 보여 주세요.')}
      </div>
      {matches.map((d) => (
        <a key={d.id} href={'#' + d.id}>
          {d.korean} · {d.english}
        </a>
      ))}
    </div>
  );
}

// The static article includes a working link to the full image even before hydration.
function toggleTracing(button: HTMLButtonElement) {
  const link = button.closest('figure')?.querySelector<HTMLAnchorElement>('a.cardio-zoom');
  const image = link?.querySelector('img');
  if (!link || !image?.dataset.plain) return;
  const previous = image.src;
  const alt = image.alt;
  image.src = link.href = image.dataset.plain;
  image.alt = image.dataset.plainAlt || '';
  image.dataset.plain = previous;
  image.dataset.plainAlt = alt;
  const plain = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(plain));
  button.textContent = button.textContent!.replace(/숨기기|보기/, plain ? '보기' : '숨기기');
}

function articleNavigation(article: HTMLElement) {
  // A native TOC jump creates an entry with null state. Preserve the page's router
  // state when marking that entry so Back does not force a full document reload.
  const pageState = history.state;
  const toc = document.querySelector<HTMLDetailsElement>('.article-toc');
  const narrow = matchMedia('(max-width: 850px)');
  if (toc) {
    toc.dataset.responsive = 'true';
    // On small screens the visitor may already have opened the static contents.
    if (!narrow.matches) toc.open = true;
  }
  function setLayout() {
    if (toc) toc.open = !narrow.matches;
  }
  const links = Array.from(toc?.querySelectorAll<HTMLAnchorElement>('nav a') ?? []);
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  let active: HTMLAnchorElement | undefined;
  function highlight() {
    const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const margin = sections[0] ? parseFloat(getComputedStyle(sections[0]).scrollMarginTop) : 0;
    const i = sections.findLastIndex(
      (section) => section && section.getBoundingClientRect().top <= inset + margin + 1,
    );
    const next = links[Math.max(0, i)];
    if (active === next) return;
    active?.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'location');
    active = next;
  }
  function expandParents(target: HTMLElement) {
    for (let p: HTMLElement | null = target; p; p = p.parentElement) {
      if (p instanceof HTMLDetailsElement) p.open = true;
    }
  }
  function expandTarget(hash: string) {
    const target = document.getElementById(hash.slice(1));
    if (!target || !article.contains(target)) return;
    expandParents(target);
    return target;
  }
  type ReadingPoint = {
    container: string;
    index: number;
    width: number;
    height: number;
    top: number;
  };
  function follow(e: MouseEvent) {
    const link =
      e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (
      !link ||
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      link.target === '_blank' ||
      link.hasAttribute('download') ||
      link.origin !== location.origin
    )
      return;
    const fragment = link.getAttribute('href')?.startsWith('#');
    if (toc?.contains(link) && narrow.matches) toc.open = false;
    // Use the clicked link as a landmark across document reloads and reflows.
    // Keep the original offset only when the viewport still has the same dimensions.
    if (!fragment || link.hash !== location.hash) {
      const container = link.closest<HTMLElement>('details[id], .article-section[id]');
      if (container && article.contains(container)) {
        const readingPoint: ReadingPoint = {
          container: container.id,
          index: Array.from(container.querySelectorAll('a[href]')).indexOf(link),
          width: window.innerWidth,
          height: window.innerHeight,
          top: link.getBoundingClientRect().top,
        };
        history.replaceState({ ...(history.state ?? pageState), readingPoint }, '');
      } else if (history.state?.readingPoint) {
        const state = { ...history.state };
        delete state.readingPoint;
        history.replaceState(state, '');
      }
    }
    // Expand before the browser follows the link, including repeated links to the same hash.
    if (fragment) expandTarget(link.hash);
  }
  narrow.addEventListener('change', setLayout);
  // Let the reader's controls replace their static fallbacks before resolving the
  // initial fragment. An in-flight smooth scroll would keep the old coordinates.
  const guard = document.querySelector<HTMLScriptElement & { fragmentGuard?: AbortController }>(
    '#reader-fragment-guard',
  )?.fragmentGuard;
  let initialFrame = 0;
  const cancelInitial = () => {
    cancelAnimationFrame(initialFrame);
    guard?.abort();
  };
  function restoreReadingPoint() {
    const saved: ReadingPoint | undefined = history.state?.readingPoint;
    if (!saved) {
      expandTarget(location.hash);
      return;
    }
    const container = document.getElementById(saved.container);
    const link = container?.querySelectorAll<HTMLAnchorElement>('a[href]')[saved.index];
    if (!link || !article.contains(link)) {
      expandTarget(location.hash);
      return;
    }
    expandParents(link);
    initialFrame = requestAnimationFrame(() => {
      initialFrame = requestAnimationFrame(() => {
        if (window.innerWidth === saved.width && window.innerHeight === saved.height) {
          window.scrollBy({
            top: link.getBoundingClientRect().top - saved.top,
            behavior: 'instant',
          });
        } else {
          link.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
        link.focus({ preventScroll: true });
        highlight();
      });
    });
  }
  if (isHistoryTraversal()) {
    cancelInitial();
    restoreReadingPoint();
  } else if (location.hash && !guard?.signal.aborted) {
    initialFrame = requestAnimationFrame(() => {
      initialFrame = requestAnimationFrame(() => {
        if (guard?.signal.aborted) return;
        cancelInitial();
        expandTarget(location.hash)?.scrollIntoView({ block: 'start', behavior: 'instant' });
        highlight();
      });
    });
  }
  function onHashChange() {
    cancelInitial();
    restoreReadingPoint();
    highlight();
  }
  highlight();
  window.addEventListener('hashchange', onHashChange);
  window.addEventListener('resize', highlight);
  window.addEventListener('scroll', highlight, { passive: true });
  document.addEventListener('click', follow);
  return () => {
    cancelInitial();
    narrow.removeEventListener('change', setLayout);
    window.removeEventListener('hashchange', onHashChange);
    window.removeEventListener('resize', highlight);
    window.removeEventListener('scroll', highlight);
    document.removeEventListener('click', follow);
  };
}

// Native lazy loading can start downloading a whole third-party player several screens ahead.
function observePlayers(article: HTMLElement) {
  const frames = article.querySelectorAll<HTMLIFrameElement>('iframe[data-embed]');
  function loadFrame(frame: HTMLIFrameElement) {
    if (!frame.src && frame.dataset.embed) frame.src = frame.dataset.embed;
  }
  if (!frames.length) return;
  if (!('IntersectionObserver' in window)) {
    frames.forEach(loadFrame);
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting && target instanceof HTMLIFrameElement) {
          loadFrame(target);
          observer.unobserve(target);
        }
      }
    },
    { rootMargin: '240px 0px' },
  );
  frames.forEach((frame) => observer.observe(frame));
  return observer;
}

export function CardioReader() {
  const dialog = useRef<HTMLDialogElement | null>(null);
  const origin = useRef<HTMLAnchorElement | null>(null);
  const [picture, setPicture] = useState<Picture>();
  const [scale, setScale] = useState(1);
  const [lookup, setLookup] = useState<{ host: Element; drugs: Drug[] }>();
  const mount = useCallback((node: HTMLDialogElement | null) => {
    dialog.current = node;
    const article = node?.closest('article');
    const host = article?.querySelector('.drug-search');
    if (!article || !host) return;
    const drugs = Array.from(article.querySelectorAll('.meditem'), (el) => ({
      id: el.id,
      korean: el.firstChild?.textContent?.trim() ?? '',
      english: el.querySelector('small')?.textContent?.trim() ?? '',
    })).filter(({ id, korean, english }) => id && korean && english);
    setLookup({ host, drugs });
  }, []);

  function readPicture(link: HTMLAnchorElement) {
    const image = link.querySelector('img')!;
    const toggle =
      link.closest('figure')?.querySelector<HTMLButtonElement>('button.cardio-switch') ?? undefined;
    setPicture({ src: image.src, alt: image.alt, toggle, label: toggle?.textContent?.trim() });
  }
  useEffect(() => {
    const viewer = dialog.current!;
    const article = viewer.closest('article')!;
    article
      .querySelectorAll<HTMLButtonElement>('.rhythm-body button.cardio-switch')
      .forEach((b) => {
        b.hidden = false;
      });
    const cleanup = articleNavigation(article);
    const players = observePlayers(article);
    function open(e: MouseEvent) {
      if (!(e.target instanceof Element)) return;
      const button = e.target.closest<HTMLButtonElement>('.rhythm-body button.cardio-switch');
      if (button) toggleTracing(button);
      const link = e.target.closest<HTMLAnchorElement>('a.cardio-zoom');
      if (!link || !viewer.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      origin.current = link;
      readPicture(link);
      setScale(1);
      viewer.showModal();
    }
    const movies = Array.from(article.querySelectorAll('video'));
    function keepPlaying(current: HTMLVideoElement) {
      for (const movie of movies) if (movie !== current && !movie.paused) movie.pause();
    }
    function pauseOthers(e: Event) {
      if (e.target instanceof HTMLVideoElement && !e.target.paused) keepPlaying(e.target);
    }
    article.addEventListener('click', open);
    article.addEventListener('play', pauseOthers, true);
    // Native controls may already have started several movies before the play listener existed.
    const playing = movies.filter((video) => !video.paused && !video.ended);
    if (playing.length > 1) {
      const focused = playing.find((video) => video === document.activeElement);
      const visible = playing.find((video) => {
        const rect = video.getBoundingClientRect();
        return rect.top < window.innerHeight && rect.bottom > 0;
      });
      keepPlaying(focused ?? visible ?? playing[0]);
    }
    return () => {
      cleanup();
      players?.disconnect();
      article.removeEventListener('click', open);
      article.removeEventListener('play', pauseOthers, true);
    };
  }, []);
  function switchPicture() {
    picture?.toggle?.click();
    requestAnimationFrame(() => {
      if (origin.current) readPicture(origin.current);
    });
  }
  return (
    <>
      {lookup && createPortal(<DrugSearch drugs={lookup.drugs} />, lookup.host)}
      <dialog
        ref={mount}
        className="image-dialog cardio-viewer"
        aria-label="검사 그림 확대"
        onClose={() => {
          setPicture(undefined);
          origin.current?.focus({ preventScroll: true });
          origin.current = null;
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="image-dialog-bar">
          <button
            type="button"
            onClick={() => setScale((n) => Math.max(1, n - 0.5))}
            disabled={scale === 1}
          >
            축소
          </button>
          <button
            type="button"
            onClick={() => setScale((n) => Math.min(6, n + 0.5))}
            disabled={scale === 6}
          >
            확대
          </button>
          {picture?.toggle && (
            <button type="button" onClick={switchPicture}>
              {picture.label}
            </button>
          )}
          <button type="button" onClick={() => dialog.current?.close()}>
            닫기
          </button>
        </div>
        {picture && (
          <>
            <div
              className="image-dialog-scroll"
              role="region"
              tabIndex={0}
              aria-label="확대한 검사 그림"
            >
              <img
                src={picture.src}
                alt={picture.alt}
                style={{ width: scale * 100 + '%', maxWidth: 'none' }}
              />
            </div>
            <a href={picture.src} target="_blank" rel="noopener noreferrer">
              원본 크기로 보기 (새 창)
            </a>
          </>
        )}
      </dialog>
    </>
  );
}
