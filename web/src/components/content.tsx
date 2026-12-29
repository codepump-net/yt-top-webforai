import {
  ArrowRight,
  ArrowUpRight,
  HeartPulse,
  ScanLine,
  Stethoscope,
  ClipboardCheck,
  Activity,
  Waves,
  MapPin,
} from 'lucide-react';
import {
  type Page,
  type ContentLink,
  pages,
  pageById,
  clinic,
  siteIdentity,
  physicians,
  href,
  basePath,
  breadcrumbs,
  structuredData,
  reviewFor,
  phoneHref,
  childrenFor,
  hubGroups,
  patientEntrances,
  homeGuideGroups,
  sectionFor,
  questionAnchor,
  siteMapGroups,
  languageVersions,
  discoverable,
} from '@/lib/site';
import { languageNames, pageLabels } from '@/lib/languages';
import caseLinks from '../../../content/case-links.json';
import { ArticleNavigation } from './article-navigation';
import { arrhythmiaCard, cardioParent } from '@/lib/information-architecture.mjs';
import { ArrhythmiaDirectory, ConductionDiagram, HeartCollections } from './arrhythmia';
import { CardiomyopathyBody, CardiomyopathyDirectory } from './cardiomyopathy';
import { CardioReader } from './cardio-reader';
import { VisitInfo } from './chrome';
import { Search, type SearchItem } from './search';
import { SiteSearch } from './site-search';
import { HomeSearch } from './home-search';
import { searchItems as makeSearchItems, searchCategories } from '@/lib/search-model.mjs';
import { ArticleFooter } from './article-footer';
import assets from '../../../content/assets.json';
import notices from '../../../content/notices.json';
import { NoticeBoard, NoticeMeta } from './notices';
import { NoticeDocument } from './notice-document';
import { OfficialChannels } from './official-channels';
import { koreaDate, recentNotices } from '@/lib/notice-model.mjs';
import { PatientBanner, PatientDiagram } from './patient-visuals';
import { articleFragment } from '@/lib/article-fragment.mjs';
import { ZoomImage } from './zoom-image';
import { GuideCardImage } from './guide-card-image';

const iconSet = [HeartPulse, ScanLine, Waves, ClipboardCheck, Stethoscope, Activity];
export function Cards({ items, icons = false }: { items: Page[]; icons?: boolean }) {
  return (
    <div className="card-grid library-grid">
      {items.map((p, i) => {
        const Icon = iconSet[i % iconSet.length];
        return (
          <a
            key={p.id}
            className={`topic-card library-card ${icons ? 'with-icon' : ''}`}
            href={href(p.path)}
          >
            <GuideCardImage pageId={p.id} />
            {icons && (
              <span className="card-icon">
                <Icon strokeWidth={1.5} size={30} />
              </span>
            )}
            <span className="eyebrow">{p.category}</span>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <span className="card-link">
              자세히 보기 <ArrowUpRight size={18} />
            </span>
          </a>
        );
      })}
    </div>
  );
}
const select = (ids: string[]) =>
  ids.map(pageById).filter((p): p is Page => !!p && discoverable(p));
