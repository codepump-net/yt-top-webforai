# 의뢰자 요청서·요청별 자료

의뢰자 요청서와 각 요청에 따른 계획·검토·구현·검증·배포 자료를 모아 관리한다. 2026-11-16 정리에서 기존 날짜 포함 폴더 **26개·680개 파일**을 원래 폴더명 그대로 이곳으로 이동했다.

## 관리 기준

- 새 날짜별 의뢰자 요청 폴더는 `docs/client-requests/` 아래에 만든다. 기존 요청의 후속 자료는 해당 요청 폴더에 연결한다.
- 요청서·참고 자료·검토·반영 결과를 요청별로 함께 보관하고 현행 기능 명세를 연결한다.
- 공통 개발·운영 기준은 [docs 색인](../README.md)의 주제별 문서에서 관리한다. 당시 수치·승인·배포 기록을 현재 상태로 사용하지 않는다.
- 과거 JSON·로그·CSV·첨부의 값과 파일 해시는 유지한다. 그 안의 이전 `docs/{날짜별 폴더}/...` 문자열은 당시 실행 경로이며 현재 위치는 `docs/client-requests/{같은 폴더}/...`이다.
- 개인정보·비공개 검수 원문·비밀값은 공개 저장소나 환자용 사이트에 추가하지 않는다.

## 전체 요청 목록

| 일자 | 요청 자료 | 대표 문서 |
|---|---|---|
| 2026-09-11 | [AEO·GEO 개선 요청·실행 계획](aeo-geo-improvement-plan-2026-09-11/) | [README.md](aeo-geo-improvement-plan-2026-09-11/README.md) |
| 2026-09-11 | [AEO·GEO 개선 반영·검증](aeo-geo-improvement-results-2026-09-11/) | [README.md](aeo-geo-improvement-results-2026-09-11/README.md) |
| 2026-09-11 | [환자용 콘텐츠 범위·전수 정리](content-audit-2026-09-11/) | [README.md](content-audit-2026-09-11/README.md) |
| 2026-09-11 | [검색 공개 전환](production-release-2026-09-11/) | [README.ko.md](production-release-2026-09-11/README.ko.md) |
| 2026-09-11 | [검색·AI 대응 사이트 비교](seo-aeo-geo-comparison-2026-09-11/) | [README.ko.md](seo-aeo-geo-comparison-2026-09-11/README.ko.md) |
| 2026-09-11 | [SEO·AEO·GEO 최종 검토](seo-aeo-geo-review-2026-09-11/) | [README.md](seo-aeo-geo-review-2026-09-11/README.md) |
| 2026-09-25 | [원장 원고 반영·검토](director-content-review-2026-09-25/) | [README.ko.md](director-content-review-2026-09-25/README.ko.md) |
| 2026-09-25 | [환자 목적별 탐색 개편](patient-navigation-2026-09-25/) | [README.ko.md](patient-navigation-2026-09-25/README.ko.md) |
| 2026-09-26 | [심장·혈관 원고·검사 안내 반영](director-content-review-2026-09-26/) | [README.ko.md](director-content-review-2026-09-26/README.ko.md) |
| 2026-09-27 | [원장 추가 요구사항](director-requirements-2026-09-27-afternoon/) | [README.ko.md](director-requirements-2026-09-27-afternoon/README.ko.md) |
| 2026-09-27 | [통합반영 요청](integrated-update-2026-09-27/) | [README.ko.md](integrated-update-2026-09-27/README.ko.md) |
| 2026-09-27 | [요청 계획·원고 검토](plan-review-2026-09-27/) | [README.ko.md](plan-review-2026-09-27/README.ko.md) |
| 2026-09-28 | [최종 개선 요구·반영](final-improvement-2026-09-28/) | [README.ko.md](final-improvement-2026-09-28/README.ko.md) |
| 2026-09-28 | [최종 세션 검토](final-session-review-2026-09-28/) | [README.ko.md](final-session-review-2026-09-28/README.ko.md) |
| 2026-09-28 | [원본 이미지 관리](original-images-2026-09-28/) | [README.ko.md](original-images-2026-09-28/README.ko.md) |
| 2026-09-28 | [보완 요구·실행 계획](remediation-plan-2026-09-28/) | [README.ko.md](remediation-plan-2026-09-28/README.ko.md) |
| 2026-09-28 | [문장·근거 전수 검토](sentence-audit-2026-09-28/) | [README.ko.md](sentence-audit-2026-09-28/README.ko.md) |
| 2026-09-29 | [요청 원문·체크리스트·자료 반영](plan-content-checklist-2026-09-29/) | [README.ko.md](plan-content-checklist-2026-09-29/README.ko.md) |
| 2026-10-01 | [로고 오류 검토](logo-audit-2026-10-01/) | [report.ko.html](logo-audit-2026-10-01/report.ko.html) |
| 2026-10-01 | [원본 로고 교정](logo-correction-2026-10-01/) | [report.ko.html](logo-correction-2026-10-01/report.ko.html) |
| 2026-10-15 | [그리드 화면 개선·배포](grid-release-2026-10-15/) | [deployment.json](grid-release-2026-10-15/deployment.json) |
| 2026-10-15 | [검색 미노출 원인 검토](seo-indexing-review-2026-10-15/) | [README.ko.md](seo-indexing-review-2026-10-15/README.ko.md) |
| 2026-10-15 | [검색 공개·메타데이터 개선](seo-release-2026-10-15/) | [README.ko.md](seo-release-2026-10-15/README.ko.md) |
| 2026-10-16 | [AEO·GEO 운영 대시보드 개발계획](aeo-geo-operations-plan-2026-10-16/) | [README.ko.md](aeo-geo-operations-plan-2026-10-16/README.ko.md) |
| 2026-11-07 | [검색 발견·클릭·측정 개선](seo-improvement-2026-11-07/) | [action-plan.json](seo-improvement-2026-11-07/action-plan.json) |
| 2026-11-08 | [구조화 데이터 날짜·시간 수정](structured-data-datetime-2026-11-08/) | [README.ko.md](structured-data-datetime-2026-11-08/README.ko.md) |
| 2026-11-24 | [11월 콘텐츠 24편 반영](2026-11-24/) | [반영·검토 기록](2026-11-24/README.ko.md) |
| 2026-11-29 | [소화기 증상 원고 25편](2026-11-29-1/) | [현 사이트 대조 및 작업 목록](2026-11-29-1/README.ko.md) |
| 2026-11-29 | [호흡기·감염 원고 16편](2026-11-29-2/) | [작업 목록·반영·검증 결과](2026-11-29-2/README.ko.md) |
| 2026-11-30 | [항암치료 중 증상 원고 16편](2026-11-30/) | [편별 반영 및 검증 기록](2026-11-30/README.ko.md) |
| 2026-12-01 | [내분비·신장·목·혈액·류마 증상과 검사 해설 91편](2026-12-01/) | [전달 자료 검토와 사이트 반영안](2026-12-01/README.ko.md) |
| 2026-12-08 | [심장·혈관 질환백과 개정 원고 8편](2026-12-08/) | [반영 경로와 검증 기록](2026-12-08/README.ko.md) |
| 2026-12-26 | [부정맥 질병백과 009–034](2026-12-26/) | [28쪽 반영 범위와 기능](2026-12-26/publication.ko.md) |
| 2026-12-29 | [심근병증 질병백과 036–039](2026-12-29/) | [5쪽 반영 범위와 두 요청의 공개 확인](2026-12-29/publication.ko.md) |

