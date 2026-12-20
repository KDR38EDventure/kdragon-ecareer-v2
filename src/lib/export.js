function escapeCsvCell(value) {
  let str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Download an Excel-friendly UTF-8 BOM CSV file (prevents Korean mojibake in Excel).
 */
export function downloadCsv(filename, headers, rows) {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(','))
  ];
  const bom = '\uFEFF';
  const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const SELF_LABELS = { 3: '도달', 2: '진행 중', 1: '지원 필요' };

export function exportReflectionsCsv(reflections, label = '전체') {
  const headers = [
    '작성일시',
    '학번',
    '학년',
    '반',
    '번호',
    '이름',
    '차시',
    'SEL 마음날씨',
    '자기주도 실천',
    '자기평가',
    '배운 점',
    '느낀 점',
    '적용 계획'
  ];
  const rows = reflections.map((r) => [
    String(r.createdAt || '').slice(0, 16).replace('T', ' '),
    r.studentId,
    r.grade,
    r.classNum,
    r.number,
    r.studentName,
    r.lessonCode,
    r.weather,
    (r.checks || []).join(' / '),
    SELF_LABELS[r.selfLevel] || String(r.selfLevel || ''),
    r.learned,
    r.felt,
    r.applyPlan
  ]);
  const today = new Date().toISOString().slice(0, 10);
  downloadCsv(`KDRAGON_성찰기록_${label}_${today}.csv`, headers, rows);
}

export function exportCounselingsCsv(counselings) {
  const headers = [
    '접수일시',
    '신청유형',
    '진행상태',
    '학번',
    '학년',
    '반',
    '학생명',
    '학부모명',
    '상담분야',
    '긴급도',
    '진로분명도',
    '마음부담감',
    '희망날짜',
    '희망시간',
    '상담내용',
    '교사메모'
  ];
  const rows = counselings.map((c) => [
    String(c.createdAt || '').slice(0, 16).replace('T', ' '),
    c.applicantType,
    c.status,
    c.studentId,
    c.grade,
    c.classNum,
    c.studentName,
    c.parentName,
    c.category,
    c.urgency,
    c.careerClarity,
    c.stressLevel,
    c.preferredDate,
    c.preferredSlot,
    c.summary,
    c.teacherMemo
  ]);
  const today = new Date().toISOString().slice(0, 10);
  downloadCsv(`KDRAGON_상담신청_${today}.csv`, headers, rows);
}

/**
 * Build a clean NEIS (학교생활기록부 진로활동 특기사항) reference summary grouped by student.
 */
export function buildNeisSummaryText(reflections, workbenches = [], surveys = []) {
  if (!reflections.length) {
    return '선택한 조건에 해당하는 학생 성찰 기록이 없습니다.';
  }

  const byStudent = new Map();
  reflections.forEach((r) => {
    const key = `${r.studentId || '00000'}_${r.studentName || '미상'}`;
    if (!byStudent.has(key)) {
      byStudent.set(key, {
        studentId: r.studentId,
        grade: r.grade,
        classNum: r.classNum,
        number: r.number,
        studentName: r.studentName,
        ownerId: r.ownerId,
        items: []
      });
    }
    byStudent.get(key).items.push(r);
  });

  const blocks = [];
  blocks.push('■ KDRAGON E-Career Lab — 학교생활기록부(NEIS) 진로활동 참고용 학생별 요약\n');

  const sorted = [...byStudent.values()].sort((a, b) =>
    String(a.studentId).localeCompare(String(b.studentId))
  );

  for (const st of sorted) {
    const lessonCodes = [...new Set(st.items.map((x) => x.lessonCode))].join(', ');
    const pivotCount = st.items.filter((x) => (x.checks || []).includes('실수에서 피보팅 찾음')).length;
    const myWb = workbenches.filter((w) => w.ownerId === st.ownerId);
    const mySv = surveys.find((s) => s.ownerId === st.ownerId);

    const learnedHighlights = st.items
      .slice(0, 3)
      .map((x) => `${x.lessonCode}: ${x.learned.slice(0, 90)}`)
      .join(' / ');

    const lines = [
      `[${st.grade}학년 ${st.classNum}반 ${st.number}번 ${st.studentName} (${st.studentId})]`,
      `◦ 참여 성찰: 총 ${st.items.length}회 (${lessonCodes})`,
      `◦ 핵심 배움 기록: ${learnedHighlights}`,
      myWb.length
        ? `◦ 소셜 린 캔버스 프로젝트: ${myWb.map((w) => `${w.title}(${w.teamName})`).join(', ')}`
        : '',
      mySv?.areaAverages
        ? `◦ 4대 역량 자가진단 평균: ` +
          Object.entries(mySv.areaAverages)
            .map(([k, v]) => `${k} ${v}점`)
            .join(' · ')
        : '',
      `◦ 생기부 초안 문구 예시: 이커리어(E-Career) 6단계 진로·기업가정신 프로젝트(${lessonCodes})에 성실히 참여하여 스스로 탐구 주제를 설정하고 관찰 근거를 바탕으로 해결안을 모색함.${
        pivotCount > 0
          ? ' 특히 시행착오를 피보팅의 기회로 삼는 건설적 오류 태도와 회복탄력성이 돋보임.'
          : ''
      }${
        myWb.length ? ` '${myWb[0].title}' 프로젝트의 소셜 린 캔버스를 설계하며 사회적 가치 창출 역량을 기름.` : ''
      }`
    ].filter(Boolean);

    blocks.push(lines.join('\n'));
  }

  return blocks.join('\n\n');
}
