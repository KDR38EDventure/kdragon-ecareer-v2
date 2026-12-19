import raw from './v1-extracted.json';

export const DEFAULT_LINKS = raw.DEFAULT_LINKS;
export const PERSPECTIVES = raw.PERSPECTIVES;
export const STAGES = raw.STAGES;
export const LESSONS = raw.LESSONS;
export const LEAN_PRESETS = raw.LEAN_PRESETS;
export const LANG_VIEWS = raw.LANG;
export const BIO_KITS = raw.BIO;
export const POV_SAMPLES = raw.POV_SAMPLES;
export const LEAN_TITLES = raw.LEAN_TITLES;
export const WEATHERS = raw.WEATHERS;
export const CHECKS = raw.CHECKS;
export const CNS_CATS = raw.CNS_CATS;
export const CNS_URG = raw.CNS_URG;
export const DIAG = raw.DIAG;
export const STAMPS = raw.STAMPS;
export const ROADMAP = raw.DEFAULT_ROADMAP;
export const COMMUNITY_MEMBERS = raw.DEFAULT_MEMBERS;
export const COMMUNITY_OUTPUTS = raw.COMM_OUTPUTS;
export const MATERIALS = raw.DEFAULT_MATERIALS || raw.DEFAULT_RESOURCES || [];
export const STUDENT_WORKS = raw.DEFAULT_WORKS || [];
export const CLASS_LINKS = raw.DEFAULT_CLASS_LINKS || {};
export const CLASS_BOARDS = raw.DEFAULT_CLASS_BOARDS || {};
export const MOTTO = raw.MOTTO;
export const FLOW = raw.FLOW;
export const SV_ITEMS = raw.SV_ITEMS;
export const AREAS = raw.AREAS;
export const CR_DEF = raw.CR_DEF;
export const CR_SIZE = raw.CR_SIZE;
export const RUBRIC = raw.RUBRIC;

// Clean showcase stories (no raw "[입력 필요]" placeholders; paired with bespoke bright-retro illustrations)
export const FEATURED_SHOWCASES = [
  {
    id: 'feat-dotree',
    stageTag: 'Stage 5 구현 × 배리어프리 AI',
    title: '손끝 리더기 (도트리 · AI 점자 튜터)',
    badge: '도트리팀 유○○·이○○ · 학생 데모데이 대표작',
    period: '2026 상반기',
    image: '/showcase/braille-tutor.jpg',
    desc: '시각장애 학습자가 스스로 점자를 익힐 수 있도록 촉각 점자 모듈과 AI 음성 피드백을 결합한 배리어프리 교육 시제품입니다.',
    url: 'https://www.canva.com/design/DAHMWtyGTtg/view'
  },
  {
    id: 'feat-whale-drain',
    stageTag: 'Stage 4·5 친환경 × 지역 안전',
    title: 'No침수 고래 빗물받이 & SafeON 침수 알림',
    badge: 'SafeON팀 한○○·이송 · 도시 침수 예방 프로젝트',
    period: '2026 상반기',
    image: '/showcase/smart-drain.jpg',
    desc: '집중호우 시 쓰레기로 막히는 빗물받이 문제를 고래 수염 구조에서 착안한 친환경 거름망과 침수 감지 알림 앱으로 해결했습니다.',
    url: 'https://www.canva.com/design/DAHMglUPW9w/view'
  },
  {
    id: 'feat-global-camp',
    stageTag: 'Stage 6 공유 × 지역 글로벌 창업캠프',
    title: '화성 다가치 글로벌 창업 공유학교 & 데모데이',
    badge: '2026.06~09 · 장안여중 미래교육포럼 · 신텍스 & 라비돌리조트 28명 참가',
    period: '2026.06 · 2026.09',
    image: '/showcase/global-camp.jpg',
    desc: '1학년 「조잘조잘 스타트업 이야기 데모데이」부터 화성 다가치 글로벌 창업캠프, 아산 유스프러너 데모데이까지 교실 배움을 지역사회 무대로 확장했습니다.',
    url: DEFAULT_LINKS.cases?.['case-5'] || DEFAULT_LINKS.cases?.['case-6'] || ''
  }
];