두 요청의 원본 전달 자료와 내부 대조 기록은 각 날짜의 로컬 폴더에 보관한다. 해당 폴더의 `README.ko.md`, `implementation.ko.md`, `final-review.ko.md`, `corrections.ko.md`에서 계획부터 검토와 교정까지 확인할 수 있다.

## 요청 관련 개별 자료

- **[2026-10-16 AEO GEO 운영 대시보드 상세 개발계획](aeo-geo-operations-plan-2026-10-16/README.ko.md)** — 무료 운영을 우선한 Cloudflare·GitHub Actions 구성, 데이터·API 계약, 단계별 개발·검증, 인증·배포·복구 절차. 계획 문서이며 앱 구현·배포 완료 기록이 아님.

- **[2026-09-29 이번 세션 요약보고서](plan-content-checklist-2026-09-29/session-report.ko.md)** — 주요 작업, 최종 검증과 커밋·푸시·review 배포 결과.
- **[2026-09-29 배포 전 최종 검토](plan-content-checklist-2026-09-29/predeploy-review.ko.md)** — 이식 패키지 논이슈 제외, 최초 54개 재대조. 날짜·지원 대상·접종 조건·시제·띄어쓰기 수정과 전체 검증, 실제 공개 승인 상태 기록.
- **[2026-09-29 자료 부족 해결·감염병 원문 반영](plan-content-checklist-2026-09-29/infection-resolution.ko.md)** — 사용자 후속 지시에 따른 공식 16쪽 대체, 동일 PDF·원문 확대·전수 검증 완료. 현재 체크리스트 54개 충족·부분 충족 0개·미충족 0개. 로컬 review 결과.

