# 영통탑내과 정적 홈페이지 개발·운영 인수 문서

> 2026-12-30 현행 안내: [문서 색인](README.md), [현재 아키텍처](architecture/system.ko.md), [개발·검사](development/testing.ko.md), [운영 런북](operations/runbook.ko.md), [기능별 명세](features/README.md)를 먼저 읽는다. 아래는 여러 시점의 인수·작업 기록을 보존한 문서다. 45개 경로·과거 도메인·`PUBLICATION_MODE` 선택 등 당시 설명을 현재 설정으로 사용하지 않는다. 현재 경로와 색인 후보 수는 [구현 인벤토리](architecture/inventory.json)를 참고한다. main은 production 검증을 수행한다. 실제 배포 상태는 해당 실행의 증거로 확인한다.

작성일: 2026-09-11. 실제 구현의 기준 문서입니다. 사전 개발 계획과 다른 점은 이 문서와 코드가 우선합니다. 공개 콘텐츠는 [환자용 기준](patient-content-policy.ko.md)과 [전수 정리 결과](client-requests/content-audit-2026-09-11/README.md)를 따릅니다. 사이트는 기존 `yttop.co.kr`과 함께 운영하는 병원 홈페이지입니다.

최신 변경: [검색 공개 전환·구조화 데이터 확장](client-requests/production-release-2026-09-11/README.ko.md). 사용자가 의료·운영 검토 완료와 검색 공개를 명시적으로 확인했습니다. 현재 원고와 렌더러에 연결된 공개 확인 기록을 검사하고 main을 production으로 빌드합니다. [이전 AEO·GEO 개선](client-requests/aeo-geo-improvement-results-2026-09-11/README.md)은 공개 전환 전의 이력입니다.

## 구현 결과

Next.js 16.4.5 App Router, React 19.3.0, TypeScript, Tailwind CSS 4.3.3을 사용했습니다. `output: export`로 모든 페이지의 HTML을 미리 생성합니다. Node.js 24는 개발·빌드에만 필요하며 배포된 사이트는 서버 API나 데이터베이스 없이 동작합니다. 버전의 정확한 설치 결과는 `web/package-lock.json`에 고정했습니다.

ESLint는 Next.js 구성에 포함된 React·접근성 플러그인의 호환 범위에 맞춰 9.39.5에 고정했습니다. ESLint 10은 해당 플러그인과 실제 실행 오류가 있어 사용하지 않습니다. 추후 플러그인 호환 업데이트 후 함께 올립니다. Prettier 3.9.6으로 소스 형식을 정리했습니다.

현재 45개 경로를 구현했습니다. 병원 소개, 의료진 2명, 심장·초음파·내시경·내과 진료, 검진 안내, 건강정보 4편, 사례 원문 목록, 공지 채널 안내, 방문·비용·개인정보·검색·전체 페이지·404를 포함합니다. 사례 25편의 독립 요약, 공지 5편의 복제본, 작성 원칙 페이지는 공개 범위에서 제외했습니다. Next.js가 별도로 만드는 내부 오류 페이지는 이 수에 포함하지 않습니다.

홈페이지는 실제 병원 전경과 로고, 의료진 소개 이미지를 사용합니다. 로고 1개, 병원 전경 2개 크기, 의료진 소개 2개를 WebP로 변환했으며 전체 합계 115,256바이트입니다. 박라영 원장 이미지는 기존 사이트의 실루엣이므로 실제 인물 사진으로 표시하지 않습니다. 출처 URL·원본과 결과물의 SHA-256·크기는 `content/assets.json`에서 확인합니다. 환자 검사 이미지와 원본 사례 본문은 배포하지 않습니다.

## 파일과 수정 지점

