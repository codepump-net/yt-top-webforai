# 심장·혈관 8편 검색엔진 색인 점검

2026년 12월 8일 01:52~02:00 한국시간에 운영 주소 8개를 확인했다. Google 공개 검색에서 개정 글 3편의 주소가 노출됐다. 신규 3편은 Google과 네이버 모두에서 직접 링크를 찾지 못했다. 마지막 수집 시점과 이번 배포본의 색인 여부는 8편 모두 미확인이다.

| 운영 글 | 구분 | Google 공개 검색 | 네이버 공개 검색 |
|---|---|---|---|
| [본태성 고혈압](https://yttop.kr/diseases/cardio/hypertension/) | 개정 | 직접 링크 확인, 개정 전 제목 표시 | 직접 링크 미발견 |
| [이상지질혈증](https://yttop.kr/diseases/cardio/dyslipidemia/) | 개정 | 일치 결과 없음 | 직접 링크 미발견 |
| [죽상경화증](https://yttop.kr/diseases/cardio/atherosclerosis/) | 개정 | 직접 링크 확인 | 직접 링크 미발견 |
| [안정형 협심증](https://yttop.kr/diseases/cardio/stable-angina/) | 개정 | 직접 링크 확인 | 직접 링크 미발견 |
| [급성 심근경색](https://yttop.kr/diseases/cardio/acute-myocardial-infarction/) | 개정 | 일치 결과 없음 | 직접 링크 미발견 |
| [이차성 고혈압](https://yttop.kr/diseases/cardio/secondary-hypertension/) | 신규 | 일치 결과 없음 | 직접 링크 미발견 |
| [변이형 협심증](https://yttop.kr/diseases/cardio/vasospastic-angina/) | 신규 | 일치 결과 없음 | 직접 링크 미발견 |
| [심근교](https://yttop.kr/diseases/cardio/myocardial-bridge/) | 신규 | 일치 결과 없음 | 직접 링크 미발견 |

Google에서 각 글의 정확한 경로를 `site:yttop.kr/diseases/cardio/…/` 형식으로 검색하고 결과 링크의 목적지를 대조했다. 본태성 고혈압은 ‘고혈압이란 무엇인가요?’로 시작하는 개정 전 제목이 표시됐다. 죽상경화증과 안정형 협심증은 검색에 표시된 제목이 개정 전후에 같아 어느 배포본인지 식별할 수 없었다. 네이버에서는 각 경로 검색과 `site:yttop.kr 질환명` 검색의 첫 결과 화면을 확인했다. 도메인만 검색했을 때에는 네이버에 홈페이지가 표시됐다. 공개 검색 결과에 주소가 없어도 색인에서 제외됐다고 단정할 수 없다. [Google의 site 검색 범위](https://developers.google.com/search/docs/monitor-debug/search-operators/all-search-site?hl=ko)

Google Search Console은 현재 계정에 도메인 속성 및 HTTPS URL 접두어 속성의 조회 권한이 없다고 표시했다. 네이버 서치어드바이저는 로그인 화면까지 접근했다. 이번 점검에서는 두 운영자 도구의 URL별 색인 판정이나 마지막 수집 시각을 조회할 수 없었다. [Google Search Console](https://search.google.com/search-console?resource_id=sc-domain%3Ayttop.kr) · [네이버 URL 검사 안내](https://searchadvisor.naver.com/guide/url-inspection)

운영 글 8편 모두 HTTP 200으로 열렸고, 본문 제목이 해당 원고와 일치했다. 각 글은 자기 주소를 대표 URL로 지정했고, robots 메타 태그에는 `index, follow`가 있으며 색인을 제한하는 HTTP 응답 헤더는 없었다. robots.txt는 전체 경로의 수집을 허용하고 사이트맵에는 8개 대표 주소가 모두 포함돼 있었다. [운영 robots.txt](https://yttop.kr/robots.txt) · [운영 사이트맵](https://yttop.kr/sitemap.xml)

## 12월 8일 수집·색인 요청 접수 기록

Google Search Console에서 운영 권한이 있는 계정으로 `https://yttop.kr/` 속성에 접근했다. 개정 5편과 신규 3편의 대표 주소를 각각 검사한 뒤 ‘색인 생성 요청’을 제출했다. 8편 모두 우선순위 크롤링 대기열에 추가됐으며, 각 URL 검사 화면에서 ‘색인 생성 요청됨’을 확인했다. 실제 재수집 및 이번 배포본의 색인 완료 시점은 별도다. [Google Search Console](https://search.google.com/search-console?resource_id=https%3A%2F%2Fyttop.kr%2F)

운영 홈페이지에 게시된 네이버 인증 태그로 사이트 소유확인이 완료됐다. 서치어드바이저의 ‘웹 페이지 수집’에서 8개 대표 주소를 제출하고, ‘수집 요청 내역’에 표시된 주소와 등록 시각을 대조했다. [네이버 수집 요청 내역](https://searchadvisor.naver.com/console/site/request/crawl?site=https%3A%2F%2Fyttop.kr)

| 글 | 네이버 수집 요청 등록 시각(한국시간) |
|---|---|
| 본태성 고혈압 | 02:14:34 |
| 이차성 고혈압 | 02:09:09 |
| 이상지질혈증 | 02:14:42 |
| 죽상경화증 | 02:14:46 |
| 안정형 협심증 | 02:15:08 |
| 급성 심근경색 | 02:15:12 |
| 변이형 협심증 | 02:09:20 |
| 심근교 | 02:14:30 |
