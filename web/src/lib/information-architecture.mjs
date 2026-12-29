// Shared navigation, visible hub lists and JSON-LD use the same editorial grouping.
import categories from '../../../content/encyclopedia-categories.json' with { type: 'json' };
import pages from '../../../content/pages.json' with { type: 'json' };
import arrhythmia from '../../../content/arrhythmia.json' with { type: 'json' };
import cardiomyopathy from '../../../content/cardiomyopathy.json' with { type: 'json' };

export const cardioCollections = [
  { id: 'cardio-arrhythmia', title: '부정맥', cards: arrhythmia.cards },
  { id: 'cardio-cardiomyopathy', title: '심근병증', cards: cardiomyopathy.cards },
];
export const cardioParent = (id) =>
  cardioCollections.find((collection) => collection.cards.some((card) => card.id === id))?.id;
export const arrhythmiaCard = (id) => arrhythmia.cards.find((card) => card.id === id);
export function arrhythmiaSearchTerms(id) {
  const card = arrhythmiaCard(id);
  return card && [card.number, `${card.number}편`, ...card.term.split(' · ')];
}
export const cardiovascularIds = pages
  .filter(
    (page) =>
      page.path.startsWith('/diseases/cardio/') &&
      page.template === 'article-detail' &&
      page.id !== 'cardio-arrhythmia-tests',
  )
  .map((page) => page.id);
export const discoverable = (page) => !['cases', 'not-found'].includes(page.id);
const pagesUnder = (path) =>
  pages.filter((page) => page.path.startsWith(path)).map((page) => page.id);
const labResults = { title: '검사 결과 이해', ids: pagesUnder('/health/lab-results/') };
const symptomMembers = {
  cardiovascular: [
    ...pages.filter((page) => page.path.startsWith('/symptoms/cardio/')).map((page) => page.id),
    'palpitations-followup',
  ],
  'upper-gi-abdominal-pain': [
    'abdominal-pain',
    'symptom-gi-epigastric-pain',
    'symptom-gi-right-upper-abdominal-pain',
    'symptom-gi-right-lower-abdominal-pain',
    'symptom-gi-left-lower-abdominal-pain',
    'symptom-gi-periumbilical-abdominal-pain',
    'symptom-gi-flank-pain',
    'symptom-gi-sudden-severe-abdominal-pain',
    'symptom-gi-abdominal-bloating-distension',
    'symptom-gi-rigid-tender-abdomen',
    'symptom-gi-nausea-vomiting',
    'symptom-gi-persistent-vomiting',
    'symptom-gi-vomiting-blood',
    'symptom-gi-early-satiety',
    'symptom-gi-unintentional-weight-loss',
    'symptom-gi-dysphagia',
    'symptom-gi-reflux-and-cardiac-symptoms',
  ],
  'bowel-symptoms': [
    'symptom-gi-persistent-diarrhea',
    'symptom-gi-rectal-bleeding',
    'symptom-gi-black-stool',
    'symptom-gi-constipation-warning-signs',
    'symptom-gi-possible-bowel-obstruction',
    'symptom-gi-change-in-bowel-habits',
  ],
  'hepatobiliary-pancreas': [
    'symptom-gi-right-upper-abdominal-pain',
    'symptom-gi-jaundice',
    'liver-disease',
  ],
  'diabetes-thyroid-lipid': [
    ...pagesUnder('/symptoms/endocrine/'),
    'symptom-gi-unintentional-weight-loss',
    'symptom-cardio-rapid-weight-gain-edema',
    'symptom-cardio-fatigue-exercise-intolerance',
    'liver-disease',
    'cardio-dyslipidemia',
    'symptom-blood-pallor-dizziness-breathlessness',
    'symptom-blood-easy-bruising-and-bleeding',
  ],
  'kidney-urinary': [
    'symptom-gi-flank-pain',
    ...pagesUnder('/symptoms/kidney/'),
    'pyelonephritis',
    'health-kidney-cyst-results',
  ],
  neck: ['thyroid-ultrasound', 'neck-lump', ...pagesUnder('/symptoms/neck/')],
  blood: [
    ...pagesUnder('/symptoms/blood/'),
    'symptom-gi-jaundice',
    'symptom-gi-early-satiety',
    'cardio-deep-vein-thrombosis',
    'symptom-respiratory-pleuritic-chest-pain',
  ],
  rheumatology: [...pagesUnder('/symptoms/rheumatology/'), 'cardio-pericarditis'],
  'respiratory-infection': [
    'symptom-respiratory-adult-fever',
    'symptom-respiratory-fever-chills-sepsis',
    'symptom-respiratory-acute-cough',
    'chronic-cough',
    'symptom-respiratory-colored-sputum-antibiotics',
    'symptom-respiratory-blood-streaked-sputum',
    'symptom-respiratory-hemoptysis-emergency',
    'symptom-respiratory-pleuritic-chest-pain',
    'symptom-respiratory-wheezing-asthma-copd',
    'symptom-respiratory-low-oxygen-saturation',
    'symptom-respiratory-sore-throat-fever',
    'influenza',
    'covid-19',
    'symptom-respiratory-cough-sputum-dyspnea',
    'symptom-respiratory-persistent-cough-tuberculosis',
    'neck-lump',
  ],
  'cancer-treatment': [
    'cancer-treatment-symptoms',
    'fever-during-cancer-treatment',
    ...pages.filter((page) => page.path.startsWith('/symptoms/cancer/')).map((page) => page.id),
  ],
};
const diseaseMembers = {
  digestive: ['gallstones', 'liver-disease', 'colon-polyp-followup'],
  'respiratory-infection': ['influenza', 'covid-19'],
  cardiovascular: cardiovascularIds,
  'cancer-family-history': ['cancer-family-history', 'disease-cancer-prevention-lifestyle'],
  'endocrine-metabolic-thyroid': ['obesity-medication', 'thyroid-cancer-surveillance'],
};
const directoryGroups = (list, members) =>
  list.map((c) => ({
    id: c.id,
    title: c.label,
    aliases: c.aliases,
    ids: members[c.id] ?? [],
  }));
