# 항암치료 중 증상 안내 061~076 반영 기록

11월 30일 요청에 따라 [제공 원고 16편](index.html)을 TOP 건강백과 검토본에 편성했다. 발열 글은 기존 주소를 사용하고 나머지 15편의 새 주소는 증상백과 아래에 만들었다. 061번의 기존 문단 링크 11개와 FAQ 링크를 유지했다. 기존 37도대 증상 안내도 보존했다. 각 원고의 검색 설명과 본문을 옮기고 제공된 FAQ 5개씩을 문답과 구조화 데이터에 반영했다.

| 번호 | 증상 | 사이트 경로 |
|---|---|---|
| 061 | 발열 | `/health/fever-during-cancer-treatment/` |
| 062 | 오한·인후통 | `/symptoms/cancer/chills-sore-throat/` |
| 063 | 지속되는 구토 | `/symptoms/cancer/persistent-vomiting/` |
| 064 | 설사 | `/symptoms/cancer/diarrhea/` |
| 065 | 혈변·심한 복통 | `/symptoms/cancer/bloody-stool-abdominal-pain/` |
| 066 | 마른기침·호흡곤란 | `/symptoms/cancer/cough-shortness-of-breath/` |
| 067 | 심한 피로 | `/symptoms/cancer/severe-fatigue/` |
| 068 | 섭취 감소·탈수 | `/symptoms/cancer/dehydration/` |
| 069 | 변비·복부팽만 | `/symptoms/cancer/constipation-bloating/` |
| 070 | 손발 저림 | `/symptoms/cancer/peripheral-neuropathy/` |
| 071 | 손발바닥 통증·물집 | `/symptoms/cancer/hand-foot-syndrome/` |
| 072 | 피부발진·가려움 | `/symptoms/cancer/rash-itching/` |
| 073 | 구내염 | `/symptoms/cancer/oral-mucositis/` |
| 074 | 케모포트 이상 | `/symptoms/cancer/port-redness-pain/` |
| 075 | 백혈구 증가 주사 뒤 통증 | `/symptoms/cancer/gcsf-bone-pain/` |
| 076 | 등통증·다리 힘 빠짐 | `/symptoms/cancer/back-pain-leg-weakness/` |

## 환자가 글을 찾는 경로

증상백과의 ‘암 치료 중 증상’에는 종합 안내와 상세 글 16편을 표시한다. 종합 안내의 해당 증상 문단에서 각 글로 이동할 수 있다. 지지치료 안내의 수액·백혈구 증가 주사·케모포트 문단에도 관련 글을 연결했다. 각 상세 글에서 종합 안내와 지지치료 안내로 돌아갈 수 있다.

## 원고와 출력물 대조

- 원고 HTML에 표시된 항목을 편별 TXT와 대조했다. 출력 HTML에서는 16편의 제목·검색 설명·소제목, 핵심 답변을 포함한 본문 529문단, FAQ 80개, 문헌 107건을 편별로 대조했다. FAQ 답변의 인용번호도 본문과 동일하게 작동한다. 본문과 FAQ의 인용 링크 711개를 순서대로 원고와 비교하고, 각 번호에 해당하는 문헌이 같은 페이지에 한 번씩 있는지 확인했다.
- 제공된 외부 주소 70개의 자동 접속 결과는 HTTP 200이 50개, 203이 10개, 403이 9개, 406이 1개였다. 응답 코드만으로 전문 열람이나 문헌 전체의 의학 검토를 판정할 수 없다. 원고 10편에서 주소 없이 인용한 정재호 강의에는 연자와 제목이 일치하는 공식 프로그램 링크를 ‘강의 프로그램’으로 표시했다. [서울아산병원 내과 연수강좌 프로그램](https://www.amcimt.co.kr/program)
- 061의 38℃ 즉시 연락 기준, 071의 일상 활동에 지장이 생긴 카페시타빈 손발증후군 대응, 076의 신경 증상과 응급 MRI 안내를 각 원자료와 대조했다. 원내 CT 보유·항암제 조절을 약속하는 문장을 추가하지 않았고, 074의 후버바늘 제거와 포트 기기 제거 구분을 원문대로 옮겼다. [CDC 발열 안내](https://www.cdc.gov/cancer-preventing-infections/patients/fever.html) · [DailyMed 카페시타빈 환자 안내](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=29885ada-b743-419c-8f15-edd4247c76ca) · [NICE 척수압박 지침](https://www.nice.org.uk/guidance/ng234/chapter/recommendations)
- 브라우저에서 화면 폭 320·390·1440px로 16편 전부의 가로 넘침을 검사하고, 자바스크립트를 끈 상태에서 각 글의 다섯 번째 FAQ와 인용 링크를 열었다. ‘항암 목아픔’, ‘항암 손끝 저림’, ‘백혈구 주사 통증’, ‘항암 다리 힘 빠짐’ 검색의 첫 결과가 해당 상세 글임을 확인했다.

## 사이트 검증

기본 주소와 `/yt-top-webforai` 하위 주소에서 각각 186경로를 검토용으로 내보냈다. 두 빌드의 내부 링크·메타데이터·구조화 데이터·정적 리소스·탐색 검사가 통과했다. 일반 탐색으로 환자용 페이지에 도달하는 최대 깊이는 3회였다. 검토본은 noindex이며 예정 사이트맵에 183경로가 있다. 타입 검사·린트·단위 검사 108건·하네스 검사 17건을 통과했다. 하위 경로 브라우저 검사 11건을 통과했다. 기본 주소의 전체 브라우저 검사에서는 76건 통과, 실패 0건이었다. 운영 통계 전용 검사 1건은 검토 모드에서 실행 대상이 아니다.

## 최종 교정

게시정보에 지정한 제목 16개와 검색 설명을 유지했다. 본문·FAQ·응급 안내에서 혼용된 ‘의식 변화’, ‘기력 저하’, ‘전신 상태’, ‘응급 평가’, ‘경구 섭취’의 띄어쓰기를 정리했다. 072번의 ‘가슴과 등 등에’라는 반복 표현은 발진이 생길 수 있는 부위를 나열해 정리했다. 정재호 강의 제목에서 빠진 부제 구분 기호도 공식 프로그램과 맞췄다. 원고 파일은 전달 당시 그대로 보존했다.

## 공개 확인

11월 30일 사용자는 항암 안내 16편과 관련 진료 안내에 대해 병원 측의 “의료·운영 검토 모두 완료”를 확인했다. 최종 교정 및 공개 배포 요청에 따라 이번 변경분과 기존 페이지의 공개 근거를 합쳐 색인 대상 183개를 [공개 확인 기록](../../../content/publication-approval.json)에 반영했다. 개별 의료진 검토자나 검토일은 표시하지 않는다. 실제 배포 결과와 공개 HTML 대조 기록은 [GitHub Pages 실행 이력](https://github.com/codepump-net/yt-top-webforai/actions/workflows/pages.yml?query=branch%3Amain)에서 확인할 수 있다.
