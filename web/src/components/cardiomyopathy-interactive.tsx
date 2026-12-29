'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { ArrowRight, Pause, Play, Printer, Search, ZoomIn } from 'lucide-react';
import {
  focusSearchResult,
  forgetSearch,
  previousSearch,
  rememberSearch,
} from '@/lib/reader-history';

const subscribe = () => () => {};
// No-script readers get ordinary links, native video controls and all eight topics.
function useInteractive() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

type Section = { id: string; heading: string; keywords: string; text: string };
type Card = {
  title: string;
  abbreviation: string;
  url: string;
  summary: string;
  image: string;
  sections: Section[];
};
type Topic = { label: string; anchors: string[] };

const aliases = new Map([
  ['숨참', ['숨이차', '호흡곤란', '숨찬']],
  ['호흡곤란', ['숨이차', '숨참', '숨찬']],
  ['심초음파', ['심장초음파']],
  ['심장초음파', ['심초음파']],
  ['유전자검사', ['유전검사']],
  ['mri', ['자기공명']],
  ['자기공명', ['mri']],
  ['심부전약', ['심부전의기본약', '약물치료']],
  ['가족검사', ['가족검진']],
  ['부정맥유발성', ['acm']],
]);
const normalize = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s·.,()\-]/g, '');

// Exact names and abbreviations rank first, then topic keywords, headings and body text.
const exact = [22, 21, 13, 15, 3];
const partial = [6, 5, 10, 9, 1];

const variants = (word: string) => [word, ...(aliases.get(word) ?? [])];