const searchItems = (items: Page[]): SearchItem[] => makeSearchItems(items, href);
function SectionHeading({
  eyebrow,
  title,
  text,
  link,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  link?: [string, string];
}) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {link && (
        <a className="text-link" href={href(link[0])}>
          {link[1]} <ArrowUpRight size={18} />
        </a>
      )}
    </div>
  );
}
export function ClinicPhoto({ hero = false }: { hero?: boolean }) {
  return (
    <img
      className="clinic-photo"
      src={href('/assets/clinic-1600.webp')}
      srcSet={`${href('/assets/clinic-800.webp')} 800w, ${href('/assets/clinic-1600.webp')} 1600w`}
      sizes={hero ? '(max-width: 700px) 100vw, 65vw' : '(max-width: 900px) 100vw, 900px'}
      width="1600"
      height="417"
      alt="영통탑내과 접수대와 대기 공간"
      loading={hero ? 'eager' : 'lazy'}
      fetchPriority={hero ? 'high' : 'auto'}
    />
  );
}
export function DoctorCards() {
  return (
    <div className="doctor-grid">
      {physicians.map((d) => (
        <a className="doctor-card" key={d.id} href={href(`/doctors/${d.id}/`)}>
          <div className="doctor-image">
            <img
              src={href(`/assets/${d.image}-640.webp`)}
              width="640"
              height="664"
              alt={d.imageKind === 'portrait' ? `${d.name} ${d.role}` : ''}
              loading="lazy"
            />
          </div>
          <div className="doctor-caption">
            <span className="eyebrow">{d.specialty}</span>
            <h3>{d.name}</h3>
            <p className="doctor-role">{d.role}</p>
            <p>{d.careers[0]}</p>
            <span className="text-link">
              약력 살펴보기 <ArrowRight size={16} />
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
function Home() {
  return (
    <div className="home-library">
      <section className="hero">
        <div className="container hero-layout">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="status-dot" />
              {siteIdentity.name} · {siteIdentity.operatorLabel}
            </span>
            <h1>
              증상·검사·검진,
              <br />
              <em>궁금한 점</em>을 확인하세요.
            </h1>
            <p>
              {siteIdentity.description}. 영통탑내과가 운영하며, 증상별 위험 신호부터 검사 선택과
              준비, 의료진·진료시간·오시는 길까지 안내합니다.
            </p>
            <div className="button-row">
              <a className="button" href={href('/symptoms/')}>
                증상으로 찾기 <ArrowRight size={18} />
              </a>
              <a className="button secondary" href={href('/preparation/')}>
                검사 준비 확인 <ArrowRight size={18} />
              </a>
            </div>
            <div className="hero-note">
              <span>내과 · 가정의학과</span>
              <a href={href('/visit/')}>진료시간·오시는 길</a>
            </div>
          </div>
          <HomeSearch searchUrl={href('/search/')} sitemapUrl={href('/sitemap/')} />
        </div>
      </section>
      <div className="emergency-strip">
        <div className="container">
          <strong>응급 증상 안내</strong>
          <p>
            심한 흉통·호흡곤란 또는 의식 저하가 있다면 예약을 기다리지 말고 119 등 긴급 도움을
            요청하세요.
          </p>
          <a href={href('/conditions/acute-care/')}>
            위험 신호 확인 <ArrowRight size={16} />
          </a>
        </div>
      </div>
      <section
        className="section container home-practical-guides"
        aria-labelledby="home-guides-title"
      >
        <div className="section-heading">
          <div>
            <h2 id="home-guides-title">검사·검진·방문 안내 바로 찾기</h2>
            <p>예약할 검사와 준비약 이름을 선택해 준비물과 방문 전 확인사항을 살펴보세요.</p>
          </div>
        </div>
        <div className="home-guide-groups">
          {homeGuideGroups.map((group) => (
            <nav key={group.id} aria-labelledby={`home-guide-${group.id}`}>
              <h3 id={`home-guide-${group.id}`}>{group.title}</h3>
              <ul>
                {group.links.map(({ id, label }) => (
                  <li key={id}>
                    <a href={href(pageById(id)!.path)}>
                      {label} <ArrowRight size={16} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </section>
      <section className="section container patient-entry-section">
        <SectionHeading
          eyebrow="START HERE"
          title="지금 무엇이 필요하신가요?"
          text="증상·검사·검진 질문의 답을 찾고, 방문 준비를 확인하세요."
        />
        <nav className="discovery-links" aria-label="증상과 질환 찾기">
          <a href={href('/conditions/heart-disease/')}>가슴통증·두근거림</a>
          <a href={href('/conditions/abdominal-pain/')}>갑작스러운 복통</a>
          <a href={href('/conditions/chronic-cough/')}>오래가는 기침</a>
          <a href={href('/health/fever-during-cancer-treatment/')}>항암치료 중 발열</a>
          <a href={href('/diseases/')}>
            질환 이름으로 찾기 <ArrowRight size={15} />
          </a>
        </nav>
        <Cards
          items={select([
            'heart-test-differences',
            'colonoscopy-preparation',
            'palpitations-followup',
            'after-endoscopy',
            'checkup-preparation',
            'cancer-treatment-symptoms',
          ])}
        />
        <div className="patient-entrances">
          {patientEntrances.map((entry, index) => (
            <a className="patient-entry" href={href(pageById(entry.id)!.path)} key={entry.id}>
              <span className="entry-number">0{index + 1}</span>
              <h3>{entry.title}</h3>
              <p>{entry.description}</p>
              <ArrowUpRight size={22} />
            </a>
          ))}
        </div>
      </section>
      <section className="section soft-section">
        <div className="container home-care-grid">
          <div>
            <SectionHeading
              eyebrow="CARE"
              title="진료분야"
              text="증상과 건강 상태에 맞춰 필요한 진료를 확인하세요."
              link={['/conditions/', '진료분야 전체']}
            />
            <PageLinks
              cards
              ids={hubGroups.conditions.flatMap((group: { ids: string[] }) => group.ids)}
            />
          </div>
          <div>
            <SectionHeading
              eyebrow="EXAMINATIONS"
              title="검사·시술"
              text="검사 목적을 이해하고 예약한 검사의 준비를 확인하세요."
              link={['/services/', '검사·시술 전체']}
            />
            <PageLinks
              cards
              ids={['heart-index', 'ultrasound-index', 'endoscopy', 'examinations']}
            />
          </div>
        </div>
      </section>
      <section className="section container cancer-feature">
        <div>
          <span className="eyebrow">CANCER SUPPORT</span>
          <h2>
            암 치료 중 불편할 때,
            <br />
            어디에서 진료받아야 할까요?
          </h2>
          <p>
            치료 중 증상과 최근 치료·검사 정보를 바탕으로 가까운 내과에서 가능한 지지치료와 기존
            치료병원·응급실 진료가 필요한 상황을 확인하세요.
          </p>
          <a className="text-link" href={href('/services/cancer-support/')}>
            암환자 지지치료 안내 <ArrowRight size={18} />
          </a>
        </div>
        <PageLinks ids={['cancer-treatment-symptoms', 'fever-during-cancer-treatment']} />
      </section>
      <section className="section soft-section">
        <div className="container">
          <SectionHeading
            eyebrow="OUR DOCTORS"
            title="건강을 함께 살피는 의료진"
            link={['/doctors/', '의료진 소개']}
          />
          <DoctorCards />
        </div>
      </section>
      <section className="section container home-notices" aria-labelledby="home-notices-title">
        <span className="eyebrow">NEWS & HEALTH</span>
        <h2 id="home-notices-title">공지·예방접종 안내</h2>
        <p>지원 대상과 기간을 살펴보고 방문 전에 접종 가능 여부를 확인하세요.</p>
        <div className="notice-preview-grid">
          {recentNotices(notices)
            .slice(0, 3)
            .map((notice: (typeof notices)[number]) => (
              <a className="notice-preview" href={href(notice.path)} key={notice.id}>
                <span className="small">
                  {notice.sourcePublishedAt ? '공식 자료 발표' : '내용 확인'} ·{' '}
                  {notice.sourcePublishedAt ?? notice.checkedAt}
                </span>
                <h3>{notice.title}</h3>
                <p>{notice.summary}</p>
                <span className="card-link">
                  안내 보기 <ArrowRight size={16} />
                </span>
              </a>
            ))}
        </div>
        <a className="text-link" href={href('/notices/')}>
          공지·예방접종 안내 전체 <ArrowRight size={16} />
        </a>
      </section>
      <section className="section container">
        <div className="home-visit-heading">
          <SectionHeading
            eyebrow="VISIT"
            title="진료시간·오시는 길"
            link={['/visit/', '방문 안내']}
          />
          <div className="hero-visual">
            <ClinicPhoto />
            <div className="photo-caption">
              <span>{clinic.englishName}</span>
              <p>필요한 진료로 이어지는 첫 만남</p>
            </div>
            <div className="location-chip">
              <MapPin size={18} />
              <span>
                망포역포레스퀘어 <b>6층 609호</b>
              </span>
            </div>
          </div>
        </div>
        <VisitInfo />
        <OfficialChannels variant="visit" />
        <div className="visit-channel">
          <p>휴진 일정과 검사·서류 발급 소식은 병원 홈페이지의 공지사항에서 확인하세요.</p>
          <OriginalNoticesLink />
        </div>
      </section>
    </div>
  );
}

function PageLinks({ ids, cards = false }: { ids: string[]; cards?: boolean }) {
  return (
    <ul className={`guide-links ${cards ? 'library-grid' : ''}`}>
      {select(ids).map((p) => (
        <li key={p.id}>
          <a href={href(p.path)} className={cards ? 'library-card' : undefined}>
            {cards ? (
              <>
                <GuideCardImage pageId={p.id} />
                <span className="eyebrow">{p.category}</span>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
              </>
            ) : (
              p.title
            )}
            <ArrowRight size={16} />
          </a>
        </li>
      ))}
    </ul>
  );
}
function HubDirectory({ page }: { page: Page }) {
  const groups = hubGroups[page.id];
  if (page.id === 'cardio-arrhythmia') return <ArrhythmiaDirectory />;
  if (page.id === 'cardio-cardiomyopathy') return <CardiomyopathyDirectory page={page} />;
  if (page.id === 'conditions')
    return (
      <div className="care-directory library-grid">
        {groups.map((group: { title: string; ids: string[] }, i: number) => {
          const target = pageById(group.ids[0])!;
          return (
            <a className="topic-card library-card" href={href(target.path)} key={target.id}>
              <GuideCardImage pageId={target.id} priority={i === 0} />
              <span className="eyebrow">{String(i + 1).padStart(2, '0')}</span>
              <h2>{group.title}</h2>
              <p>{target.description}</p>
              <span className="card-link">
                진료 안내 <ArrowUpRight size={18} />
              </span>
            </a>
          );
        })}
      </div>
    );
  if (['symptoms', 'diseases'].includes(page.id)) {
    const items = searchItems(childrenFor(page)).map((item) => {
      const categories = groups
        .filter((group: { ids: string[] }) =>
          group.ids.some((id: string) => href(pageById(id)!.path) === item.url),
        )
        .map((group: { title: string }) => group.title);
      // Render every link, and only load the full manuscript index for a search.
      return {
        ...item,
        text: '',
        category: categories[0],
        categories,
      };
    });
    return (
      <>
        {page.id === 'diseases' && <HeartCollections />}
        <Search
          items={items}
          filter
          alphabetical
          fullTextIndexUrl={href('/search-index.json')}
          categories={groups.map((g: { title: string }) => g.title)}
          label={page.id === 'symptoms' ? '어떤 증상이 불편하신가요?' : '어떤 질환이 궁금하신가요?'}
        />
      </>
    );
  }
  if (groups)
    return (
      <div className="hub-directory">
        {page.id === 'digestive-disease' && (
          <a className="digestive-symptom-entry" href={href(pageById('abdominal-pain')!.path)}>
            <strong>갑자기 배가 아플 때</strong>
            <span>
              급성 복통의 위험 신호와 진료 안내 <ArrowRight size={18} />
            </span>
          </a>
        )}
        {groups.map((group: { title: string; ids: string[] }, i: number) => (
          <section key={group.title} id={`directory-${i + 1}`}>
            <h2>{group.title}</h2>
            <PageLinks ids={group.ids} cards />
          </section>
        ))}
      </div>
    );
  return /index|hub/.test(page.template) && !['doctors', 'cases', 'notices'].includes(page.id) ? (
    <PageLinks ids={childrenFor(page).map((p) => p.id)} cards />
  ) : null;
}

function OriginalNoticesLink() {
  return (
    <a
      className="button secondary"
      href="https://yttop.co.kr/44"
      target="_blank"
      rel="noopener noreferrer"
    >
      병원 공지사항 확인 <ArrowUpRight size={18} />
      <span className="sr-only"> (새 창)</span>
    </a>
  );
}
function Sources({ page }: { page: Page }) {
  if (page.sources.length === 0) return null;
  const t = pageLabels(page.language);
  const groups =
    !page.language || page.language === 'ko'
      ? [
          { label: '병원 안내', sources: page.sources.filter((s) => s.kind === 'clinic') },
          {
            label: '의학·제도 참고 자료',
            sources: page.sources.filter((s) => s.kind === 'medical'),
          },
          { label: '', sources: page.sources.filter((s) => !s.kind) },
        ]
      : [{ label: '', sources: page.sources }];
  return (
    <aside className="provenance" id="sources" aria-label={t.sources}>
      <h2>{t.sources}</h2>
      {groups
        .filter((group) => group.sources.length > 0)
        .map((group) => (
          <div key={group.label}>
            {group.label && <h3>{group.label}</h3>}
            <ul>
              {group.sources.map((s, i) => (
                <li key={s.id ?? s.url} id={s.id?.match(/^(ref|guide)-/) ? s.id : undefined}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.title}
                    {page.sources.filter((t) => t.title === s.title).length > 1
                      ? ` · 자료 ${i + 1}`
                      : ''}
                    <ArrowUpRight size={13} />
                    <span className="sr-only"> ({t.newWindow})</span>
                  </a>
                  {s.additionalLinks?.map((link) => (
                    <span key={link.url}>
                      {' '}
                      ·{' '}
                      <a href={link.url} target="_blank" rel="noopener noreferrer">
                        {link.label}
                        <ArrowUpRight size={13} />
                        <span className="sr-only"> ({t.newWindow})</span>
                      </a>
                    </span>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        ))}
    </aside>
  );
}
// Manuscripts use bold emphasis and numbered references, including ranges such as [1–3,5].
function articleText(text: string, page: Page) {
  if (!page.sources.some((source) => source.id === 'ref-1')) return text;
  return text.split(/(\*\*[^*]+\*\*|\[[\d, –-]+\])/g).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (!/^\[[\d, –-]+\]$/.test(part)) return part;
    const separator = part.includes(', ') ? ', ' : ',';
    const numbers = part
      .slice(1, -1)
      .split(',')
      .flatMap((range) => {
        const [start, end = start] = range.trim().split(/[–-]/).map(Number);
        return Array.from({ length: end - start + 1 }, (_, offset) => start + offset);
      });
    return (
      <sup key={i}>
        [
        {numbers.map((number, index) => (
          <span key={number}>
            {index > 0 && separator}
            <a href={`#ref-${number}`} aria-label={`참고문헌 ${number}번`}>
              {number}
            </a>
          </span>
        ))}
        ]
      </sup>
    );
  });
}

function BodyBlocks({ page }: { page: Page }) {
  const collection = cardioParent(page.id);
  const rhythm = collection === 'cardio-arrhythmia' || page.id === 'cardio-arrhythmia-tests';
  return (
    <>
      {page.blocks.map((b, i) => (
        <section
          className="article-section"
          id={b.id ?? `section-${i + 1}`}
          key={b.id ?? b.heading}
        >
          <h2 id={b.legacyAnchor}>{b.heading}</h2>
          {b.text && <p>{articleText(b.text, page)}</p>}
          {b.bodyHtml &&
            (collection === 'cardio-cardiomyopathy' ? (
              <CardiomyopathyBody page={page} block={b} />
            ) : (
              <div
                className={rhythm ? 'article-manuscript rhythm-body' : 'article-manuscript'}
                dangerouslySetInnerHTML={{
                  __html: articleFragment(b.bodyHtml, basePath, { deferEmbeds: rhythm }).html,
                }}
              />
            ))}
          {b.paragraphs?.map((text, n) => (
            <p key={n}>{articleText(text, page)}</p>
          ))}
          {b.items && (
            <ul className="content-list">
              {b.items.map((text, n) => (
                <li key={n}>{articleText(text, page)}</li>
              ))}
            </ul>
          )}
          {b.steps && (
            <ol className="content-steps">
              {b.steps.map((text, n) => (
                <li key={n}>{articleText(text, page)}</li>
              ))}
            </ol>
          )}
          {page.id === 'vaccinations' &&
            b.id === 'vaccination-schedule' &&
            (() => {
              const asset = assets.find((item) => item.id === 'vaccination-schedule-2026')!;
              return (
                <ZoomImage
                  className="vaccination-figure"
                  src={href(asset.file)}
                  width={asset.width}
                  height={asset.height}
                  alt="영통탑내과 2026 성인 예방접종 일정표. 백신별 대상·기본 일정·메모는 바로 아래 표에서 확인할 수 있습니다."
                  caption="영통탑내과 2026 성인 예방접종 일정표"
                />
              );
            })()}
          {b.table && (
            <div
              className="answer-table-wrap"
              role="region"
              aria-label={b.table.caption}
              tabIndex={0}
            >
              <table className="answer-table">
                <caption>{b.table.caption}</caption>
                <thead>
                  <tr>
                    {b.table.columns.map((c) => (
                      <th scope="col" key={c}>
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.table.rows.map((row, n) => (
                    <tr key={n}>
                      {row.map((cell, j) =>
                        j === 0 ? (
                          <th scope="row" key={j}>
                            {articleText(cell, page)}
                          </th>
                        ) : (
                          <td key={j}>{articleText(cell, page)}</td>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {b.followingParagraphs?.map((text, n) => (
            <p key={n}>{articleText(text, page)}</p>
          ))}
          {b.subsections?.map((section) => (
            <div key={section.heading}>
              <h3>{section.heading}</h3>
              {section.paragraphs.map((text, n) => (
                <p key={n}>{articleText(text, page)}</p>
              ))}
            </div>
          ))}
          <AnswerSources page={page} ids={b.sourceIds} />
          <ContextLinks links={b.links} />
        </section>
      ))}
      {page.questions.length > 0 && (
        <section className="article-section qa-section" id="questions">
          <span className="eyebrow">QUESTIONS & ANSWERS</span>
          <h2>{pageLabels(page.language).questions}</h2>
          <div className="qa-list">
            {page.questions.map((q, i) => (
              <details id={questionAnchor(q, i)} key={q.question} open={i === 0}>
                <summary>
                  <span>Q.</span>
                  {q.question}
                </summary>
                <p>{articleText(q.answer, page)}</p>
                <AnswerSources page={page} ids={q.sourceIds} />
                <ContextLinks links={q.links} />
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
function AnswerSources({ page, ids = [] }: { page: Page; ids?: string[] }) {
  if (!ids.length) return null;
  return (
    <ul className="answer-sources" aria-label="이 설명의 참고 자료">
      {ids.map((id) => {
        const s = page.sources.find((s) => s.id === id)!;
        return (
          <li key={id}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.title}
              <ArrowUpRight size={13} />
              <span className="sr-only"> (새 창)</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
function ContextLinks({ links = [] }: { links?: ContentLink[] }) {
  if (!links.length) return null;
  return (
    <ul className="context-links">
      {links.map((l) => (
        <li key={`${l.pageId}#${l.anchor ?? ''}`}>
          <a href={href(pageById(l.pageId)!.path) + (l.anchor ? `#${l.anchor}` : '')}>
            {l.label} <ArrowRight size={14} />
          </a>
        </li>
      ))}
    </ul>
  );
}
function ReviewAttribution({ page }: { page: Page }) {
  const review = reviewFor(page);
  return review ? (
    <p className="small">
      {review.role === 'medical' ? '의료 검토' : '정보 확인'}:{' '}
      {review.reviewerId ? (
        <a href={href(`/doctors/${review.reviewerId}/`)}>{review.reviewer}</a>
      ) : (
        review.reviewer
      )}{' '}
      · <time dateTime={review.reviewedAt}>{review.reviewedAt.slice(0, 10)}</time>
    </p>
  ) : null;
}
function VisitPage() {
  return (
    <>
      <VisitInfo />
      <div className="location-panel">
        <div
          className="station-diagram"
          aria-label="망포역 3번 출구에서 도보 약 2분, 포레스퀘어 6층 609호"
        >
          <span className="station">
            수인분당선
            <br />
            <b>망포역</b>
          </span>
          <span className="walk">
            3번 출구 <ArrowRight /> 도보 약 2분
          </span>
          <span className="building">
            포레스퀘어
            <br />
            <b>영통탑내과 6F</b>
          </span>
        </div>
        <div>
          <span className="eyebrow">LOCATION</span>
          <h2>망포역 3번 출구, 포레스퀘어 6층 609호</h2>
          <p>{clinic.address}</p>
          <p>{clinic.parkingNote}</p>
          <a className="button" href={clinic.mapUrl} target="_blank" rel="noopener noreferrer">
            네이버 지도로 길찾기 <ArrowUpRight size={18} />
            <span className="sr-only"> (새 창)</span>
          </a>
        </div>
      </div>
      <div className="article-section">
        <h2>검사 예약·접수 확인</h2>
        <p>{clinic.bookingNote}</p>
      </div>
      <ClinicPhoto />
    </>
  );
}
function doctorSections(page: Page) {
  const doctor = physicians.find((d) => page.id === `doctor-${d.id}`)!;
  return [
    { id: 'doctor-careers', title: '주요 이력', entries: doctor.careers },
    { id: 'doctor-credentials', title: '인정 자격', entries: doctor.credentials },
    { id: 'doctor-memberships', title: '학회 활동', entries: doctor.memberships },
  ].filter((section) => section.entries.length > 0);
}
const clinicValues = [
  {
    title: '내과·가정의학과 전문의 진료',
    text: '박종설 내과 전문의와 박라영 가정의학과 전문의가 진료합니다.',
  },
  {
    title: '증상 평가부터 만성질환 관리까지',
    text: '심장·소화기·호흡기 증상을 평가하고 고혈압·당뇨병·고지혈증을 관리합니다.',
  },
  {
    title: '초음파·내시경과 건강검진',
    text: '심장·복부·갑상선·경동맥초음파, 위·대장내시경과 국가·채용·비자검진을 시행합니다.',
  },
];
function DoctorDetail({ page }: { page: Page }) {
  const doctor = physicians.find((d) => page.id === `doctor-${d.id}`)!;
  return (
    <div className="doctor-profile">
      <div className="profile-photo">
        <img
          src={href(`/assets/${doctor.image}-640.webp`)}
          width="640"
          height="664"
          alt={doctor.imageKind === 'portrait' ? `${doctor.name} ${doctor.role}` : ''}
        />
      </div>
      <div>
        <span className="eyebrow">{doctor.specialty}</span>
        <h2>
          {doctor.name} <small>{doctor.role}</small>
        </h2>
        {doctorSections(page).map(({ id, title, entries }) => (
          <section key={id} id={id}>
            <h3>{title}</h3>
            <ul>
              {entries.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
function SiteMap() {
  return (
    <div className="sitemap-grid">
      {siteMapGroups(pages).map(
        ({ title: category, pages: list }: { title: string; pages: Page[] }) => {
          return (
            list.length > 0 && (
              <section key={category}>
                <h2>{category}</h2>
                <ul>
                  {list.map((p) => (
                    <li key={p.id}>
                      <a href={href(p.path)}>
                        {p.title}
                        <ArrowUpRight size={14} />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )
          );
        },
      )}
    </div>
  );
}

export function PageContent({ page }: { page: Page }) {
  const t = pageLabels(page.language);
  const notice = notices.find((item) => item.id === page.id);
  const versions = languageVersions(page);
  const rhythmCard = arrhythmiaCard(page.id);
  const tocEntries = [
    ...(page.template === 'physician-detail'
      ? doctorSections(page).map((s) => ({ id: s.id, label: s.title }))
      : []),
    ...(page.id === 'about'
      ? clinicValues.map((v, i) => ({ id: `value-${i + 1}`, label: v.title }))
      : []),
    ...(!['symptoms', 'diseases'].includes(page.id) && page.template !== 'disease-hub'
      ? (hubGroups[page.id] ?? []).map((g: { title: string }, i: number) => ({
          id: `directory-${i + 1}`,
          label: g.title,
        }))
      : []),
    ...page.blocks
      .map((b, i) => ({ id: b.id ?? `section-${i + 1}`, label: b.heading }))
      .filter((entry) => !['visit', 'related-diseases'].includes(entry.id)),
    ...(page.id === 'notices'
      ? notices.map((notice) => ({ id: notice.id, label: notice.title }))
      : []),
    ...(page.id === 'fees' ? [{ id: 'fee-enquiry', label: '비용·서류 문의 연락처' }] : []),
  ];
  const hasToc =
    tocEntries.length > 0 &&
    !['visit', 'doctors', 'sitemap', 'search', 'cases', 'conditions'].includes(page.id);
  const section = sectionFor(page);
  const reader = !!cardioParent(page.id) || page.id === 'cardio-arrhythmia-tests';
  const directory =
    /index|hub/.test(page.template) && !['doctors', 'cases', 'notices'].includes(page.id);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData(page) }}
      />
      {page.id === 'home' ? (
        <Home />
      ) : (
        <>
          <div className={`page-heading library-heading ${directory ? 'directory-heading' : ''}`}>
            <div className="container">
              <nav className="breadcrumbs" aria-label={t.home}>
                <ol>
                  {breadcrumbs(page).map((p, i, a) => (
                    <li key={p.id}>
                      {i === a.length - 1 ? (
                        <span aria-current="page">{p.title}</span>
                      ) : (
                        <a href={href(p.path)}>{p.id === 'home' ? t.home : p.title}</a>
                      )}
                    </li>
                  ))}
                </ol>
              </nav>
              {section.id !== page.id && (
                <a className="page-category" href={href(section.path)}>
                  {section.title}
                </a>
              )}
              <h1 id="article-title">{page.title}</h1>
              {rhythmCard && (
                <p className="rhythm-term">
                  <span>부정맥 {rhythmCard.number}편</span> {rhythmCard.term}
                </p>
              )}
              <p className="page-intro">{page.intro}</p>
              {page.id === 'cardio-arrhythmia' && <ConductionDiagram />}
              {directory && <PatientBanner pageId={page.id} compact />}
              {((page.path.startsWith('/symptoms/') && page.id !== 'symptoms') ||
                page.path.startsWith('/diseases/') ||
                page.id === 'copyright-policy') && (
                <p className="content-updated">
                  내용 수정일 <time dateTime={page.updatedAt}>{page.updatedAt}</time>
                </p>
              )}
              {versions.length > 1 && (
                <nav className="language-switcher" aria-label="Language">
                  {versions.map((p) => (
                    <a
                      key={p.id}
                      href={href(p.path)}
                      hrefLang={p.language ?? 'ko'}
                      lang={p.language ?? 'ko'}
                      aria-current={p.id === page.id ? 'page' : undefined}
                    >
                      {languageNames[p.language ?? 'ko']}
                    </a>
                  ))}
                </nav>
              )}
            </div>
          </div>
          <div
            className={`container page-content library-page ${directory ? 'library-directory' : 'library-detail'} ${hasToc ? 'article-layout' : ''}`}
          >
            {hasToc && (
              <ArticleNavigation
                pageId={page.id}
                label={t.contents}
                entries={tocEntries}
                expandable={reader}
              />
            )}
            <article className="main-article">
              {notice && <NoticeMeta notice={notice} initialDay={koreaDate()} />}
              {page.id === 'visit' ? (
                <VisitPage />
              ) : page.id === 'doctors' ? (
                <DoctorCards />
              ) : page.template === 'physician-detail' ? (
                <DoctorDetail page={page} />
              ) : page.id === 'search' ? (
                <SiteSearch
                  indexUrl={href('/search-index.json')}
                  categories={searchCategories}
                  sitemapUrl={href('/sitemap/')}
                />
              ) : page.id === 'sitemap' ? (
                <SiteMap />
              ) : page.id === 'cases' ? (
                <>
                  <BodyBlocks page={page} />
                  <div className="case-originals" data-nosnippet>
                    {caseLinks.map((item) => (
                      <a
                        className="result-card"
                        key={item.url}
                        href={item.url}
                        target="_blank"
                        rel="nofollow noopener noreferrer"
                      >
                        <div>
                          <span className="eyebrow">{item.category}</span>
                          <h2>{item.title}</h2>
                          <p>{item.description}</p>
                          <span className="card-link">
                            병원 홈페이지에서 보기 <span className="sr-only">(새 창)</span>
                          </span>
                        </div>
                        <ArrowUpRight size={22} />
                      </a>
                    ))}
                  </div>
                </>
              ) : page.id === 'notices' ? (
                <>
                  <BodyBlocks page={page} />
                  <OriginalNoticesLink />
                  <NoticeBoard items={notices} initialDay={koreaDate()} basePath={basePath} />
                  <p className="article-copyright">
                    페이지 링크를 공유할 수 있습니다. 글·이미지의 재사용은 자료별 이용 조건을 확인해
                    주세요. <a href={href('/copyright/')}>저작권·콘텐츠 이용 안내</a>
                  </p>
                </>
              ) : null}
              {page.id === 'about' && (
                <div className="about-intro">
                  <ClinicPhoto />
                  <div className="values">
                    {clinicValues.map((value, i) => (
                      <div id={`value-${i + 1}`} key={value.title}>
                        <span>{String(i + 1).padStart(2, '0')}</span>
                        <h2>{value.title}</h2>
                        <p>{value.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {(page.urgentNotice || page.risk === 'urgent_context_review') && (
                <p className="urgent-note">
                  {page.urgentNotice ??
                    '심한 흉통·호흡곤란 또는 의식 저하가 있다면 예약을 기다리지 말고 119 등 긴급 도움을 요청하세요.'}
                </p>
              )}
              {page.id === 'about' && <OfficialChannels variant="about" />}
              {!directory && <PatientBanner pageId={page.id} />}
              <HubDirectory page={page} />
              <PatientDiagram pageId={page.id} />
              {!['cases', 'notices'].includes(page.id) && <BodyBlocks page={page} />}
              {reader && <CardioReader />}
              {notice && <NoticeDocument notice={notice} />}
              {page.id === 'fees' && (
                <div className="article-section" id="fee-enquiry">
                  <h2>비용·서류 문의 연락처</h2>
                  <a className="button" href={phoneHref}>
                    비용·서류 전화 문의 <ArrowUpRight size={16} />
                  </a>
                </div>
              )}
              {select(page.related).length > 0 && (
                <nav className="plain-related article-connections" aria-label={t.related}>
                  <strong>{t.related}</strong>
                  <PageLinks ids={page.related} />
                </nav>
              )}
              {page.id !== 'search' && page.id !== 'sitemap' && (
                <>
                  <ArticleFooter page={page} />
                  <ReviewAttribution page={page} />
                  {!['cases', 'notices'].includes(page.id) && <Sources page={page} />}
                </>
              )}
            </article>
          </div>
        </>
      )}
    </>
  );
}