| 대상 | 파일 | 변경 시 확인 |
|---|---|---|
| 45개 페이지 원고·질문·출처·관련 링크 | `content/pages.json` | 제목·요약·본문·출처를 함께 수정, 검수 갱신 |
| 페이지별 환자의 필요 | `content/page-intents.json` | 새 페이지의 환자용 목적 기록; 내부 검사에만 사용 |
| 기존 병원 사례 25개 연결 | `content/case-links.json` | 원문 링크·짧은 설명·출처 일치 확인 |
| 연락처·주소·진료시간·예약 안내 | `content/clinic.json` | 현재 운영 확인, 전체 페이지 재검수 |
| 의료진 이력 | `content/physicians.json` | 현재 소속·전문 분야와 실제 소개 이미지 확인 |
| 이미지 이력·해시 | `content/assets.json` | 실제 파일과 해시 일치 |
| 실제 검수 이력 | `content/reviews.json` | 현재 빈 배열, 승인 이력 창작 금지 |
| 사용자 공개 확인 | `content/publication-approval.json` | 실제 확인 문구·범위·digest·유효기간. 빌드 중 자동 갱신 금지 |
| 관측용 질문 32개 | `content/measurement-queries.json` | 기존 20개 + 조사 기반 12개; Q03은 기존 질문과 통합, 빈도 검증 없음 |
| 화면·헤더·방문 안내 | `web/src/components/` | 모바일·키보드·정적 HTML 검사 |
| 메타·JSON-LD·URL | `web/src/lib/site.ts`, `structured-data.mjs`, `urls.mjs` | 본문·답변 일치, 루트와 하위 경로 검사 |
| 빌드·검증·실측 | `web/scripts/` | `build`, `audit`, `performance`, `verify-live` |
| Actions 자동 배포 | `.github/workflows/pages.yml` | main push와 PR 검사, main만 배포 |

정적 페이지 경로는 `content/pages.json`을 단일 원장으로 사용합니다. `[...segments]`에서 `generateStaticParams`로 경로를 만들고, 동일 데이터로 제목·canonical·본문·관련 링크를 생성합니다. 전화 링크도 병원 연락처 데이터에서 만듭니다. 일반 페이지의 탐색과 모바일 메뉴, 질의응답 펼치기는 JavaScript 없이 동작합니다. 사이트 검색만 React 클라이언트 상태로 처리하며 검색어나 환자 정보를 외부에 보내지 않습니다.

## 실행

PowerShell에서 저장소 루트를 기준으로 실행합니다.

```powershell
Set-Location web
npm ci
npm run dev
```

개발 서버는 `http://localhost:3000`입니다. 실제 배포 결과를 확인하려면 아래 정적 빌드를 사용합니다.

```powershell
$env:SITE_ORIGIN = 'https://codepump-net.github.io'
$env:SITE_BASE_PATH = '/yt-top-webforai'
npm run build
npm run serve
```

로컬 정적 검토 주소는 `http://127.0.0.1:3000/yt-top-webforai/`입니다. 이 빌드의 canonical은 배포 예정 주소를 가리킵니다. 루트 배포 검증은 `SITE_BASE_PATH=''`로 다시 빌드합니다. 환경 변수는 빌드 시 결정되므로 경로나 도메인을 바꿀 때 반드시 재빌드합니다. 브라우저 URL의 수동 변경이나 Pages 설정만으로 기존 HTML의 canonical이 바뀌지 않습니다.

```powershell
npm run content:validate
npm run lint
npm run typecheck
npm test
npm run harness-check
npm run test:e2e
npm run test:performance
```

Windows 브라우저 검사는 설치된 Microsoft Edge를 사용합니다. Linux CI는 Playwright Chromium을 설치합니다. 성능 검사는 압축 전송을 지원하는 로컬 정적 서버에서 모바일 Lighthouse를 실행합니다. 결과는 `web/reports/`, 실패 추적은 `web/test-results/`, 브라우저 보고서는 `web/playwright-report/`에 기록합니다. 이 폴더들은 git에 넣지 않고 Actions artifact로 보관합니다.

## SEO·AEO·GEO 구현 범위