function findSections(
  cards: Card[],
  topics: Topic[],
  query: string,
  options: string[],
  order: number[] | null,
) {
  const term = normalize(query);
  if (!term && !order) return [];
  const parts = query.split(/\s+/).map(normalize).filter(Boolean);
  const sections = cards.flatMap((card, cardIndex) =>
    card.sections.map((section, index) => ({ card, cardIndex, section, index })),
  );
  const result = (position: number, topic: string | null) => {
    const { card, section, index } = sections[position];
    return {
      position,
      index,
      title: card.title,
      abbreviation: card.abbreviation,
      topic,
      heading: section.heading,
      url: card.url + '#' + section.id,
      text: section.text,
    };
  };
  if (order) return order.filter((i) => sections[i]).map((i) => result(i, null));
  return sections
    .map(({ card, cardIndex, section, index }, position) => {
      const fields = [
        card.title,
        card.abbreviation,
        section.keywords,
        section.heading,
        section.text,
      ].map(normalize);
      const weight = (word: string) =>
        Math.max(
          ...variants(word).flatMap((option) =>
            fields.map((field, i) =>
              field === option ? exact[i] : field.includes(option) ? partial[i] : 0,
            ),
          ),
        );
      const full = weight(term);
      const score = full ? full * 10 + (index === 0 ? 3 : 0) : parts.every(weight) ? 1 : 0;
      // Prefer the public topic label for matches found only in search metadata.
      const keyword = options.find(
        (word) => fields[2].includes(word) && ![0, 1, 3, 4].some((i) => fields[i].includes(word)),
      );
      const topic = keyword
        ? topics.find(
            (t) => t.anchors[cardIndex] === section.id && options.includes(normalize(t.label)),
          )
        : undefined;
      const range = keyword && !topic && matchRange(section.keywords, [keyword]);
      return {
        ...result(
          position,
          topic?.label ?? (range ? section.keywords.slice(range.start, range.end) : null),
        ),
        score,
      };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index);
}

// Locate the ranked match in the original text, retaining punctuation and spacing.
function matchRange(text: string, options: string[]) {
  const normalized = normalize(text);
  const match = options.find((word) => normalized.includes(word));
  if (!match) return null;
  const at = normalized.indexOf(match);
  let offset = 0;
  let length = 0;
  let start = 0;
  for (const character of text) {
    if (length <= at) start = offset;
    offset += character.length;
    length += normalize(character).length;
    if (length >= at + match.length) return { start, end: offset };
  }
  return null;
}

function Highlight({
  text,
  options,
  excerpt = false,
}: {
  text: string;
  options: string[];
  excerpt?: boolean;
}) {
  const range = matchRange(text, options);
  const from = excerpt && range ? Math.max(0, range.start - 24) : 0;
  const to = excerpt ? Math.max(from + 94, range?.end ?? 0) : text.length;
  return (
    <>
      {from > 0 && '…'}
      {range ? (
        <>
          {text.slice(from, range.start)}
          <mark>{text.slice(range.start, range.end)}</mark>
          {text.slice(range.end, to)}
        </>
      ) : (
        text.slice(from, to)
      )}
      {to < text.length && '…'}
    </>
  );
}

export function CmFinder({
  label,
  cards,
  topics,
}: {
  label: string;
  cards: Card[];
  topics: Topic[];
}) {
  const active = useInteractive();
  const [topic, setTopic] = useState(0);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(10);
  const [previousOrder, setPreviousOrder] = useState<number[] | null>(null);
  const [returnTo, setReturnTo] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const attachInput = useCallback((node: HTMLInputElement | null) => {
    input.current = node;
    if (!node) return;
    const saved = previousSearch();
    if (!saved) return;
    setTopic(saved.category);
    setLimit(saved.limit);
    setPreviousOrder(saved.order ?? null);
    setReturnTo(saved.selected);
  }, []);
  useLayoutEffect(() => {
    if (!active || returnTo === null) return;
    const list = previousOrder ? output.current : document.getElementById('cm-topic-' + topic);
    focusSearchResult(list?.querySelectorAll('a')[returnTo]);
  }, [active, returnTo, previousOrder, topic]);
  const term = query.trim();
  const showingResults = Boolean(term || previousOrder);
  const options = [term, ...term.split(/\s+/)].map(normalize).filter(Boolean).flatMap(variants);
  const results = findSections(cards, topics, term, options, previousOrder);
  function search(value: string) {
    forgetSearch();
    setReturnTo(null);
    setPreviousOrder(null);
    setQuery(value);
    setLimit(10);
    input.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <div
        className="cm-find"
        role="search"
        data-pending={!active || undefined}
        aria-label={label + ' 문단 검색'}
      >
        <div className="cm-field">
          <Search aria-hidden size={22} />
          <input
            ref={attachInput}
            type="search"
            aria-label={label + ' 네 편 통합 검색'}
            placeholder="질환명, 증상, 검사명 검색"
            aria-controls="cm-results"
            autoComplete="off"
            spellCheck={false}
            maxLength={100}
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Escape') search('');
              if (e.key === 'Enter') output.current?.querySelector('a')?.focus();
            }}
          />
          {(query || previousOrder) && (
            <button type="button" onClick={() => search('')}>
              지우기
            </button>
          )}
        </div>
        <div className="cm-chips">
          <span>추천 검색어</span>
          {['박출률', '심장초음파', '가족검진'].map((key) => (
            <button key={key} type="button" onClick={() => search(key)}>
              {key}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="cm-count">
        {showingResults &&
          (results.length
            ? (previousOrder ? '이전 검색 결과 ' : '검색 결과 ') + results.length + '개'
            : '일치하는 항목이 없습니다. 검색어를 짧게 입력해 보세요.')}
      </p>
      <div ref={output} id="cm-results" hidden={!showingResults}>
        {results.slice(0, limit).map((r, selected) => (
          <a
            className="cm-result"
            key={r.url}
            href={r.url}
            onClick={(event) =>
              rememberSearch(event, {
                selected,
                category: topic,
                limit,
                order: results.map((row) => row.position),
              })
            }
          >
            <span>
              <Highlight text={r.title} options={options} /> (
              <Highlight text={r.abbreviation} options={options} />)
              {r.topic && (
                <>
                  {' '}
                  · <mark>{r.topic}</mark>
                </>
              )}
            </span>
            <strong>
              <Highlight text={r.heading} options={options} />
            </strong>
            <small>
              <Highlight text={r.text} options={options} excerpt />
            </small>
          </a>
        ))}
        {results.length > limit && (
          <button
            className="cm-more"
            type="button"
            onClick={() => {
              setLimit(limit + 10);
              requestAnimationFrame(() => output.current?.querySelectorAll('a')[limit]?.focus());
            }}
          >
            더 보기 ({limit} / {results.length})
          </button>
        )}
      </div>
      <div data-screen-hidden={showingResults || undefined}>
        <div className="cm-cards">
          {cards.map((card) => (
            <a key={card.url} href={card.url}>
              <div className="cm-art">
                <span>{card.abbreviation}</span>
                <img alt="" width={220} height={228} src={card.image} loading="lazy" />
              </div>
              <h2>{card.title}</h2>
              <p>{card.summary}</p>
              <span>
                자세히 보기 <ArrowRight aria-hidden size={17} />
              </span>
            </a>
          ))}
        </div>
        <h2 className="cm-topic-heading">주제별 바로가기</h2>
        <div className="cm-chips" hidden={!active}>
          {topics.map((t, i) => (
            <button
              type="button"
              key={t.label}
              aria-pressed={i === topic}
              aria-controls={'cm-topic-' + i}
              onClick={() => {
                forgetSearch();
                setReturnTo(null);
                setTopic(i);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        {topics.map((t, i) => (
          <section
            id={'cm-topic-' + i}
            key={t.label}
            data-screen-hidden={(active && i !== topic) || undefined}
            className="cm-topic"
          >
            <h3 className={active ? 'cm-topic-label' : undefined}>{t.label}</h3>
            {cards.map((card, j) => {
              const section = card.sections.find((s) => s.id === t.anchors[j])!;
              return (
                <a
                  href={card.url + '#' + section.id}
                  key={card.url}
                  onClick={(event) => rememberSearch(event, { selected: j, category: i, limit })}
                >
                  <span>{card.title}</span>
                  <strong>{section.heading}</strong>
                  <ArrowRight aria-hidden size={18} />
                </a>
              );
            })}
          </section>
        ))}
      </div>
    </>
  );
}

type Media = { title: string; src: string; alt: string; width: number; height: number };

export function CmPrint() {
  async function print() {
    const images = document.querySelectorAll<HTMLImageElement>('.cm-body img');
    await Promise.allSettled(
      Array.from(images, (image) => {
        image.loading = 'eager';
        return image.decode();
      }),
    );
    window.print();
  }
  return (
    <button hidden={!useInteractive()} type="button" onClick={print}>
      <Printer aria-hidden size={16} /> 인쇄
    </button>
  );
}

export function CmPicture({ plain, src, alt, width, height }: Media & { plain?: string }) {
  const [marked, setMarked] = useState(true);
  const active = useInteractive();
  const current = marked ? src : plain!;
  const description = plain ? alt + (marked ? ' (판독 표시)' : ' (원본)') : alt;
  return (
    <>
      <a href={current} aria-label={description + ' 확대'} className="cardio-zoom">
        <img
          className={marked ? undefined : 'cm-unmarked'}
          width={width}
          height={height}
          alt={description}
          src={current}
          loading="lazy"
          decoding="async"
        />
        {!marked && (
          <img className="cm-print-marked" width={width} height={height} alt={alt} src={src} />
        )}
        <span className="cm-zoom-label">
          <ZoomIn aria-hidden size={17} /> 확대
        </span>
      </a>
      {plain &&
        (active ? (
          <button type="button" className="cardio-switch" onClick={() => setMarked(!marked)}>
            {marked ? '원본 보기' : '판독 표시'}
          </button>
        ) : (
          <a className="cm-plain" href={plain}>
            원본 보기
          </a>
        ))}
    </>
  );
}

type Movie = Media & {
  movie: string;
  poster: string;
  fps: number;
  stills: { frame: number; label: string }[];
};

// Supporting browsers defer the poster as well as the movie until it nears the viewport.
const deferredVideo = { loading: 'lazy', preload: 'none' } as const;

// Register before seeking. A decoded frame may arrive before or after "seeked".
function seekToStill(v: HTMLVideoElement, frame: number, fps: number, ready: () => void) {
  const time = (frame + 0.35) / fps;
  let decoded = typeof v.requestVideoFrameCallback !== 'function';
  let callback: number | undefined;
  function cancel() {
    if (callback !== undefined) v.cancelVideoFrameCallback(callback);
    v.removeEventListener('seeked', check);
    v.removeEventListener('loadeddata', check);
  }
  function check() {
    if (!decoded || !v.paused || v.seeking || v.readyState < v.HAVE_CURRENT_DATA) return;
    if (Math.abs(v.currentTime - time) > 0.5 / fps) return;
    cancel();
    ready();
  }
  const presented: VideoFrameRequestCallback = (_, metadata) => {
    decoded = Math.round(metadata.mediaTime * fps) === frame;
    if (decoded) check();
    else callback = v.requestVideoFrameCallback(presented);
  };
  if (!decoded) callback = v.requestVideoFrameCallback(presented);
  v.addEventListener('seeked', check);
  v.addEventListener('loadeddata', check);
  v.preload = 'auto';
  v.currentTime = time;
  return cancel;
}

export function CmVideo({ movie, poster, title, src, alt, width, height, fps, stills }: Movie) {
  const active = useInteractive();
  const video = useRef<HTMLVideoElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const transferFocus = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [marks, setMarks] = useState(true);
  const [failure, setFailure] = useState(false);
  const [scene, setScene] = useState<{ frame: number; ready: boolean } | null>(null);
  const cancelSeek = useRef<(() => void) | null>(null);
  const attachVideo = useCallback((node: HTMLVideoElement | null) => {
    video.current = node;
    if (!node) return;
    // Native controls work before hydration, so play/error events can already have fired.
    transferFocus.current = document.activeElement === node;
    setPlaying(!node.paused && !node.ended);
    setRate(node.playbackRate);
    setFailure(!!node.error);
  }, []);

  useLayoutEffect(() => {
    if (!active || !transferFocus.current) return;
    transferFocus.current = false;
    // Removing native controls can drop focus onto the body.
    if (
      !failure &&
      (document.activeElement === document.body || document.activeElement === video.current)
    )
      playButton.current?.focus({ preventScroll: true });
  }, [active, failure]);

  useEffect(() => {
    const v = video.current!;
    const pause = () => v.pause();
    const onHidden = () => {
      if (document.hidden) pause();
    };
    const observer =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) pause();
          })
        : null;
    observer?.observe(v);
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('beforeprint', pause);
    return () => {
      cancelSeek.current?.();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('beforeprint', pause);
    };
  }, []);

  function clearScene() {
    cancelSeek.current?.();
    cancelSeek.current = null;
    setScene(null);
  }
  function run() {
    clearScene();
    const v = video.current!;
    v.play().catch((e) => {
      if (e.name !== 'AbortError') setFailure(true);
    });
  }
  function togglePlayback() {
    const v = video.current!;
    if (v.paused || v.ended) run();
    else v.pause();
  }
  function speed() {
    const v = video.current!;
    v.playbackRate = v.playbackRate === 0.5 ? 1 : 0.5;
    if (v.paused) run();
  }
  function freeze(target: number) {
    const v = video.current!;
    if (scene?.frame === target && v.paused) return;
    cancelSeek.current?.();
    v.pause();
    setScene({ frame: target, ready: false });
    cancelSeek.current = seekToStill(v, target, fps, () => {
      cancelSeek.current = null;
      setScene({ frame: target, ready: true });
    });
  }
  return (
    <>
      <div className="cm-stage" style={{ aspectRatio: width + '/' + height }}>
        <video
          src={movie}
          ref={attachVideo}
          width={width}
          height={height}
          poster={poster}
          playsInline
          aria-label={title}
          controls={!active || failure}
          {...deferredVideo}
          loop
          muted
          onClick={active && !failure ? togglePlayback : undefined}
          onPlay={(event) => {
            if (event.currentTarget.paused) return;
            setPlaying(true);
            clearScene();
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onRateChange={(event) => setRate(event.currentTarget.playbackRate)}
          onError={() => {
            clearScene();
            setPlaying(false);
            setFailure(true);
          }}
        />
        <img
          className="cm-overlay"
          data-screen-hidden={!marks || undefined}
          loading="lazy"
          src={src}
          alt={alt}
          width={width}
          height={height}
        />
        <img
          className="cm-print-poster"
          alt=""
          src={poster}
          width={width}
          height={height}
          loading="lazy"
        />
      </div>
      <div
        role="group"
        aria-label={title + ' 재생'}
        className="cm-controls"
        hidden={failure}
        data-pending={!active || undefined}
      >
        <button type="button" ref={playButton} onClick={togglePlayback}>
          {playing ? <Pause aria-hidden size={16} /> : <Play aria-hidden size={16} />}
          {playing ? '일시정지' : '재생'}
        </button>
        <button type="button" onClick={speed} aria-pressed={rate === 0.5}>
          0.5배속
        </button>
        {stills.map((s) => (
          <button
            type="button"
            key={s.frame}
            onClick={() => freeze(s.frame)}
            aria-pressed={!!scene?.ready && s.frame === scene.frame}
          >
            {s.label}
          </button>
        ))}
        <button type="button" onClick={() => setMarks(!marks)}>
          {marks ? '표시 숨기기' : '표시 보기'}
        </button>
      </div>
      {!failure && (
        <span className="cm-playback" role="status" data-pending={!active || undefined}>
          {scene
            ? stills.find((s) => s.frame === scene.frame)?.label +
              (scene.ready ? ' · 정지' : ' · 불러오는 중')
            : (rate === 1 ? '정상 속도' : rate + '배속') + (playing ? ' · 반복 재생' : ' · 정지')}
        </span>
      )}
      {failure && <p role="status">아래 ‘영상 파일 열기’에서 영상을 확인하세요.</p>}
    </>
  );
}
