# 12월 1일 배포 신규 글 76개 수집·색인 점검

2026년 12월 1일 한국시간 04:28에 배포가 완료됐다. 04:30에 점검한 운영 응답에서 신규 주소 76개 모두 두 검색엔진에 수집을 허용했다. 04:34까지 확인한 자료만으로는 Google·네이버가 실제 수집하거나 색인한 신규 글의 수를 확정할 수 없었다. [배포 실행](https://github.com/codepump-net/yt-top-webforai/actions/runs/46494457601) · [원고별 대표 주소와 작업표](manuscript-routes.ko.md)

## 운영 사이트

작업표의 ‘신규 작성’ 76개 고유 주소를 확인했다. 모두 리디렉션 없이 HTML을 HTTP 200으로 응답했고 본문 제목이 운영 원장의 제목과 일치했다. 각 페이지의 canonical은 요청 주소였고 robots 메타값은 모두 `index, follow, max-image-preview:large`였다. X-Robots-Tag 응답 헤더는 76개 모두 없었다. robots.txt는 Googlebot과 네이버 Yeti의 접근을 허용했고, 여기에 명시된 XML 사이트맵의 259개 고유 주소 중에 각 신규 글이 한 번씩 포함됐다. 각 글은 홈페이지에서 HTML 링크 두 번으로 이동할 수 있었다. [운영 robots.txt](https://yttop.kr/robots.txt) · [운영 XML 사이트맵](https://yttop.kr/sitemap.xml)

## 검색엔진 관측

| 구분 | 공개 검색 결과 | 운영자 도구에서 확인한 내용 |
|---|---|---|
| Google | `site:yttop.kr`에서 홈페이지와 기존 안내가 표시됐다. 신규 글 077의 정확한 경로를 넣은 `site:` 검색에서는 일치 결과가 없었다. 신규 글 표본은 1개다. | 현재 브라우저 계정의 Search Console에는 URL 접두어 속성(https://yttop.kr/)과 도메인 속성(yttop.kr) 모두 접근 권한이 없었다. 사용 가능한 CLI 계정도 Search Console 읽기 범위가 없어 URL 검사 데이터를 조회할 수 없었다. |
| 네이버 | 도메인 대조 검색에서 홈페이지가 표시됐다. 76개 개별 경로를 `site:`로 조회해 받은 첫 결과 화면에서 발견된 신규 글 직접 링크는 0개였다. | 현재 로그인한 서치어드바이저의 사이트 목록에 `https://yttop.kr`가 있었고 ‘소유확인 진행’이 표시됐다. 이 계정으로는 해당 사이트의 URL별 수집·색인 보고서가 열리지 않았다. |

공개 검색의 미노출만으로 색인 제외를 판정할 수 없다. 실제 수집 시점은 Google URL 검사의 마지막 크롤링 기록에서, 실제 색인은 Google의 색인 상태와 네이버 URL 검사의 수집·색인 여부에서 확인할 수 있다. [Google 공개 검색 범위](https://developers.google.com/search/docs/monitor-debug/search-operators/all-search-site?hl=ko) · [Google URL 검사 항목](https://developers.google.com/webmaster-tools/v1/urlInspection.index/UrlInspectionResult) · [네이버 URL 검사 안내](https://searchadvisor.naver.com/guide/url-inspection)

## 편별 점검 결과

‘통과’는 위 운영 사이트 항목 전부를 충족했다는 뜻이다. ‘없음’은 해당 공개 검색 화면에서 대상 글의 직접 링크를 확인하지 못했다는 뜻이다. 두 운영자 도구의 실제 수집·색인 판정은 전 행에서 미확인이다.

| 원고 | 운영 글 | 운영 조건 | Google 공개 검색 | 네이버 공개 검색 |
|---|---|---|---|---|
| 077 | [갈증과 다뇨가 심할 때 당뇨와 고혈당 응급상황을 확인하는 법](https://yttop.kr/symptoms/endocrine/thirst-and-polyuria/) | 통과 | 없음 | 없음 |
| 078 | [식은땀·떨림·혼돈이 저혈당일 때 즉시 해야 할 일](https://yttop.kr/symptoms/endocrine/low-blood-sugar-symptoms/) | 통과 | 표본 외 | 없음 |
| 082 | [추위를 많이 타고 붓고 변비가 생기면 갑상선검사가 필요한가요?](https://yttop.kr/symptoms/endocrine/cold-intolerance-swelling-constipation/) | 통과 | 표본 외 | 없음 |
| 083 | [더위를 많이 타고 두근거리며 체중이 줄면 갑상선기능항진증일까요?](https://yttop.kr/symptoms/endocrine/heat-intolerance-palpitations-weight-loss/) | 통과 | 표본 외 | 없음 |
| 084 | [창백·어지럼·숨참이 있을 때 빈혈 원인과 출혈을 확인하는 검사](https://yttop.kr/symptoms/blood/pallor-dizziness-breathlessness/) | 통과 | 표본 외 | 없음 |
| 085 | [쉽게 멍들고 출혈이 반복될 때 혈소판·간기능·약물을 확인하는 이유](https://yttop.kr/symptoms/blood/easy-bruising-and-bleeding/) | 통과 | 표본 외 | 없음 |
| 086 | [손발 저림이 당뇨·비타민결핍·갑상선·신경압박 때문인지 확인하는 법](https://yttop.kr/symptoms/endocrine/hand-foot-numbness/) | 통과 | 표본 외 | 없음 |
| 101 | [골다공증은 왜 증상이 없을까요? 허리통증·키 감소·골절로 발견되는 신호](https://yttop.kr/symptoms/endocrine/height-loss-and-fragility-fractures/) | 통과 | 표본 외 | 없음 |
| 102 | [피로·어지럼·혈압 변화가 부신 이상 때문일 때 확인하는 증상과 검사](https://yttop.kr/symptoms/endocrine/adrenal-symptoms-and-blood-pressure/) | 통과 | 표본 외 | 없음 |
| 103 | [손발 저림·근육경련·요로결석이 부갑상선 이상과 관련될 때 확인하는 검사](https://yttop.kr/symptoms/endocrine/parathyroid-symptoms-and-calcium/) | 통과 | 표본 외 | 없음 |
| 104 | [생리불순·무월경·안면홍조가 난소기능 이상일 때 확인하는 증상과 검사](https://yttop.kr/symptoms/endocrine/irregular-periods-and-hot-flashes/) | 통과 | 표본 외 | 없음 |
| 105 | [두통·시야 변화·생리불순·심한 피로가 뇌하수체 이상일 때 확인하는 신호](https://yttop.kr/symptoms/endocrine/headache-vision-and-pituitary-symptoms/) | 통과 | 표본 외 | 없음 |
| 106 | [당뇨병 합병증의 증상, 눈·콩팥·신경·발·심혈관 이상을 알아보는 법](https://yttop.kr/symptoms/endocrine/diabetes-complication-symptoms/) | 통과 | 표본 외 | 없음 |
| 107 | [갑상선기능항진증의 합병증 증상, 부정맥·심부전·안병증과 응급 신호](https://yttop.kr/symptoms/endocrine/hyperthyroidism-complications/) | 통과 | 표본 외 | 없음 |
| 108 | [갑상선기능저하증의 합병증 증상, 심장·신경·생식기능 변화와 응급 신호](https://yttop.kr/symptoms/endocrine/hypothyroidism-complications/) | 통과 | 표본 외 | 없음 |
| 109 | [갑상선염의 경과와 합병증 증상, 목 통증·두근거림·기능저하를 구분하는 법](https://yttop.kr/symptoms/endocrine/thyroiditis-symptom-course/) | 통과 | 표본 외 | 없음 |
| 110 | [갑상선암 수술 후 손발 저림·목소리 변화·두근거림, 합병증과 재발 신호를 구분하는 법](https://yttop.kr/symptoms/endocrine/symptoms-after-thyroid-cancer-surgery/) | 통과 | 표본 외 | 없음 |
| 089 | [거품뇨·부종·소변량 감소가 함께 있으면 신장검사가 필요한가요?](https://yttop.kr/symptoms/kidney/foamy-urine-and-kidney-tests/) | 통과 | 표본 외 | 없음 |
| 090 | [혈뇨가 보일 때 요로감염·결석·신장·방광질환을 확인하는 순서](https://yttop.kr/symptoms/kidney/blood-in-urine/) | 통과 | 표본 외 | 없음 |
| 091 | [소변량이 갑자기 줄 때 탈수·신부전·요로폐색을 확인해야 하는 이유](https://yttop.kr/symptoms/kidney/sudden-decrease-in-urine/) | 통과 | 표본 외 | 없음 |
| 092 | [소변이 자주 마렵고 참기 어려울 때 감염·당뇨·방광문제를 확인하는 법](https://yttop.kr/symptoms/kidney/frequency-and-urgency/) | 통과 | 표본 외 | 없음 |
| 093 | [배뇨통이 있을 때 방광염과 신우신염을 구분하는 증상](https://yttop.kr/symptoms/kidney/painful-urination/) | 통과 | 표본 외 | 없음 |
| 095 | [얼굴과 다리가 함께 붓고 거품뇨가 있을 때 신장검사가 필요한 이유](https://yttop.kr/symptoms/kidney/facial-leg-swelling-and-foamy-urine/) | 통과 | 표본 외 | 없음 |
| 096 | [신장낭종이 발견됐을 때 단순낭종과 추가검사가 필요한 소견](https://yttop.kr/health/kidney-cyst-results/) | 통과 | 표본 외 | 없음 |
| 099 | [목소리가 2~3주 이상 쉬면 갑상선·후두·폐 검사가 필요한가요?](https://yttop.kr/symptoms/neck/persistent-hoarseness/) | 통과 | 표본 외 | 없음 |
| 100 | [목이 갑자기 붓고 숨쉬기·삼키기 어려울 때 즉시 119가 필요한 이유](https://yttop.kr/symptoms/neck/sudden-neck-swelling-breathing-difficulty/) | 통과 | 표본 외 | 없음 |
| 혈액 02 | [얼음이 자꾸 먹고 싶고 손톱이 잘 부러질 때](https://yttop.kr/symptoms/blood/ice-cravings-and-brittle-nails/) | 통과 | 표본 외 | 없음 |
| 혈액 03 | [빈혈과 함께 손발이 저리고 걷기가 불편해질 때](https://yttop.kr/symptoms/blood/anemia-numbness-and-gait-changes/) | 통과 | 표본 외 | 없음 |
| 혈액 06 | [코피와 잇몸 출혈이 자주 반복될 때](https://yttop.kr/symptoms/blood/recurrent-nosebleeds-and-bleeding-gums/) | 통과 | 표본 외 | 없음 |
| 혈액 07 | [발치나 작은 상처 뒤에 피가 오래 멎지 않을 때](https://yttop.kr/symptoms/blood/prolonged-bleeding-after-dental-work/) | 통과 | 표본 외 | 없음 |
| 혈액 08 | [월경량이 지나치게 많고 코피나 멍도 함께 생길 때](https://yttop.kr/symptoms/blood/heavy-periods-with-bruising/) | 통과 | 표본 외 | 없음 |
| 혈액 09 | [크게 다치지 않았는데 관절이 붓거나 근육 안에 피가 고일 때](https://yttop.kr/symptoms/blood/joint-and-muscle-bleeding/) | 통과 | 표본 외 | 없음 |
| 혈액 10 | [감염이 자주 반복되거나 치료해도 잘 낫지 않을 때](https://yttop.kr/symptoms/blood/recurrent-infections/) | 통과 | 표본 외 | 없음 |
| 혈액 11 | [짧은 기간에 심한 피로와 발열 및 출혈이 함께 생길 때](https://yttop.kr/symptoms/blood/fatigue-fever-and-bleeding/) | 통과 | 표본 외 | 없음 |
| 혈액 12 | [원인 모를 열과 흠뻑 젖는 밤땀 및 체중감소가 이어질 때](https://yttop.kr/symptoms/blood/fever-night-sweats-weight-loss/) | 통과 | 표본 외 | 없음 |
| 혈액 13 | [목과 겨드랑이 및 사타구니의 멍울이 커지거나 오래갈 때](https://yttop.kr/symptoms/blood/persistent-enlarged-lymph-nodes/) | 통과 | 표본 외 | 없음 |
| 혈액 15 | [허리나 갈비뼈가 계속 아프고 작은 충격에도 골절이 생길 때](https://yttop.kr/symptoms/blood/persistent-bone-pain-and-fractures/) | 통과 | 표본 외 | 없음 |
| 혈액 16 | [갈증과 잦은 소변 및 변비에 심한 무기력이 동반될 때](https://yttop.kr/symptoms/blood/thirst-constipation-and-weakness/) | 통과 | 표본 외 | 없음 |
| 혈액 17 | [따뜻한 물로 샤워한 뒤 온몸이 심하게 가려울 때](https://yttop.kr/symptoms/blood/itching-after-warm-showers/) | 통과 | 표본 외 | 없음 |
| 혈액 18 | [손발이 붉고 뜨거우면서 화끈거리고 아플 때](https://yttop.kr/symptoms/blood/red-burning-hands-and-feet/) | 통과 | 표본 외 | 없음 |
| 혈액 19 | [얼굴이 붉어지고 두통과 어지럼 및 시야 흐림이 반복될 때](https://yttop.kr/symptoms/blood/flushing-headache-blurred-vision/) | 통과 | 표본 외 | 없음 |
| R01 | [손·발 관절이 붓고 아침에 주먹이 잘 쥐어지지 않을 때](https://yttop.kr/symptoms/rheumatology/morning-stiffness-swollen-hand-foot-joints/) | 통과 | 표본 외 | 없음 |
| R02 | [엄지발가락이나 무릎이 갑자기 빨갛고 뜨겁게 아플 때](https://yttop.kr/symptoms/rheumatology/sudden-hot-red-swollen-joint-gout-infection/) | 통과 | 표본 외 | 없음 |
| R03 | [관절이 쓸수록 아픈데 퇴행성인지 류마티스인지 궁금할 때](https://yttop.kr/symptoms/rheumatology/activity-related-joint-pain-osteoarthritis-rheumatoid/) | 통과 | 표본 외 | 없음 |
| R04 | [손가락이나 발가락이 통째로 붓고 손톱에도 변화가 생길 때](https://yttop.kr/symptoms/rheumatology/dactylitis-nail-changes-psoriatic-arthritis/) | 통과 | 표본 외 | 없음 |
| R05 | [허리가 새벽에 아프고 움직이면 오히려 편해질 때](https://yttop.kr/symptoms/rheumatology/night-back-pain-inflammatory-axial-spondyloarthritis/) | 통과 | 표본 외 | 없음 |
| R06 | [발뒤꿈치와 아킬레스건 주변 통증이 반복될 때](https://yttop.kr/symptoms/rheumatology/recurrent-heel-achilles-pain-enthesitis/) | 통과 | 표본 외 | 없음 |
| R07 | [장염이나 배뇨통이 지나간 뒤 무릎·발목이 부을 때](https://yttop.kr/symptoms/rheumatology/reactive-arthritis-after-diarrhea-urinary-infection/) | 통과 | 표본 외 | 없음 |
| R08 | [추우면 손가락이 하얗거나 파래지고 저릴 때](https://yttop.kr/symptoms/rheumatology/raynaud-finger-color-change/) | 통과 | 표본 외 | 없음 |
| R09 | [눈과 입이 계속 말라 물 없이는 음식을 먹기 힘들 때](https://yttop.kr/symptoms/rheumatology/persistent-dry-eyes-and-mouth/) | 통과 | 표본 외 | 없음 |
| R10 | [눈이 빨갛고 아프며 빛이 눈부시거나 시야가 흐려질 때](https://yttop.kr/symptoms/rheumatology/painful-red-eye-photophobia-blurred-vision/) | 통과 | 표본 외 | 없음 |
| R11 | [햇빛을 쬔 뒤 얼굴이나 몸에 발진이 생기고 관절도 아플 때](https://yttop.kr/symptoms/rheumatology/photosensitive-rash-with-joint-pain/) | 통과 | 표본 외 | 없음 |
| R12 | [입안이 자꾸 헐고 생식기에도 궤양이 반복될 때](https://yttop.kr/symptoms/rheumatology/recurrent-oral-and-genital-ulcers/) | 통과 | 표본 외 | 없음 |
| R13 | [다리에 붉은 점이나 자주색 반점이 생기고 잘 없어지지 않을 때](https://yttop.kr/symptoms/rheumatology/persistent-leg-purpura-and-red-spots/) | 통과 | 표본 외 | 없음 |
| R14 | [손가락이 붓더니 피부가 단단해지고 잘 펴지지 않을 때](https://yttop.kr/symptoms/rheumatology/puffy-fingers-skin-thickening-stiffness/) | 통과 | 표본 외 | 없음 |
| R15 | [손발이 저린 데다 발목이나 손목에 힘이 빠질 때](https://yttop.kr/symptoms/rheumatology/numbness-with-foot-or-wrist-weakness/) | 통과 | 표본 외 | 없음 |
| R16 | [허벅지와 어깨에 힘이 없어 계단 오르기와 머리 감기가 힘들 때](https://yttop.kr/symptoms/rheumatology/proximal-muscle-weakness-stairs-hair-washing/) | 통과 | 표본 외 | 없음 |
| R17 | [50세 이후 양쪽 어깨와 엉덩이가 갑자기 뻣뻣하고 아플 때](https://yttop.kr/symptoms/rheumatology/shoulder-hip-stiffness-after-50/) | 통과 | 표본 외 | 없음 |
| R18 | [새로 생긴 두통에 씹을 때 턱이 아프고 눈도 이상할 때](https://yttop.kr/symptoms/rheumatology/new-headache-jaw-pain-visual-symptoms/) | 통과 | 표본 외 | 없음 |
| R19 | [온몸이 오래 아프고 잠을 자도 개운하지 않을 때](https://yttop.kr/symptoms/rheumatology/widespread-pain-unrefreshing-sleep/) | 통과 | 표본 외 | 없음 |
| R20 | [원인 모를 열이 반복되고 발진·관절통이 동반될 때](https://yttop.kr/symptoms/rheumatology/recurrent-fever-rash-joint-pain/) | 통과 | 표본 외 | 없음 |
| R21 | [마른기침과 숨참이 계속되는데 관절·피부 증상도 있을 때](https://yttop.kr/symptoms/rheumatology/dry-cough-breathlessness-joint-skin/) | 통과 | 표본 외 | 없음 |
| R23 | [거품뇨·혈뇨·부종에 관절통이나 피부 발진이 동반될 때](https://yttop.kr/symptoms/rheumatology/foamy-bloody-urine-edema-joint-rash/) | 통과 | 표본 외 | 없음 |
| R24 | [음식이 걸리거나 삼키기 힘든데 피부가 단단해지거나 근력도 떨어질 때](https://yttop.kr/symptoms/rheumatology/dysphagia-skin-tightening-muscle-weakness/) | 통과 | 표본 외 | 없음 |
| R25 | [복통·설사·혈변이 반복되면서 관절도 아플 때](https://yttop.kr/symptoms/rheumatology/bowel-symptoms-joint-pain/) | 통과 | 표본 외 | 없음 |
| R26 | [혈전이 반복되거나 반복 유산을 경험했을 때](https://yttop.kr/symptoms/rheumatology/recurrent-thrombosis-pregnancy-loss/) | 통과 | 표본 외 | 없음 |
| 혈액검사 01 (L01) | [백혈구 수치가 높으면 백혈병인가요?](https://yttop.kr/health/lab-results/high-white-blood-cell-count-leukemia/) | 통과 | 표본 외 | 없음 |
| 혈액검사 02 (L02) | [백혈구나 호중구 수치가 낮으면 무엇을 확인하나요?](https://yttop.kr/health/lab-results/low-white-blood-cell-count-neutropenia/) | 통과 | 표본 외 | 없음 |
| 혈액검사 03 (L03) | [멍도 출혈도 없는데 혈소판이 낮게 나왔어요](https://yttop.kr/health/lab-results/low-platelet-count-without-bleeding/) | 통과 | 표본 외 | 없음 |
| 혈액검사 04 (L04) | [혈소판 수치가 높으면 혈전이 생기나요?](https://yttop.kr/health/lab-results/high-platelet-count-thrombosis-risk/) | 통과 | 표본 외 | 없음 |
| 혈액검사 05 (L05) | [헤모글로빈·헤마토크릿이 높으면 피가 너무 진한 건가요?](https://yttop.kr/health/lab-results/high-hemoglobin-hematocrit-erythrocytosis/) | 통과 | 표본 외 | 없음 |
| 혈액검사 06 (L06) | [적혈구·백혈구·혈소판이 함께 낮으면 어떤 의미인가요?](https://yttop.kr/health/lab-results/low-red-white-cells-platelets-pancytopenia/) | 통과 | 표본 외 | 없음 |
| 혈액검사 07 (L07) | [M단백이 발견되면 다발골수종인가요?](https://yttop.kr/health/lab-results/monoclonal-protein-mgus-myeloma-results/) | 통과 | 표본 외 | 없음 |
| 류마검사 01 (L08) | [항핵항체 ANA 양성이면 루푸스인가요?](https://yttop.kr/health/lab-results/positive-ana-test-interpretation/) | 통과 | 표본 외 | 없음 |
| 류마검사 02 (L09) | [류마티스인자나 항CCP항체가 양성이면 류마티스관절염인가요?](https://yttop.kr/health/lab-results/rf-anti-ccp-positive-interpretation/) | 통과 | 표본 외 | 없음 |
| 류마검사 03 (L10) | [ESR·CRP 염증 수치가 높으면 류마티스병인가요?](https://yttop.kr/health/lab-results/esr-crp-high-inflammation-interpretation/) | 통과 | 표본 외 | 없음 |