- **[2026-09-29 감염병 예방 자료 검색·확보](plan-content-checklist-2026-09-29/infection-source-retrieval.ko.md)** — 질병관리청 공식 PDF 3개 다운로드, 실제 7쪽·16쪽·38쪽 확인. 요청된 15쪽 원문은 동일성 미확인.
- **[2026-09-29 plan 원문·원본 언급 전수 조사](plan-content-checklist-2026-09-29/original-material-references.ko.md)** — 7개 문서의 관련 표현·줄 번호, 감염병 PDF의 식별 가능한 정보와 준비할 자료.
- **[2026-09-29 전체 미해결 항목표](plan-content-checklist-2026-09-29/outstanding-items.ko.md)** — 자료 부족 7개 해결 결과와 별도 운영·승인·배포 확인 사항.
- **[2026-09-29 생성 이미지 정확성 검토](plan-content-checklist-2026-09-29/image-accuracy.ko.md)** — 17개 전수 대조, 4개 이미지 수정, 공식 근거·전후 파일·남은 확인 사항과 재검증 기록.
- **[2026-09-29 콘텐츠 요청·작업 전후 체크리스트](plan-content-checklist-2026-09-29/README.ko.md)** — 이식 절차를 제외한 plan 요청 54개 검수 기준, 문구 20곳·공지 6편·이미지 17개·공식 대체 원문 16쪽 대조. [작업 후 결과 기록표](plan-content-checklist-2026-09-29/work-results.ko.md) · [원문 요청 대응](plan-content-checklist-2026-09-29/source-coverage.ko.md). [개발 결과](plan-content-checklist-2026-09-29/implementation.ko.md): 초기 구현 기록. [PNG 17개 최초 재제작 결과](plan-content-checklist-2026-09-29/redrawn-images.ko.md): 로컬 135경로, 47개 충족·2개 부분 충족·5개 미충족(감염병 원문 관련). [최종 재검토와 추가 코드 보완](plan-content-checklist-2026-09-29/final-review.ko.md).
- **[2026-09-27 통합반영안 적용](integrated-update-2026-09-27/README.ko.md)** — 108개 경로, 검색·진료분야·예방접종·단일 목차·사례 제외. [작업 의도 확인 및 review 배포 완료](integrated-update-2026-09-27/deployment.ko.md) · [간단 작업 결과 보고서](integrated-update-2026-09-27/work-report.ko.md)
- **[2026-09-27 plan 문서 검토](plan-review-2026-09-27/README.ko.md)** — 적용 전 구현 상태와 원고 차이 검토 기록. 이후 작업 범위는 위 통합반영안 적용 기록을 우선
- **[2026-09-26 콘텐츠 업데이트](director-content-review-2026-09-26/implementation.ko.md)** — 심장·혈관 20편, 검사 정보·공통 안내·백과 분류. 검토 모드 94개 경로, [9월 27일 배포 완료](director-content-review-2026-09-26/deployment.ko.md)
- **[2026-09-26 세션 요약](director-content-review-2026-09-26/session-summary.ko.md)** — 요구사항 반영 대조, 재검토 수정 사항과 검증 결과
- **[검색 공개 전환 기록](production-release-2026-09-11/README.ko.md)** — 사용자 의료·운영 검토 완료 확인, production 설정과 구조화 데이터 확장
- **[개발·운영 인수 문서](../development-handoff.ko.md)** — 현재 실행·검증·배포 절차
- **[환자용 콘텐츠 기준](../patient-content-policy.ko.md)** — 공개 범위와 사실·출처 기준
- **[콘텐츠 전수 정리](content-audit-2026-09-11/README.md)** — 당시 45개 경로와 기존 병원 사이트 병행 운영
- **[3개 사이트 실제 비교](seo-aeo-geo-comparison-2026-09-11/README.ko.md)** — 검색 공개 전환 전의 측정과 비교
- [초기 상세 실행 계획](../implementation-plan/README.md), [개발 스펙](../website-spec.ko.md), [URL 대응표](../route-map.csv), [완료 기준](../acceptance-criteria.csv) — 역사적 설계 자료

기존 이력 색인의 갱신일: 2026-10-16. 과거 76개 페이지 계획은 현재 경로 원장이나 공개 승인 기록을 대신하지 않는다. 조사·검증 보고서는 웹 출력과 분리한다.
