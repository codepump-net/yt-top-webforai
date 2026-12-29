# SEO·AEO·GEO 설계와 관측

2026-12-30 기준의 로컬 구현과 검증 절차다. 실시간 색인·순위·AI 인용 성과는 별도 관측이 필요하다.

## 1. 목적과 용어

SEO는 환자 안내를 발견·해석할 수 있게 하고, 이 프로젝트에서 AEO는 질문에 답하는 내용 구조, GEO는 생성형 응답에서의 정확한 이해·인용을 관측하는 작업을 가리킨다. 세 용어를 각각 별도 환자 페이지나 비공개 AI 전용 주장으로 구현하지 않는다.

Google은 AI 검색에도 일반 SEO 원칙을 적용하며 별도 특수 최적화를 요구하지 않는다고 설명한다. 해당 링크 자격에는 색인과 스니펫 제공 가능성이 필요하지만 노출은 보장되지 않는다. 이 설명을 다른 모든 AI 서비스의 동작으로 일반화하지 않는다. [Google AI 기능 공식 안내](https://developers.google.com/search/docs/appearance/ai-features).

## 2. 현재 기술 계약

| 항목 | 구현 | 확인 위치 |
|---|---|---|
| HTML 본문 | 원고와 실제 링크를 정적 생성 | App Router·`content.tsx` |
| 제목·설명 | 페이지별 `metaTitle`·`description` | `site.ts`의 `pageMetadata()` |
| canonical | 빌드 origin/basePath + 자기 경로 | `urls.mjs`, `site.ts` |
| OG·Twitter | 절대 URL·실제 대표 이미지·alt | `page-image.mjs`, `pageMetadata()` |
| 탐색 | 8개 메뉴·허브·관련 안내·홈 주요 안내 12개 | `information-architecture.mjs` |
| hreflang | 비자 안내 6개 언어의 상호 연결·x-default | `languageVersions()`, `build.mjs` |
| JSON-LD | 병원·사이트·페이지·의료진·검사·FAQ·목록 | `structured-data.mjs` |
| sitemap·robots | production 후보만 XML, review 빈 XML | `build.mjs` |
| 날짜 | 확인된 시각만 `dateModified`·`datePublished` | 콘텐츠 계약·구조화 데이터·audit |
| 선택적 `llms.txt` | production 안내 링크 모음 | 빌드 스크립트. 검색 효과를 전제하지 않음 |

canonical은 중복·매우 유사한 문서의 대표 URL 신호다. 동일 병원이라는 이유로 두 도메인을 일괄 통합하지 않는다. 독립 안내는 자기 주소를 사용한다. [Google canonical 안내](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

## 3. 환자에게 유용한 답변 구조

한 페이지에서 주된 질문을 명확히 하고, 요약 답변 → 필요한 설명·준비 → 한계·위험 신호 → 관련 안내·출처로 이어지게 한다. 질문 제목·앵커·표는 필요한 경우 사용한다. 문장 수나 키워드 반복을 목표로 두지 않는다.

FAQ 구조화 데이터는 화면의 질문·답변과 일치해야 한다. 공개되지 않은 주장·가짜 검토자·추측한 가격·조회수·별점은 추가하지 않는다. 구조화 데이터 문법 통과는 검색의 특별 표시를 보장하지 않는다. [Google 구조화 데이터 정책](https://developers.google.com/search/docs/appearance/structured-data/sd-policies).

## 4. 병원·문서 식별과 날짜

`MedicalClinic` ID는 `https://yttop.co.kr/#clinic`, 새 `WebSite`와 페이지 ID는 새 사이트 origin을 사용한다. 병원 실체와 사이트 제품 이름을 구분하며 `content/clinic.json`의 사실을 사용한다. 사용자 공개 확인은 의사의 개인 검토자 표기가 아니다.

의료진·검사·FAQ·Article 등의 그래프는 실제 화면 역할과 비교한다. Article의 날짜는 `modifiedAt`·`publishedAt`을 확인하고, 없는 게시 시각을 만들지 않는다. [Google Article 속성 안내](https://developers.google.com/search/docs/appearance/structured-data/article).

## 5. 언어·사이트맵·검색 제외

현재 전면 다국어 사이트가 아니라 **비자검진 안내 한 주제의 한국어+번역 5개**다. 서로 대응하는 안내만 hreflang으로 연결한다. `/zh-hans/` URL과 `zh-Hans` 언어 태그의 표기를 구분한다. [Google 다국어 안내](https://developers.google.com/search/docs/specialty/international/localized-versions).

현재 293개 경로 중 290개가 색인 후보다. `/search/`, `/cases/`, `/404.html`은 제외한다. 검토 빌드에서는 `web/reports/planned-sitemap.xml`로 후보와 날짜를 확인한다. 공개용 XML은 검토 중에 비워 둔다. XML 제출은 수집·색인 완료 증거가 아니며, 내부 링크도 함께 유지한다. [Google 사이트맵 안내](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview).

프레임워크가 오류 화면을 일반 경로(`/404/`, `/_not-found/`)로도 내보내면 호스트가 HTTP 200으로 제공한다. 빌드는 이 사본을 지우고 `404.html`만 남기며, 정적 감사는 원장 경로와 검색엔진 소유 확인 파일 외의 HTML을 거절한다.

review/noindex는 인증 수단이 아니다. robots로 검토 문서를 전부 막아 noindex 읽기를 방해하지 않는다. 하위 경로의 robots 파일은 호스트 루트 파일과 역할이 같다고 가정하지 않는다.

## 6. 검증과 성과 확인

| 층위 | 사용할 증거 | 알 수 없는 것 |
|---|---|---|
| 콘텐츠 | 원고·근거·환자 목적 검토 | 검토만으로 실제 검색 노출 |
| 정적 품질 | `audit:static`, `audit:discovery`, 구조화 데이터 검사 | Google의 실제 크롤링·색인 |
| 배포 품질 | 같은 실행 매니페스트로 실제 HTML·robots·XML 대조 | 개별 환자의 이용 만족도 |
| 검색 계정 | Search Console 등의 확인 가능한 기간·속성 보고서 | 데이터에 없는 AI 서비스별 성과 |
| AI 관측 | 질문 버전·서비스·모델·언어·시점·인용·사람의 판정 | 전체 이용자 환경의 대표성 |

발견 감사는 검색·사이트맵·브레드크럼을 제외한 **정적 본문 링크 그래프**를 분석한다. 이를 실제 크롤러 데이터로 보고하지 않는다. AI 관측은 새 사이트·원 사이트·둘 중 하나의 인용, 브랜드 언급, 오류·미검토를 분리한다. 미측정은 0이 아니다.

계정 소유 확인 파일·태그가 존재해도 계정 연결·권한·색인이 확인된 것은 아니다. 이번 문서 작업에서는 루트의 미추적 Google·Naver 확인 파일을 변경·배포하지 않는다.

### 로컬 점검과 측정

`web/`에서 빌드 후 `npm run audit:seo`를 실행하면 `reports/seo-review/`에 경로별 JSON과 CSV가 생성된다. 본문과 글 도입부, 질문형 제목, 별도 문답, 표, 각주와 출처 링크를 내보낸 HTML에서 센다. 질문 합계는 질문형 제목과 문답의 합이다. 과거 비교가 필요하면 `npm run audit:seo -- --compare`를 사용한다. 보관 자료가 없는 곳은 `missingBaselines`에 표시한다. 이전 요청의 보고서는 기본 출력 경로에서 제외한다.

`metrics.json`과 `page-metrics.csv`에서 `inlineCitationCount`는 본문 각주 링크의 등장 횟수다. `sourceLinkCount`는 하단 출처, 각주가 가리키는 번호별 참고문헌, 보충 자료와 문답 출처, 각주에서 직접 연결한 외부 URL을 합쳐 페이지 안에서 중복을 제거한 수다. 하단·번호별·보충 출처는 각각 `footerSourceLinkCount`, `referenceLinkCount`, `supportingSourceLinkCount`로도 확인할 수 있다. 그림·영상의 출처 표기는 `mediaSourceLinkCount`로 별도 집계한다. 보고서 합계는 각 페이지의 수치를 더하므로 같은 URL이 여러 페이지에 나오면 페이지마다 집계된다.

`declaredSourceCount`는 원고의 `sources` 항목 수다. `sourceCount`는 이 목록과 화면의 출처 링크를 합쳐 중복을 제거한 URL 수다. 이 중 병원 홈페이지와 건강백과 도메인을 제외한 목록과 개수는 `externalSourceUrls`와 `externalSourceCount`에 기록한다. 출처로 표시되지 않은 일반 링크는 자동으로 근거 자료로 분류하지 않는다.

질환백과와 전체 페이지 안내의 링크·제목·설명 변경은 목록 스냅숏 검사에서 확인한다. 항목 추가나 삭제처럼 중요한 변경이면 해당 목록의 실제 변경 시각을 `modifiedAt`에, 한국 날짜를 `updatedAt`에 기록하고 변경 내역을 확인한 뒤 스냅숏을 갱신한다. 단순 빌드 시각을 사용하지 않는다. 질환백과 화면에도 수정일을 표시한다.

심장 질환 글의 대표 이미지는 `content/cardio-images.json`에서 직접 지정한다. 본문에 보이는 모식도 또는 교육 영상 표지만 선택한다. SVG를 선택한 경우 `node scripts/prepare-cardio-previews.mjs`로 공유용 PNG를 출력하고 한글과 도판을 확인한다. 이미지와 파일 경로는 공개 검증 범위에 포함된다.

| 실행 명령 | 평가 대상 |
|---|---|
| `npm run measure -- <관측 JSON>` | 단일 질문 106개 중 해당 버전의 질문 |
| `npm run measure:conversations -- <관측 JSON>` | 같은 대화를 유지하는 24개 시나리오, 총 72개 질문 |

두 평가 세트 모두 부정맥·심근병증 33개 경로를 포함한다. 기존 순서와 ID를 보존하고 새 항목을 끝에 추가한다. 운영 관측에는 실제 답변과 표시된 인용 주소만 넣고 수집 당시의 `querySetVersion`을 함께 기록한다.

단일 질문의 분모는 `2026-09-11-v2` 32개, `2026-09-25-v3` 53개, `2026-09-28-v4` 73개, `2026-12-30-v5` 106개다. 대화는 `2026-09-25-v1` 13개와 `2026-12-30-v2` 24개 시나리오를 지원하며 한 입력에 한 버전만 사용한다. 두 명령 모두 버전이 생략된 행을 현재 버전으로 채운 뒤 그룹화와 중복 검사를 수행한다. 입력에 `querySetVersion`을 명시하면 등록된 버전 문자열만 허용한다. `null`·배열·숫자·빈 문자열은 집계 전에 거부한다. 단일 질문 보고서의 `catalogVersion`은 현재 버전, `versions`는 관측에 사용된 버전 목록이다. 여러 버전을 함께 집계하면 보고서의 `version`은 `null`이며 그룹별 `querySetVersion`을 확인한다.

- `currentSiteCitedAnswers`는 `https://yttop.kr/`, `legacySiteCitedAnswers`는 이전 GitHub Pages 프로젝트 경로를 집계한다. 둘 다 인용해도 `newSiteCitedAnswers`에는 한 번만 포함한다. 기존 병원 홈페이지는 `originalSiteCitedAnswers`로 구분한다.
- `targetCitationRate`는 목표 경로가 있는 유효 답변 중 해당 경로를 인용한 비율이다. 질의 문자열과 문단 주소는 제외한다.
- `clinicMentionRate`와 `siteMentionRate`는 각각 병원명과 건강백과 명칭을 집계한다. `brandMentionRate`는 어느 한쪽이라도 등장한 답변의 비율이다. 대화에서 `unprompted`로 시작하는 지표는 명칭을 먼저 제시한 질문부터 이후 답변까지 제외한다.

## 7. 변경 시 절차

1. 환자의 필요와 본문·제목·요약·근거를 먼저 확인한다.
2. 관련 안내·분류·검색 용어와 대표 이미지를 연결한다.
3. review 빌드의 HTML·JSON-LD·언어·URL·공개 경계를 검사한다.
4. 현재 내용에 필요한 실제 공개 근거를 확인해 production 검사·배포를 수행한다.
5. 계정 권한이 있는 운영자가 수집·색인·클릭을 추적한다. 관측 기간과 자료 출처를 내부 기록에 남긴다.

환자의 추가 행동을 요구하는 측정 기능은 [제품 기준](../patient-content-policy.ko.md)에 따라 보류한다. 원 사이트 수정은 이 절차의 필수 조건이 아니다.