export const SHOWCASE_TIMELINE = [
  {
    period: '2026.03 – 05',
    title: '1학기 이커리어 1~4단계 교실 탐색 & 팀 빌딩',
    detail: '자기성찰(손안의 새) → 화성 지역 타인공감 → Why Tree 문제정의 → 9-블록 소셜 린 캔버스 설계'
  },
  {
    period: '2026.06',
    title: '1학년 「조잘조잘 스타트업 이야기 데모데이」',
    detail: '장안여중 미래교육포럼 연계 · 전 학급 1분 엘리베이터 피칭 & 시제품 전시',
    url: DEFAULT_LINKS.cases?.['case-5'] || ''
  },
  {
    period: '2026.08 – 09',
    title: '화성 다가치 글로벌 창업 공유학교 캠프',
    detail: '신텍스 & 라비돌리조트 28명 참가 · 지역 문제 해결 소셜벤처 시제품 고도화'
  },
  {
    period: '2026.10 – 12',
    title: '아산 유스프러너 & 화성특례시 청소년 소셜벤처 데모데이',
    detail: '코엑스·킨텍스 데모데이 피칭 및 11개 학생 팀 최종 발표 아카이브 공개',
    url: DEFAULT_LINKS.cases?.['case-6'] || ''
  }
];

// Clean lecture & team-building library merged from v1
export const LIBRARY_ITEMS = [...(raw.LIB_DEFAULT || []), ...(raw.LIB_SEED || [])];

// Gift box one-click copy generators
export function buildScheduleGiftText() {
  const header = '■ KDRAGON E-Career Lab — 연간 32차시 진로·기업가정신 진도표\n\n';
  return (
    header +
    LESSONS.map(
      (l) => `[${l.code}] (${l.stage} ${l.stageName} / SEL: ${l.sel}) ${l.title}\n  - 학습목표: ${l.goal}`
    ).join('\n')
  );
}

export function buildMindfulGiftText() {
  return (
    '■ 이커리어 6단계별 1분 마음챙김 교사 대본 (6종)\n\n' +
    STAGES.map(
      (st) =>
        `[${st.code} · ${st.name}] (SEL: ${st.selCompetency})\n- 안내 대본: "눈을 감고 4초 들숨·4초 머금기·4초 날숨을 함께 해봅시다. 오늘 우리는 ${st.selActivity} 활동을 통해 나를 존중하며 도전합니다."`
    ).join('\n\n')
  );
}

export function buildGemsGiftText() {
  return (
    '■ 이커리어 6단계 Gemini Gems 교실용 시스템 프롬프트 세트\n' +
    '핵심 원칙: Human-in-the-loop (AI는 정답을 대신 써주지 않고 질문으로 사고를 확장합니다)\n\n' +
    STAGES.map(
      (st) =>
        `[${st.code} · ${st.gemName}]\n- 시스템 프롬프트: ${st.gemSystemInstruction}\n- 학생 시작 질문: ${st.gemStudentPrompt}`
    ).join('\n\n')
  );
}

export const LESSON_STAGE_COLORS = {
  'Stage 1': 'crimson',
  'Stage 2': 'gold',
  'Stage 3': 'blue',
  'Stage 4': 'green',
  'Stage 5': 'crimson',
  'Stage 6': 'gold'
};

export function getLessonSlideUrl(lesson) {
  return (
    DEFAULT_LINKS.lessons?.[lesson.id]?.slide ||
    (lesson.sem === 'sem1' ? DEFAULT_LINKS.sem1Canva : DEFAULT_LINKS.sem2Canva)
  );
}

export function getLessonPadletUrl(lesson, classKey) {
  if (classKey && CLASS_LINKS[classKey]?.padlet) {
    return CLASS_LINKS[classKey].padlet;
  }
  return (
    DEFAULT_LINKS.lessons?.[lesson.id]?.padlet ||
    (lesson.sem === 'sem1' ? DEFAULT_LINKS.sem1Padlet : DEFAULT_LINKS.sem2Padlet)
  );
}