export const navigation = [
  ['symptoms', '증상백과'],
  ['diseases', '질환백과'],
  ['conditions', '진료분야'],
  ['services', '검사·시술'],
  ['cancer-support', '암환자 지지치료'],
  ['checkups', '검진·서류'],
  ['about', '병원안내'],
  ['notices', '공지사항'],
];
export const patientEntrances = [
  {
    id: 'symptoms',
    title: '지금 증상이 있어요',
    description: '가슴통증·두근거림·복통·기침 등 불편한 증상에서 시작하세요.',
  },
  {
    id: 'preparation',
    title: '검사를 예약했어요',
    description: '예약한 검사에 맞춰 음식·복용약·방문 준비를 확인하세요.',
  },
  {
    id: 'cancer-support',
    title: '암 치료 중 불편해요',
    description: '치료 중 증상과 기존 치료병원에 연락해야 할 상황을 확인하세요.',
  },
  {
    id: 'checkups',
    title: '검진·진단서가 필요해요',
    description: '건강 확인과 제출 서류 중 방문 목적에 맞는 안내를 찾으세요.',
  },
];
// These are patient tasks, not a claim about measured popularity or search volume.
export const homeGuideGroups = [
  {
    id: 'checkup',
    title: '검진·서류 준비',
    links: [
      { id: 'national-checkup', label: '국가건강검진 대상·예약·준비물' },
      { id: 'employment-checkup', label: '채용검진 준비물·결과지 발급' },
      { id: 'checkup-preparation', label: '건강검진 전 금식·복용약 확인' },
    ],
  },
  {
    id: 'endoscopy',
    title: '내시경 전후 준비',
    links: [
      { id: 'gastroscopy', label: '위내시경 금식·귀가 준비' },
      { id: 'colonoscopy', label: '대장내시경 음식·장정결제 준비' },
      { id: 'orafang-preparation', label: '오라팡 복용 안내' },
      { id: 'plenvu-preparation', label: '플렌뷰 복용 안내' },
      { id: 'after-endoscopy', label: '조직검사·용종절제 후 식사와 생활' },
    ],
  },
  {
    id: 'heart-visit',
    title: '심장검사·방문 안내',
    links: [
      { id: 'echocardiography', label: '심장초음파 예약·준비물' },
      { id: 'holter', label: '홀터검사 예약·착용 중 생활' },
      { id: 'heart-test-differences', label: '심전도·홀터·심장초음파 차이' },
      { id: 'visit', label: '진료시간·오시는 길·주차' },
    ],
  },
];
/** @type {Record<string, {title: string, ids: string[]}[]>} */
export const hubGroups = {
  ...Object.fromEntries(
    cardioCollections.map(({ id, title, cards }) => [
      id,
      [{ title, ids: cards.map((card) => card.id) }],
    ]),
  ),
  symptoms: directoryGroups(categories.symptomCategories, symptomMembers),
  diseases: directoryGroups(categories.diseaseCategories, diseaseMembers),
  conditions: [
    { title: '심장질환', ids: ['heart-disease'] },
    { title: '소화기질환', ids: ['digestive-disease'] },
    { title: '호흡기·감염질환', ids: ['respiratory-infections'] },
    { title: '성인 예방접종', ids: ['vaccinations'] },
    { title: '고혈압·당뇨·고지혈증 치료, 금연치료, 체중관리', ids: ['chronic-disease'] },
    { title: '갑상선·경동맥·경부 멍울', ids: ['neck-disease'] },
    { title: '신장질환', ids: ['kidney-disease'] },
    { title: '암 의심 소견 및 암 치료 중 지지치료', ids: ['cancer-support'] },
  ],
  'digestive-disease': [
    { title: '식도·위질환', ids: ['esophagus-stomach'] },
    { title: '소장·대장·충수질환', ids: ['bowel-appendix'] },
    { title: '담낭·담도질환', ids: ['biliary-disease'] },
    { title: '췌장질환', ids: ['pancreatic-disease'] },
    { title: '간질환', ids: ['liver-disease'] },
  ],
  'neck-disease': [
    { title: '갑상선질환', ids: ['thyroid-disease'] },
    { title: '경동맥질환', ids: ['carotid-disease'] },
    { title: '목에 멍울이 만져질 때', ids: ['neck-lump'] },
  ],
  'kidney-disease': [
    { title: '신부전 예방과 신장기능 모니터링', ids: ['kidney-function'] },
    { title: '신우신염의 진단과 치료', ids: ['pyelonephritis'] },
    { title: '수신증의 진단과 대학병원 연계 추적관리', ids: ['hydronephrosis'] },
  ],
  services: [
    { title: '심장검사', ids: ['heart-index', 'heart-test-differences'] },
    { title: '초음파검사', ids: ['ultrasound-index'] },
    { title: '위·대장내시경', ids: ['endoscopy', 'gastroscopy', 'colonoscopy'] },
    { title: '검사 준비와 결과 확인', ids: ['preparation', 'examinations'] },
    labResults,
  ],
  preparation: [
    {
      title: '검사 전 준비',
      ids: [
        'checkup-preparation',
        'colonoscopy-preparation',
        'orafang-preparation',
        'plenvu-preparation',
      ],
    },
    {
      title: '예약한 검사별 확인',
      ids: [
        'gastroscopy',
        'echocardiography',
        'holter',
        'abdominal-ultrasound',
        'bowel-ultrasound',
        'thyroid-ultrasound',
        'ambulatory-blood-pressure',
      ],
    },
    {
      title: '검사 후 관리',
      ids: ['after-endoscopy', 'colon-polyp-followup', 'palpitations-followup'],
    },
  ],
  health: [
    labResults,
    { title: '증상·질환 이해하기', ids: ['symptoms', 'diseases'] },
    { title: '검사 선택·준비·검사 후 관리', ids: ['services', 'preparation'] },
    { title: '암 치료 중 증상과 검진', ids: ['cancer-support', 'checkups'] },
  ],
  checkups: [
    {
      title: '건강을 확인하려는 분',
      ids: ['national-checkup', 'cancer-screening', 'cancer-family-history', 'checkup-preparation'],
    },
    {
      title: '제출 서류가 필요한 분',
      ids: [
        'employment-checkup',
        'civil-service',
        'visa-checkup',
        'tuberculosis-screening',
        'drug-screening',
        'fees',
      ],
    },
  ],
  about: [
    { title: '병원과 의료진', ids: ['doctors', 'doctor-park-jongseol', 'doctor-park-rayoung'] },
    { title: '방문·이용 안내', ids: ['visit', 'fees', 'notices', 'health'] },
  ],
  'cancer-support': [
    {
      title: '치료 중 증상 확인',
      ids: ['cancer-treatment-symptoms', 'fever-during-cancer-treatment'],
    },
  ],
};
export function hubIds(id) {
  return [...new Set((hubGroups[id] ?? []).flatMap((group) => group.ids))];
}
export function directoryTerms(id) {
  return ['symptoms', 'diseases'].flatMap((hub) =>
    hubGroups[hub]
      .filter((g) => g.ids.includes(id))
      .flatMap((g) => [g.title, ...(g.aliases ?? [])]),
  );
}
export function guideRole(id) {
  if (cardiovascularIds.includes(id)) return '질환 설명';
  if (
    [
      'liver-disease',
      'colon-polyp-followup',
      'obesity-medication',
      'cancer-family-history',
    ].includes(id)
  )
    return '관련 해설';
  if (hubIds('diseases').includes(id)) return '질환 안내';
  if (hubIds('symptoms').includes(id)) return '증상 안내';
  return undefined;
}
export function sectionId(page) {
  if (navigation.some(([id]) => id === page.id)) return page.id;
  if (['cancer-treatment-symptoms', 'fever-during-cancer-treatment'].includes(page.id))
    return 'cancer-support';
  if (page.path.startsWith('/notices/')) return 'notices';
  if (page.path.startsWith('/diseases/')) return 'diseases';
  if (['liver-disease', 'influenza', 'covid-19', 'neck-lump'].includes(page.id))
    return 'conditions';
  if (page.path.startsWith('/services/') || page.path.startsWith('/health/lab-results/'))
    return 'services';
  if (page.path.startsWith('/conditions/')) return 'conditions';
  if (hubIds('symptoms').includes(page.id)) return 'symptoms';
  if (
    ['health', 'preparation', 'heart-test-differences'].includes(page.id) ||
    (hubIds('preparation').includes(page.id) && page.path.startsWith('/health/'))
  )
    return 'services';
  if (page.path.includes('/checkups/') || page.id === 'fees') return 'checkups';
  if (page.path.startsWith('/conditions/') || page.id === 'vaccinations') return 'conditions';
  if (page.path.startsWith('/services/')) return 'services';
  if (page.path.startsWith('/health/')) return 'diseases';
  return 'about';
}

export function siteMapGroups(pages) {
  const utilityIds = ['home', 'search', 'sitemap', 'privacy', 'copyright-policy'];
  return [...navigation, ['utilities', '사이트 이용']].map(([id, title]) => ({
    title,
    pages: pages.filter(
      (page) =>
        discoverable(page) &&
        (id === 'utilities'
          ? utilityIds.includes(page.id)
          : !utilityIds.includes(page.id) && sectionId(page) === id),
    ),
  }));
}