| 목적 | 구현 |
|---|---|
| 정적 문서 발견·해석 | 페이지별 HTML, 한국어 lang, h1 한 개, 제목·설명·canonical, 절대 OG URL |
| 답변에 필요한 정보 구조 | 핵심 답변, 검사 목적·준비·한계, HTML 질의응답, 문서 내 목차 |
| 병원·의료진 식별 | 공통 MedicalClinic·WebSite ID, 의료진 Person·ProfilePage, BreadcrumbList |
| 출처·신뢰의 검토 가능성 | 주제를 구분한 병원·기관 자료 링크, 실제 승인 후에만 검토자 표시; 제작·검수 상태는 내부 기록 |
| 탐색 연결 | 서비스 허브·상세·의료진·건강정보·방문 안내 사이의 관련 링크 |
| 이미지·접근성 | 로컬 WebP, 폭·높이·alt, 아래쪽 이미지 지연 로드, 키보드·감소된 모션·모바일 화면 대응 |
| 노출 준비 | production의 실제 indexable URL만 sitemap.xml, review의 HTML noindex, 정적 404 |
| 관측 | 질문 집합과 인용 URL·브랜드 언급·오류·인간 검토 정확도를 분리 집계 |

FAQ 본문과 동일한 FAQPage·Question·Answer를 제공합니다. Google의 변경 기록에 따라 FAQ 리치 결과를 성공 기준에서 제외했으며 AI 인용을 보장하지 않습니다. `llms.txt`는 production에서만 만드는 선택적 탐색 파일이며 순위 상승 효과를 가정하지 않습니다. 구현 방식은 [Next.js 정적 내보내기](https://nextjs.org/docs/app/guides/static-exports), [Google AI 최적화 안내](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [Google 검색 변경 기록](https://developers.google.com/search/updates)을 참고했습니다.

main의 production 빌드는 사용자 공개 확인 기록을 검증한 뒤 43개 페이지를 색인 허용하고 `out/sitemap.xml`에 기록합니다. 사이트 검색과 404는 noindex입니다. PR·로컬 기본 review 빌드는 모든 페이지에 `noindex, follow`를 설정하고 사이트맵을 비웁니다. review의 후보 사이트맵은 `reports/planned-sitemap.xml`에만 기록하며 검색엔진에 제출하지 않습니다. 색인 허용은 실제 검색 노출을 보장하지 않으며 noindex는 접근 통제 기능이 아닙니다.

프로젝트 경로의 `/yt-top-webforai/robots.txt`는 호스트 루트 `/robots.txt`를 대신하지 못합니다. 검토본을 robots에서 차단하면 noindex를 읽지 못할 수 있어 HTML 지시어로 제외합니다. 병행 운영 시 새 환자 안내는 자기 주소를 canonical로 사용합니다. 같은 병원의 MedicalClinic ID는 `https://yttop.co.kr/#clinic`으로 통일합니다. 실질적 중복 문서를 추가할 때 대표 URL을 별도로 판단합니다.

## 자동 배포

워크플로는 루트 경로와 저장소 하위 경로에서 각각 설치 → 취약점 검사 → lint → 단위 검사 → 기존 Python 하네스 검사 → 45페이지 빌드/감사 → 타입 검사 → 브라우저/접근성/성능 검사 순으로 실행합니다. 둘 다 성공해야 Pages를 배포합니다. PR은 검토 모드로 검사하며 배포하지 않습니다. 빌드 시 환자용 페이지 목적과 내부 문구·내부 파일 유출도 검사합니다.

main 배포 직전 원격 main의 SHA를 확인하므로 오래된 실행이 최신 사이트를 덮어쓰지 못합니다. `cancel-in-progress: false`로 배포 중단을 피합니다. Pages 배포 후 같은 실행의 `checks-project` artifact에서 기대 매니페스트를 가져와 45페이지 실제 HTML 해시, canonical, noindex, 없는 경로의 HTTP 404를 검사합니다. `build-manifest.json`은 `reports/`에만 생성하며 공개 사이트에서 다운로드하지 않습니다. 로컬에서 `verify:live`를 실행할 때도 해당 배포의 `reports/build-manifest.json`이 필요합니다.

다음 저장소 변수로 배포를 변경할 수 있습니다.

| 변수 | 기본값 | 의미 |
|---|---|---|
| `PUBLICATION_MODE` | `production` | 현재 콘텐츠에 유효한 공개 확인 또는 개별 검토 기록이 필요. PR은 review |
| `SITE_ORIGIN` | `https://codepump-net.github.io` | 경로 없는 HTTPS origin |
| `SITE_BASE_PATH` | `/yt-top-webforai` | 독립 도메인 루트는 `/`를 명시 |

Pages는 GitHub Actions 방식으로 활성화돼 있으며 배포 주소는 `https://codepump-net.github.io/yt-top-webforai/`입니다. 배포가 막혀도 검사를 통과한 `site-project` 결과물과 `checks-project` 보고서는 artifact로 남습니다. 이전 문서의 최초 Pages 활성화 실패는 과거 이력입니다. 실제 실행 결과는 최신 공개 전환 기록에 남깁니다.

기존 `yttop.co.kr`을 유지하며 동시에 운영합니다. 기존 사이트를 종료하거나 301로 일괄 이전하지 않습니다. 과거 [145개 URL 대응표](implementation-plan/legacy-url-map.csv)는 조사 이력이며 현재 이관 실행 지시가 아닙니다. 공지는 원래 게시판에서, 사례는 원래 게시물에서 읽도록 연결합니다.

## 운영·의료 검토 후 검색 공개

사용자는 2026-09-11 의료·운영 검토와 검색 공개 조건 검토를 마쳤다고 확인했습니다. 현재는 `publication-approval.json`의 실제 확인 문구·대상·유효기간·콘텐츠 digest를 사용하는 공개 경로입니다. 확인 기록을 자동으로 재생성하지 않습니다. 특정 검토자의 이름이 제공되면 별도로 개별 검토 기록을 남길 수 있습니다. 토요일 점심 적용 등 현재 내용에서 미확정으로 남긴 사실을 이 확인만으로 새로운 확정값으로 바꾸지는 않습니다.

아래는 공개 확인 기록을 사용하지 않고 **실명 검토 기록으로 전환할 때**의 절차입니다.

1. 원고와 모든 공통 화면 문구를 실제 의료진·운영 담당자가 검토하고 수정합니다. 자료의 이용 권한과 사례 요약의 게시 적절성도 함께 확인합니다.
2. `clinic.json`의 `operationsReview`에 실제 담당자, 확인 기록, 검토 시각·만료 시각과 `factsDigest`를 기록합니다. 해시는 `loadContent()`가 반환한 해석 완료 `clinic`에서 `operationsReview`를 뺀 객체의 `sha256`입니다. 원시 JSON만 해시하면 파생 주소·표시 시간이 빠져 일치하지 않습니다. 검수 기간은 담당자가 실제로 정합니다.
3. 해당 페이지의 `reviewStatus`를 `approved`로 변경한 다음 `npm run content:validate`를 실행합니다. `reports/review-inventory.json`에 이 상태의 검수 대상 digest가 생성됩니다.
4. 실제 검토 결과만 `content/reviews.json`에 입력합니다. 각 indexable 페이지에 `pageId`, `status: approved`, `reviewer`, `role: medical 또는 operations`, ISO 8601 `reviewedAt`·`expiresAt`, `evidence`, `digest`가 필요합니다. 의료 설명 페이지는 medical 역할과 실제 프로필의 `reviewerId`가 필요하며 이름이 일치해야 합니다. 개인정보가 있는 원본 검토 기록은 비공개로 보관하고 evidence에는 내부 기록 식별자나 공개 가능한 확인 설명만 씁니다.
5. `npm run build:release`로 검사합니다. 누락·만료·미래 검토·본문이나 공통 병원 정보 변경으로 digest가 달라진 기록은 거절합니다. 공유 렌더링 템플릿이 바뀌어도 재검토가 필요합니다. digest는 변경 탐지 수단이며 전자서명이나 의사 자격 검증이 아닙니다.
6. 기존 사이트와 병행할 주소와 검색 공개 범위를 확인한 후 `PUBLICATION_MODE=production`으로 변경하고 Actions를 실행합니다. 실제 배포의 canonical·sitemap·noindex 여부를 확인한 다음 Google Search Console·네이버 서치어드바이저의 소유권 인증·사이트맵 제출을 진행합니다. 계정이나 인증 코드를 추정해서 넣지 않습니다.

운영 호스팅은 [GitHub Pages 이용 제한](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)을 포함해 확인합니다. 제품의 목적은 병원 소개와 진료·방문 안내입니다. 결제·환자 정보 입력·온라인 예약 처리 기능은 없으며, 전화와 지도 링크를 제공합니다.

## AI 인용 관측 하네스

`content/measurement-queries.json`에는 편집 질문 32개가 있습니다. 기존 20개에 조사 기반 12개를 추가했으며 Q03은 기존 두근거림 질문에 연결했습니다. 검증된 검색 빈도나 독립 환자 수요 순위가 아니며 `frequencyEvidence`는 null입니다. 지식인 이용자의 원문이나 개인정보를 포함하지 않습니다.

관측 원본은 비공개 파일의 JSON 배열로 보관합니다. 각 기록에는 `queryId`, `engine`, `period`, `language`, `runId`, `status`를 넣고, 성공한 답변은 `answer`, `citations`도 넣습니다. 사람이 정확성을 검토했다면 `accurate`와 실제 `reviewer`를 기록합니다. 실패는 status `error`로 남기고 없는 답변을 만들지 않습니다.

```powershell
npm run measure -- .local/observations.json
```

인용 URL은 병원 배포 origin과 프로젝트 경로가 모두 일치해야 합니다. 같은 GitHub 호스트의 다른 프로젝트나 비슷한 공격자 도메인은 제외합니다. 유효 답변을 분모로 인용률과 언급률을 계산하고 오류 수·질문 커버리지·사람이 검토한 정확도는 별도로 제공합니다. 답변 수집 자체는 엔진의 정식 기능·허용된 API 범위에서 수행하며 이번 작업에서 실측하지 않은 AI 노출 효과를 만들지 않습니다.

`originalSites`에 정의한 원 사이트 인용과 신규 사이트 인용, 둘의 합집합을 각각 집계합니다. 같은 답변에 둘 다 있어도 합집합에서는 한 번 셉니다. 관측에는 가능한 `model`, `region`, `searchMode`, `querySetVersion`도 기록하세요. 값이 다른 조건은 같은 집계로 섞지 않으며 누락된 조건은 null로 남깁니다. 새로운 질문 집합을 과거 관측의 버전으로 임의 입력하지 않습니다.

기존 `harness/hospital_harness.py`는 조사 단계의 v1 계약과 관측 도구로 유지합니다. 실제 앱은 `web/scripts/content-contract.mjs`의 v2 계약을 사용하며, 두 스키마가 같거나 v1의 모든 검사를 자동으로 대체한다고 주장하지 않습니다. 기존 구조 회귀 검사는 본문·개인정보를 제거한 저장소 내부 fixture로 실행되므로 CI에 로컬 크롤링 자료가 필요하지 않습니다.

## 자료 관리와 복구

2026-10-10 사용자 도메인 재배포: `SITE_ORIGIN=https://yttop.kr`, `SITE_BASE_PATH=/`, `PUBLICATION_MODE=review`로 빌드한다. sharp는 0.35.5, source-map-js는 1.2.2로 패치했다. 보안 검사는 `npm run audit:dependencies`로 전체 의존성의 npm audit 결과를 확인한다. 아직 수정 버전이 없는 [braces GHSA-vfj7-8cjw-p6xm](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm)만 2026-11-10 00:00 UTC까지 한시적으로 예외 처리한다. 예외는 lockfile의 dev 전용 braces 3.0.3 및 ESLint 의존 경로(`eslint-config-next → @next/eslint-plugin-next → fast-glob → micromatch → braces`)로 제한한다. 현재 ESLint 설정에는 `settings.next.rootDir` 사용자 입력이 없으며, 외부 요청이나 환자 입력을 glob으로 처리하지 않는다. 배포물은 정적 파일만 포함한다. 이는 취약점 수정이 아니며, 신규 advisory·런타임 의존성·버전 변경·예외 만료·audit 조회 실패는 배포를 차단한다. 원본 결과와 판정은 CI 내부 `reports/npm-audit*.json`에 보관한다. upstream 패치가 나오면 업데이트하고 예외를 제거한다.

원본 크롤링과 OCR, 515개 수집 이미지가 있는 `research/`는 로컬 조사 자료로 유지하고 공개 저장소에 올리지 않습니다. 앱에는 선별된 이미지와 출처를 가진 편집 원고만 들어갑니다. `seed_content.py`, `polish_content.py`, `prepare-assets.mjs`는 최초 가져오기 도구이며 CI 필수 단계가 아닙니다. 이후 원고를 수정한 뒤 초기화 도구를 다시 실행하면 편집 내용을 덮어쓸 수 있으므로 일반 유지보수는 JSON 파일을 직접 수정합니다.

장애 복구는 정상 커밋으로 코드·콘텐츠 변경을 되돌리는 새 커밋을 만들어 main에 push하는 방식으로 진행합니다. 과거 실행의 배포만 재실행하면 최신 SHA 검사가 막도록 되어 있습니다. 정상 커밋의 원고도 검수 만료 여부를 다시 검사하므로, 오래된 의료정보를 검사 없이 재배포하지 않습니다. 도메인이나 basePath를 변경했다면 해당 값으로 다시 빌드합니다.

## 2026-11-07 Google 인증 파일 추가와 배포 의존성 갱신

사용자가 제공한 `google88d628c717fa2f5c.html`을 내용 변경 없이 `web/public/`에 추가했다. 기존 Google 인증 파일과 네이버 태그도 유지한다. 파일 게시와 Google 계정 화면의 소유권 확인은 별도 단계이며, 계정에서 확인 버튼을 누른 결과를 배포 성공으로 대신 기록하지 않는다.

첫 배포 실행 [42371936737](https://github.com/codepump-net/yt-top-webforai/actions/runs/42371936737)은 기존 의존성의 신규 보안 권고 때문에 중단됐다. Next.js·ESLint 설정을 16.4.5, Vitest를 5.1.0으로 갱신하고 Zod·Vite·undici·Puppeteer의 관련 전이 의존성을 lockfile에서 갱신했다. `@typescript-eslint/typescript-estree`가 요구하는 minimatch 10 계열에는 [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) 수정이 없어 이 의존 경로에만 `minimatch ^11.0.1` override를 적용했다. 상위 패키지가 수정 버전을 직접 허용하면 이 override를 제거한다. 공개 승인 기록과 배포 검증 조건은 변경하지 않았다. 갱신 후 로컬 의존성 검사는 예외 없이 통과했다.

## 2026-11-07 검색 발견·클릭 개선과 방문 통계

사용자가 개발 가능한 검색 개선을 바로 진행하라고 요청했다. 홈에서 검사·검진·방문 안내 12개를 구체적인 링크 문구로 직접 연결했다. 그중 8개 안내의 본문 링크 경로가 두 번에서 한 번으로 줄었다. 준비 안내 6개의 검색 제목과 2개의 설명은 기존 본문의 범위에서 구체화했다. 기존 화면에 배정된 이미지가 있는 18개 페이지는 공유·대표 이미지도 같은 자료로 연결하며, 비자검진 6개 언어 버전은 XML 사이트맵에도 상호 링크를 제공한다. 전체 범위는 135개 경로와 검색 대상 132개를 유지한다. `npm run audit:discovery`는 메뉴·푸터·검색·사이트맵에 의존하지 않는 본문 링크를 검사하며 빌드마다 실행된다.

사용자가 제공한 GA4 측정 ID `G-FLPH2Y4NPY`와 컨테이너 `GTM-PMTZZ9VT`의 실제 연결을 확인했다. 사용자는 방문자에게 통계 관련 팝업·배너·버튼이나 추가 행동을 절대로 요구하지 말라고 명시했다. 최종 구현은 방문자 통계 UI를 전혀 렌더링하지 않는다. 컨테이너를 한 번 로드하며, 분석·광고 저장과 광고 개인맞춤 동의 상태를 기본 `denied`로 설정해 제한적인 쿠키 없는 측정을 사용한다. 방문자의 동의를 임의로 부여하지 않는다. 기존 향상된 측정 계정 설정은 사용자 요청대로 유지한다. 사이트 검색·사례 페이지와 검색어가 있는 URL은 제외하며, 페이지 URL의 쿼리·프래그먼트와 상세 유입 경로를 전송하지 않는다. 전화·지도 클릭은 `contact_click`의 `contact_method=phone|map`으로 집계한다. 클릭은 실제 통화·예약 완료를 뜻하지 않는다. 쿠키 없는 측정에서는 재방문자·세션 등 일부 보고 지표가 제한되며, Google 처리·모델링 조건에 따라 표시 범위가 달라질 수 있다.

개인정보 처리 안내만 실제 통계 처리에 맞게 갱신했다. 의료 본문·진료 사실·기존 의료 출처·의료 검토 상태는 바꾸지 않았으며 기존 공개 확인의 시각·기간·범위는 유지한다. 승인된 운영·기술 변경에 대한 digest만 갱신하고 새 의료 승인이나 검토자를 만들지 않았다. 통계 확인은 운영자의 Google Analytics 계정에서 수행하며 개발·분석 보고서는 공개 웹 출력에 포함하지 않는다. 설치 검증 방문은 실제 환자 방문 성과와 구분한다. 배포와 전체 검증은 최종 변경의 GitHub Actions 실행에서 확인한다.

[전체 작업과 후속 운영 기준](client-requests/seo-improvement-2026-11-07/action-plan.json)은 내부 자료이며 웹 출력에 포함하지 않는다. 사용자는 기존 홈페이지 편집 권한이 없으므로 기존 홈페이지 링크 추가는 작업 범위에서 제외했다. 과거 준비한 링크 HTML은 참고 이력이며 후속 필수 작업이 아니다. 실제 검색 노출·클릭·색인 수의 증가는 후속 Search Console 관측으로 확인한다.

최종 사이트 커밋 `0e1482ba90e51d8ce8c4f874b60ee503bc5d0eb0`의 [배포 실행 42376575041](https://github.com/codepump-net/yt-top-webforai/actions/runs/42376575041)이 성공했다. 루트·프로젝트 경로 각각 단위 검사 100개, Python 하네스 17개, 브라우저 검사 72개와 콘텐츠·접근성·성능 검사를 통과했고 운영 사이트 135개 경로를 검증했다. 운영 사이트의 독립 브라우저 설치 검사에서는 통계 UI 0개, GA 쿠키 없음, 컨테이너 한 번 로드, `page_view` 수집 서버 HTTP 204를 확인했다.

이 전송 성공을 일반 GA4 통계 보고서의 완전한 작동으로 표현하지 않는다. 모든 방문에 `analytics_storage=denied`를 적용한 현재 구현에서는 보고서에 이벤트·방문자·세션이 표시되지 않을 수 있다. [Google의 행동 모델링 기준](https://support.google.com/analytics/answer/11161109?hl=ko)은 별도의 동의 데이터와 트래픽을 요구하므로 현재 사이트에서 모델링이 가능하다고 가정하지 않는다. 보고서가 비어 있어도 설치 실패나 실제 방문 0명으로 단정하지 않으며, 보고서를 채우기 위해 방문자 창을 다시 추가하거나 동의를 임의로 부여하지 않는다.

2026-11-07 최종 배포 후 `/visit/`, `/checkups/national/`, `/services/heart/echocardiography/`, `/health/colonoscopy-preparation-questions/`, `/checkups/employment/`의 Search Console 색인 생성 요청이 모두 접수됐다. 각 URL은 검사 당시 Google에 알려지지 않은 URL로 표시됐으며, 실제 URL의 색인 가능성 검사 후 우선순위 크롤링 대기열 추가 확인을 받았다. 접수는 실제 색인 완료나 순위 상승을 뜻하지 않는다.
