import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  Copy,
  ExternalLink,
  HeartHandshake,
  PenLine,
  Pin,
  Printer,
  Send,
  Sparkles,
  Trash2
} from 'lucide-react';
import {
  AREAS,
  CHECKS,
  CNS_CATS,
  CNS_URG,
  getLessonPadletUrl,
  getLessonSlideUrl,
  LESSONS,
  STAMPS,
  SV_ITEMS,
  WEATHERS
} from '../data/content';
import { copyToClipboard, formatIsoDate, formatKoreanDate, parseStudentId } from '../lib/korean';
import { useApp } from '../context/AppContext';
import WorkbenchStudio from './WorkbenchStudio';

const TIME_SLOTS = ['점심시간 (12:40~13:20)', '방과후 1차 (15:30~16:10)', '방과후 2차 (16:20~17:00)', '온라인 화상 상담'];

export default function StudentView() {
  const {
    user,
    showToast,
    classroomConfig,
    activePinnedLessonId,
    myReflections,
    myCounselings,
    myWorkbenches,
    mySurveys,
    saveReflection,
    deleteReflection,
    saveCounseling,
    saveSurvey
  } = useApp();

  const [tab, setTab] = useState('today');
  const [todayLessonId, setTodayLessonId] = useState(activePinnedLessonId || LESSONS[0].id);

  // Reflection form + 3-Step Wizard state
  const [reflMode, setReflMode] = useState('wizard'); // 'wizard' (default!) | 'full'
  const [wizStep, setWizStep] = useState(1); // 1 | 2 | 3
  const [wizDone, setWizDone] = useState(false);

  const [studentIdRaw, setStudentIdRaw] = useState('');
  const [studentName, setStudentName] = useState('');
  const [lessonId, setLessonId] = useState(activePinnedLessonId || LESSONS[0].id);
  const [weather, setWeather] = useState(WEATHERS[0]);
  const [checks, setChecks] = useState([]);
  const [selfLevel, setSelfLevel] = useState(3);
  const [learned, setLearned] = useState('');
  const [felt, setFelt] = useState('');
  const [applyPlan, setApplyPlan] = useState('');
  const [coachPrompt, setCoachPrompt] = useState('');
  const [submittingRefl, setSubmittingRefl] = useState(false);

  // Sync automatically whenever teacher pins a lesson!
  useEffect(() => {
    if (activePinnedLessonId) {
      setTodayLessonId(activePinnedLessonId);
      setLessonId(activePinnedLessonId);
    }
  }, [activePinnedLessonId]);

  // Competency Survey state (12 items, 1-5)
  const [surveyScores, setSurveyScores] = useState(() => Array(SV_ITEMS.length).fill(3));
  const [savingSurvey, setSavingSurvey] = useState(false);

  // Student Counseling state
  const [cnsCategory, setCnsCategory] = useState(CNS_CATS[0]);
  const [cnsUrgency, setCnsUrgency] = useState(CNS_URG[0][0]);
  const [careerClarity, setCareerClarity] = useState(3);
  const [stressLevel, setStressLevel] = useState(3);
  const [preferredDate, setPreferredDate] = useState(() => formatIsoDate(2));
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [cnsSummary, setCnsSummary] = useState('');
  const [savingCns, setSavingCns] = useState(false);

  const parsedId = useMemo(() => parseStudentId(studentIdRaw), [studentIdRaw]);
  const todayLesson = useMemo(
    () => LESSONS.find((l) => l.id === todayLessonId) || LESSONS[0],
    [todayLessonId]
  );
  const chosenReflectionLesson = useMemo(
    () => LESSONS.find((l) => l.id === lessonId) || LESSONS[0],
    [lessonId]
  );

  const todaySlideUrl = classroomConfig.lessonSlides?.[todayLesson.id] || getLessonSlideUrl(todayLesson);
  const todayPadletUrl = classroomConfig.lessonPadlets?.[todayLesson.id] || getLessonPadletUrl(todayLesson, '');

  const areaAverages = useMemo(() => {
    const out = {};
    AREAS.forEach((area, i) => {
      const slice = surveyScores.slice(i * 3, i * 3 + 3);
      const avg = slice.reduce((a, b) => a + b, 0) / (slice.length || 1);
      out[area] = Number(avg.toFixed(2));
    });
    return out;
  }, [surveyScores]);

  const handleToggleCheck = (item) => {
    setChecks((prev) =>
      prev.includes(item) ? prev.filter((c) => c !== item) : [...prev, item]
    );
  };

  const handleAiCoach = () => {
    if (!learned.trim() && !felt.trim() && !applyPlan.trim()) {
      showToast('먼저 한 줄이라도 직접 써 보세요. KDRAGON 코치는 내가 쓴 글을 보고 질문만 합니다.');
      return;
    }
    const questions = [];
    if (learned.trim().length < 25) {
      questions.push('오늘 배운 내용 중 가장 기억에 남는 구체적인 장면이나 단어 1가지를 덧붙여 볼까요?');
    } else {
      questions.push('오늘 새롭게 알게 된 사실을 친구에게 10초 만에 설명한다면 어떤 비유를 쓰고 싶나요?');
    }
    if (!applyPlan.trim()) {
      questions.push('다음 수업이나 우리 동네 생활에서 바로 시험해 볼 작은 행동 1가지는 무엇일까요?');
    } else {
      questions.push('적어 준 적용 계획을 실행할 때 예상되는 어려움 1가지와 대안은 무엇일까요?');
    }
    setCoachPrompt(questions.join('\n• '));
  };

  const handleNextStep = () => {
    if (wizStep === 1) {
      if (!parsedId.grade || !studentName.trim()) {
        showToast('5자리 학번(예: 20314)과 이름을 먼저 적어 주세요!');
        return;
      }
      setWizStep(2);
    } else if (wizStep === 2) {
      if (!learned.trim()) {
        showToast('오늘 배운 점을 한 줄 이상 적어 주세요!');
        return;
      }
      setWizStep(3);
    }
  };

  const handleSubmitReflection = async (e) => {
    e.preventDefault();
    if (!parsedId.grade || !studentName.trim()) {
      showToast('5자리 학번(예: 20314)과 이름을 입력해 주세요.');
      return;
    }
    if (!learned.trim()) {
      showToast('배운 점을 한 줄 이상 작성해 주세요.');
      return;
    }
    setSubmittingRefl(true);
    try {
      const ok = await saveReflection({
        studentId: parsedId.studentId,
        grade: parsedId.grade,
        classNum: parsedId.classNum,
        number: parsedId.number,
        studentName: studentName.trim(),
        lessonId: chosenReflectionLesson.id,
        lessonCode: chosenReflectionLesson.code,
        weather,
        checks,
        selfLevel,
        learned,
        felt,
        applyPlan
      });
      if (ok) {
        setLearned('');
        setFelt('');
        setApplyPlan('');
        setCoachPrompt('');
        setWizStep(1);
        setWizDone(true);
      }
    } finally {
      setSubmittingRefl(false);
    }
  };

  const handleSubmitSurvey = async (e) => {
    e.preventDefault();
    setSavingSurvey(true);
    try {
      await saveSurvey({
        studentId: parsedId.studentId || '00000',
        studentName: studentName.trim() || user?.displayName || '학생',
        scores: surveyScores,
        areaAverages
      });
    } finally {
      setSavingSurvey(false);
    }
  };

  const handleSubmitCounseling = async (e) => {
    e.preventDefault();
    if (!parsedId.grade || !studentName.trim()) {
      showToast('학번(5자리)과 이름을 먼저 입력해 주세요.');
      return;
    }
    if (!cnsSummary.trim()) {
      showToast('상담하고 싶은 내용을 간단히 적어 주세요.');
      return;
    }
    setSavingCns(true);
    try {
      const ok = await saveCounseling({
        applicantType: '학생',
        studentId: parsedId.studentId,
        grade: parsedId.grade,
        classNum: parsedId.classNum,
        studentName: studentName.trim(),
        parentName: '',
        category: cnsCategory,
        urgency: cnsUrgency,
        careerClarity,
        stressLevel,
        preferredDate,
        preferredSlot,
        summary: cnsSummary
      });
      if (ok) setCnsSummary('');
    } finally {
      setSavingCns(false);
    }
  };

  const earnedStamps = useMemo(() => {
    const earned = [];
    if (myReflections.length >= 1) earned.push(STAMPS[0]);
    if (myWorkbenches.length >= 1) earned.push(STAMPS[1]);
    if (myReflections.some((r) => r.checks?.includes('실수에서 피보팅 찾음'))) earned.push(STAMPS[2]);
    if (mySurveys.length >= 1) earned.push(STAMPS[3]);
    if (myReflections.length >= 3) earned.push(STAMPS[4]);
    if (myReflections.length >= 5) earned.push(STAMPS[5]);
    return earned;
  }, [myReflections, myWorkbenches, mySurveys]);

  const copyPortfolioSummary = async () => {
    const latestSurvey = mySurveys[0];
    const lines = [
      `■ KDRAGON E-Career 성장 포트폴리오 요약`,
      `- 학생: ${studentName || user?.displayName || '미입력'} (${parsedId.grade ? `${parsedId.grade}학년 ${parsedId.classNum}반 ${parsedId.number}번` : '학번 미입력'})`,
      `- 누적 성찰 기록: ${myReflections.length}건 · 제출 린 캔버스: ${myWorkbenches.length}건 · 역량 진단: ${mySurveys.length}회`,
      '',
      latestSurvey
        ? `[최근 4대 역량 진단 평균 (5점 만점)]\n` +
          Object.entries(latestSurvey.areaAverages || {})
            .map(([k, v]) => `  ◦ ${k}: ${v}점`)
            .join('\n')
        : '',
      '',
      `[주요 성찰 기록]`,
      ...myReflections.slice(0, 5).map(
        (r) => `  • [${r.lessonCode}] (${r.weather}) 배운 점: ${r.learned} / 적용 계획: ${r.applyPlan || '-'}`
      ),
      '',
      `[획득 이커리어 역량 스탬프]`,
      ...(earnedStamps.length > 0
        ? earnedStamps.map(([title, desc]) => `  ★ ${title}: ${desc}`)
        : ['  • 성찰과 실습을 저장하면 역량 스탬프가 자동으로 채워집니다.'])
    ].filter(Boolean);
    await copyToClipboard(lines.join('\n'));
    showToast('성장 포트폴리오(생기부 참고용) 요약을 복사했습니다.');
  };

  return (
    <div className="stack-lg">
      {/* Friendly KDRAGON Student Welcome */}
      <section className="coach-bubble no-print" style={{ background: 'linear-gradient(135deg, #FEF7E4, #EBF7F2)' }}>
        <img src="/brand/mascot_coach.png" alt="KDRAGON 학생 코치 마스코트" className="coach-avatar" style={{ width: 82, height: 82 }} />
        <div style={{ flex: 1 }}>
          <div className="flex-wrap" style={{ marginBottom: 4 }}>
            <span className="pixel-tag">STUDENT LAB</span>
            <span className="badge badge-green">쉬운 5단계 워크스페이스</span>
            {activePinnedLessonId && (
              <span className="badge badge-crimson">
                <Pin size={12} /> 오늘 수업 자동 연결 ({todayLesson.code})
              </span>
            )}
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: '0 0 4px' }}>
            안녕! 오늘도 나만의 작은 도전을 기록해 볼까?
          </h1>
          <p className="text-sm muted" style={{ margin: 0 }}>
            아래에서 필요한 탭 하나만 고르면 됩니다. 저장할 때 Google 로그인하면 내 성장 포트폴리오에 자동으로 모입니다.
          </p>
        </div>
      </section>

      {/* 5 Clean Student Tabs */}
      <div className="subnav-wrap no-print">
        <div className="subnav" role="tablist" aria-label="학생 워크스페이스 탭">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'today'}
            className={`subtab ${tab === 'today' ? 'active-green' : ''}`}
            onClick={() => setTab('today')}
          >
            <BookOpen size={15} /> 오늘의 수업·실습
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'reflection'}
            className={`subtab ${tab === 'reflection' ? 'active-green' : ''}`}
            onClick={() => {
              setTab('reflection');
              setWizDone(false);
            }}
          >
            <PenLine size={15} /> 성찰 쓰기 ({myReflections.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'survey'}
            className={`subtab ${tab === 'survey' ? 'active-green' : ''}`}
            onClick={() => setTab('survey')}
          >
            <ClipboardCheck size={15} /> 역량 진단
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'counseling'}
            className={`subtab ${tab === 'counseling' ? 'active-green' : ''}`}
            onClick={() => setTab('counseling')}
          >
            <HeartHandshake size={15} /> 상담 신청
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'portfolio'}
            className={`subtab ${tab === 'portfolio' ? 'active-green' : ''}`}
            onClick={() => setTab('portfolio')}
          >
            <Award size={15} /> 나의 성장 포트폴리오
          </button>
        </div>
      </div>

      {/* TAB 1: Today's Lesson + Workbench */}
      {tab === 'today' && (
        <div className="stack-lg">
          <div className="retro-card stack-md">
            <div className="flex-between">
              <div className="flex-wrap">
                {activePinnedLessonId === todayLesson.id && (
                  <span className="badge badge-crimson">
                    <Pin size={12} /> 선생님이 고정한 오늘 수업
                  </span>
                )}
                <span className="badge badge-ink">{todayLesson.code}</span>
                <span className="badge badge-green">{todayLesson.stage} · {todayLesson.stageName}</span>
              </div>
              <div style={{ minWidth: 220 }}>
                <label htmlFor="student-today-lesson" className="sr-only">오늘 수업 차시 선택</label>
                <select
                  id="student-today-lesson"
                  className="select"
                  style={{ padding: '7px 10px', fontSize: '0.86rem' }}
                  value={todayLessonId}
                  onChange={(e) => {
                    setTodayLessonId(e.target.value);
                    setLessonId(e.target.value);
                  }}
                >
                  {LESSONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.code} · {l.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.22rem', margin: 0 }}>
              {todayLesson.title}
            </h2>
            <p className="text-sm" style={{ margin: 0 }}>
              <strong>오늘의 미션:</strong> {todayLesson.wsTask}
            </p>
            <div className="lesson-mindful">
              <strong>1분 마음챙김:</strong> {todayLesson.mindfulPrompt}
            </div>
            <div className="flex-wrap">
              <a href={todaySlideUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-crimson">
                <ExternalLink size={14} /> 수업 슬라이드 보기
              </a>
              <a href={todayPadletUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-green">
                <ExternalLink size={14} /> 우리 반 Padlet 열기
              </a>
              <button
                type="button"
                className="btn btn-sm btn-gold"
                onClick={() => {
                  setLessonId(todayLesson.id);
                  setWizDone(false);
                  setTab('reflection');
                }}
              >
                <PenLine size={14} /> 수업 마치고 3단계 성찰 쓰기 →
              </button>
            </div>
          </div>

          <WorkbenchStudio compact />
        </div>
      )}

      {/* TAB 2: Student Reflection (v2.1 3-Step Card Wizard + Full Mode Toggle!) */}
      {tab === 'reflection' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <form className="retro-card stack-md" onSubmit={handleSubmitReflection}>
            <div className="flex-between">
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', margin: 0 }}>
                오늘의 자기주도 성찰 쓰기
              </h2>
              <div className="flex-wrap">
                <button
                  type="button"
                  className={`btn btn-sm ${reflMode === 'wizard' ? 'btn-green' : ''}`}
                  onClick={() => {
                    setReflMode('wizard');
                    setWizDone(false);
                  }}
                >
                  3단계 간편 쓰기
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${reflMode === 'full' ? 'btn-green' : ''}`}
                  onClick={() => {
                    setReflMode('full');
                    setWizDone(false);
                  }}
                >
                  한눈에 보기
                </button>
              </div>
            </div>

            {reflMode === 'wizard' && wizDone ? (
              <div className="retro-card-soft stack-md" style={{ textAlign: 'center', background: 'var(--gold-soft)', padding: 26 }}>
                <img
                  src="/brand/mascot_cheer.png"
                  alt="KDRAGON 성찰 완료 축하 마스코트"
                  style={{ width: 120, height: 120, objectFit: 'contain', margin: '0 auto' }}
                />
                <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, color: 'var(--crimson)' }}>
                  성찰 저장 완료! 멋진 도전이었어요!
                </h3>
                <p className="text-sm muted" style={{ margin: 0 }}>
                  기록한 성찰은 나의 성장 포트폴리오와 KDRAGON 스탬프에 자동으로 쌓였습니다.
                </p>
                <div className="flex-wrap" style={{ justifyContent: 'center' }}>
                  <button type="button" className="btn btn-crimson" onClick={() => setTab('portfolio')}>
                    <Award size={15} /> 성장 포트폴리오 보러 가기 →
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setWizDone(false);
                      setWizStep(1);
                    }}
                  >
                    새 성찰 또 쓰기
                  </button>
                </div>
              </div>
            ) : reflMode === 'wizard' ? (
              <>
                {/* Step Progress Pills */}
                <div className="grid-3" style={{ gap: 8 }}>
                  {[
                    [1, '1단계 · 기본·날씨'],
                    [2, '2단계 · 배움 쓰기'],
                    [3, '3단계 · 체크·저장']
                  ].map(([stepNo, label]) => (
                    <button
                      key={stepNo}
                      type="button"
                      onClick={() => {
                        if (stepNo < wizStep) setWizStep(stepNo);
                      }}
                      style={{
                        padding: '8px 6px',
                        borderRadius: 10,
                        border: '2px solid var(--border-ink)',
                        background:
                          wizStep === stepNo
                            ? 'var(--green)'
                            : wizStep > stepNo
                              ? 'var(--green-soft)'
                              : 'var(--bg-sand)',
                        color: wizStep === stepNo ? '#FFFDF8' : 'var(--ink)',
                        fontWeight: 800,
                        fontSize: '0.8rem',
                        cursor: stepNo < wizStep ? 'pointer' : 'default'
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {wizStep === 1 && (
                  <div className="stack-md">
                    <div className="grid-2">
                      <div className="field">
                        <label htmlFor="rf-sid">5자리 학번 (예: 20314)</label>
                        <input
                          id="rf-sid"
                          className="input"
                          inputMode="numeric"
                          placeholder="20314"
                          value={studentIdRaw}
                          onChange={(e) => setStudentIdRaw(e.target.value)}
                          maxLength={5}
                        />
                        {parsedId.grade && (
                          <span className="text-xs fw-700" style={{ color: 'var(--green)' }}>
                            자동 인식: {parsedId.grade}학년 {parsedId.classNum}반 {parsedId.number}번
                          </span>
                        )}
                      </div>
                      <div className="field">
                        <label htmlFor="rf-name">이름</label>
                        <input
                          id="rf-name"
                          className="input"
                          placeholder="홍길동"
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          maxLength={40}
                        />
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="rf-lesson">수업 차시</label>
                      <select
                        id="rf-lesson"
                        className="select"
                        value={lessonId}
                        onChange={(e) => setLessonId(e.target.value)}
                      >
                        {LESSONS.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.code} · {l.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <label>오늘 나의 SEL 마음날씨는?</label>
                      <div className="flex-wrap">
                        {WEATHERS.map((w) => (
                          <button
                            key={w}
                            type="button"
                            className={`btn btn-sm ${weather === w ? 'btn-gold' : ''}`}
                            onClick={() => setWeather(w)}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button type="button" className="btn btn-green" onClick={handleNextStep}>
                      다음 단계 (2/3) <ArrowRight size={15} />
                    </button>
                  </div>
                )}

                {wizStep === 2 && (
                  <div className="stack-md">
                    <div className="field">
                      <label htmlFor="rf-learned">1. 오늘 새롭게 배운 점 (필수)</label>
                      <textarea
                        id="rf-learned"
                        className="textarea"
                        placeholder="오늘 수업에서 알게 된 개념이나 친구들과 나눈 발견을 한두 줄로 적어 보세요."
                        value={learned}
                        onChange={(e) => setLearned(e.target.value)}
                        maxLength={1500}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="rf-felt">2. 활동하며 느낀 점 & 실수에서 찾은 배움</label>
                      <textarea
                        id="rf-felt"
                        className="textarea"
                        placeholder="어려웠던 순간이나 다시 시도해 보고 싶은 점을 솔직하게 적어 보세요."
                        value={felt}
                        onChange={(e) => setFelt(e.target.value)}
                        maxLength={1500}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="rf-plan">3. 다음 시간 적용 계획</label>
                      <textarea
                        id="rf-plan"
                        className="textarea"
                        placeholder="다음 수업이나 일상에서 실천할 작은 행동 1가지를 적어 보세요."
                        value={applyPlan}
                        onChange={(e) => setApplyPlan(e.target.value)}
                        maxLength={1500}
                      />
                    </div>

                    <button type="button" className="btn btn-gold btn-sm" onClick={handleAiCoach}>
                      <Sparkles size={15} /> KDRAGON AI 발문 코치에게 질문 받기
                    </button>

                    {coachPrompt && (
                      <div className="coach-bubble">
                        <img src="/brand/mascot_coach.png" alt="KDRAGON 발문 코치 마스코트" className="coach-avatar" style={{ width: 64, height: 64 }} />
                        <div className="text-sm" style={{ whiteSpace: 'pre-line' }}>
                          <strong>KDRAGON 발문 코치의 질문</strong>
                          {'\n• '}
                          {coachPrompt}
                        </div>
                      </div>
                    )}

                    <div className="flex-between">
                      <button type="button" className="btn" onClick={() => setWizStep(1)}>
                        <ArrowLeft size={15} /> 이전
                      </button>
                      <button type="button" className="btn btn-green" onClick={handleNextStep}>
                        마지막 단계 (3/3) <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                )}

                {wizStep === 3 && (
                  <div className="stack-md">
                    <div className="field">
                      <label>자기주도 실천 체크 (해당하는 것 모두 선택)</label>
                      <div className="flex-wrap">
                        {CHECKS.map((item) => (
                          <label
                            key={item}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              padding: '7px 11px',
                              borderRadius: 8,
                              border: '1.5px solid var(--border-warm)',
                              background: checks.includes(item) ? 'var(--green-soft)' : 'var(--bg-card)',
                              cursor: 'pointer',
                              fontSize: '0.85rem'
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checks.includes(item)}
                              onChange={() => handleToggleCheck(item)}
                            />
                            {item}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="field">
                      <label>오늘 학습목표 자기평가</label>
                      <div className="flex-wrap">
                        {[
                          [3, '★★★ 도달'],
                          [2, '★★ 진행 중'],
                          [1, '★ 도움 필요']
                        ].map(([lvl, label]) => (
                          <button
                            key={lvl}
                            type="button"
                            className={`btn btn-sm ${selfLevel === lvl ? 'btn-green' : ''}`}
                            onClick={() => setSelfLevel(lvl)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="retro-card-soft text-xs stack-sm" style={{ background: 'var(--bg-sand)' }}>
                      <strong>제출 전 미리보기</strong>
                      <div>
                        • {parsedId.grade}학년 {parsedId.classNum}반 {parsedId.number}번 {studentName} · {chosenReflectionLesson.code} · {weather}
                      </div>
                      <div>• 배운 점: {learned}</div>
                    </div>

                    <div className="flex-between">
                      <button type="button" className="btn" onClick={() => setWizStep(2)}>
                        <ArrowLeft size={15} /> 이전
                      </button>
                      <button type="submit" className="btn btn-crimson" disabled={submittingRefl}>
                        <Send size={15} /> {submittingRefl ? '저장 중...' : '성찰 저장하고 스탬프 받기'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Full-page classic form mode */
              <>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="rf-sid-full">5자리 학번 (예: 20314)</label>
                    <input
                      id="rf-sid-full"
                      className="input"
                      inputMode="numeric"
                      placeholder="20314"
                      value={studentIdRaw}
                      onChange={(e) => setStudentIdRaw(e.target.value)}
                      maxLength={5}
                    />
                    {parsedId.grade && (
                      <span className="text-xs fw-700" style={{ color: 'var(--green)' }}>
                        자동 인식: {parsedId.grade}학년 {parsedId.classNum}반 {parsedId.number}번
                      </span>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="rf-name-full">이름</label>
                    <input
                      id="rf-name-full"
                      className="input"
                      placeholder="홍길동"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      maxLength={40}
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="rf-lesson-full">수업 차시</label>
                  <select
                    id="rf-lesson-full"
                    className="select"
                    value={lessonId}
                    onChange={(e) => setLessonId(e.target.value)}
                  >
                    {LESSONS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.code} · {l.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>오늘 나의 SEL 마음날씨</label>
                  <div className="flex-wrap">
                    {WEATHERS.map((w) => (
                      <button
                        key={w}
                        type="button"
                        className={`btn btn-sm ${weather === w ? 'btn-gold' : ''}`}
                        onClick={() => setWeather(w)}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field">
                  <label>자기주도 실천 체크</label>
                  <div className="flex-wrap">
                    {CHECKS.map((item) => (
                      <label
                        key={item}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '6px 10px',
                          borderRadius: 8,
                          border: '1.5px solid var(--border-warm)',
                          background: checks.includes(item) ? 'var(--green-soft)' : 'var(--bg-card)',
                          cursor: 'pointer',
                          fontSize: '0.84rem'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checks.includes(item)}
                          onChange={() => handleToggleCheck(item)}
                        />
                        {item}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="field">
                  <label>오늘 학습목표 자기평가</label>
                  <div className="flex-wrap">
                    {[
                      [3, '★★★ 도달'],
                      [2, '★★ 진행 중'],
                      [1, '★ 도움 필요']
                    ].map(([lvl, label]) => (
                      <button
                        key={lvl}
                        type="button"
                        className={`btn btn-sm ${selfLevel === lvl ? 'btn-green' : ''}`}
                        onClick={() => setSelfLevel(lvl)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="rf-learned-full">1. 오늘 새롭게 배운 점 (필수)</label>
                  <textarea
                    id="rf-learned-full"
                    className="textarea"
                    placeholder="오늘 수업에서 알게 된 개념이나 친구들과 나눈 발견을 적어 보세요."
                    value={learned}
                    onChange={(e) => setLearned(e.target.value)}
                    maxLength={1500}
                  />
                </div>

                <div className="field">
                  <label htmlFor="rf-felt-full">2. 활동하며 느낀 점 & 실수에서 찾은 배움</label>
                  <textarea
                    id="rf-felt-full"
                    className="textarea"
                    placeholder="어려웠던 순간이나 다시 시도해 보고 싶은 점을 솔직하게 적어 보세요."
                    value={felt}
                    onChange={(e) => setFelt(e.target.value)}
                    maxLength={1500}
                  />
                </div>

                <div className="field">
                  <label htmlFor="rf-plan-full">3. 다음 시간 적용 계획</label>
                  <textarea
                    id="rf-plan-full"
                    className="textarea"
                    placeholder="다음 수업이나 일상에서 실천할 작은 행동 1가지를 적어 보세요."
                    value={applyPlan}
                    onChange={(e) => setApplyPlan(e.target.value)}
                    maxLength={1500}
                  />
                </div>

                <div className="flex-wrap">
                  <button type="button" className="btn btn-gold" onClick={handleAiCoach}>
                    <Sparkles size={15} /> KDRAGON AI 발문 코치
                  </button>
                  <button type="submit" className="btn btn-green" disabled={submittingRefl}>
                    <Send size={15} /> {submittingRefl ? '저장 중...' : '성찰 저장하기'}
                  </button>
                </div>

                {coachPrompt && (
                  <div className="coach-bubble">
                    <img src="/brand/mascot_coach.png" alt="KDRAGON 발문 코치 마스코트" className="coach-avatar" style={{ width: 68, height: 68 }} />
                    <div className="text-sm" style={{ whiteSpace: 'pre-line' }}>
                      <strong>KDRAGON 발문 코치의 질문</strong>
                      {'\n• '}
                      {coachPrompt}
                    </div>
                  </div>
                )}
              </>
            )}
          </form>

          <div className="retro-card stack-md">
            <h3 style={{ margin: 0, fontSize: '1.08rem' }}>내가 저장한 성찰 기록 ({myReflections.length}건)</h3>
            {myReflections.length === 0 ? (
              <p className="text-sm muted" style={{ margin: 0 }}>
                아직 저장된 성찰 기록이 없습니다. 왼쪽 3단계 카드를 따라 작성하면 내 성장 포트폴리오에 자동으로 쌓입니다.
              </p>
            ) : (
              myReflections.map((r) => (
                <div key={r.id} className="retro-card-soft stack-sm">
                  <div className="flex-between">
                    <div className="flex-wrap">
                      <span className="badge badge-ink">{r.lessonCode}</span>
                      <span className="badge badge-gold">{r.weather}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      aria-label="성찰 삭제"
                      onClick={() => deleteReflection(r.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <p className="text-sm" style={{ margin: 0 }}>
                    <strong>배운 점:</strong> {r.learned}
                  </p>
                  {r.applyPlan && (
                    <p className="text-xs muted" style={{ margin: 0 }}>
                      <strong>적용 계획:</strong> {r.applyPlan}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Competency Survey */}
      {tab === 'survey' && (
        <form className="grid-2" style={{ alignItems: 'start' }} onSubmit={handleSubmitSurvey}>
          <div className="retro-card stack-md">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', margin: 0 }}>
              이커리어 4대 핵심 역량 자가진단 (12문항)
            </h2>
            {SV_ITEMS.map((question, idx) => (
              <div key={question} className="retro-card-soft stack-sm" style={{ padding: 12 }}>
                <div className="text-sm fw-700">
                  {idx + 1}. {question}
                </div>
                <div className="flex-wrap">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      key={score}
                      type="button"
                      className={`btn btn-sm ${surveyScores[idx] === score ? 'btn-green' : ''}`}
                      onClick={() =>
                        setSurveyScores((prev) => prev.map((v, i) => (i === idx ? score : v)))
                      }
                    >
                      {score}점
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button type="submit" className="btn btn-green" disabled={savingSurvey}>
              <ClipboardCheck size={16} /> {savingSurvey ? '저장 중...' : '역량 진단 결과 저장'}
            </button>
          </div>

          <div className="retro-card stack-md">
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>실시간 4대 역량 프로필</h3>
            {AREAS.map((area) => {
              const avg = areaAverages[area] || 0;
              return (
                <div key={area} className="stack-sm">
                  <div className="flex-between">
                    <span className="fw-700 text-sm">{area}</span>
                    <span className="fw-800" style={{ color: 'var(--crimson)' }}>
                      {avg.toFixed(2)} / 5.00
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${(avg / 5) * 100}%` }} />
                  </div>
                </div>
              );
            })}
            {mySurveys.length > 0 && (
              <div className="retro-card-soft text-xs muted">
                누적 진단 기록: <strong>{mySurveys.length}회</strong> (가장 최근 저장: {formatKoreanDate(mySurveys[0].createdAt)})
              </div>
            )}
          </div>
        </form>
      )}

      {/* TAB 4: Student Counseling */}
      {tab === 'counseling' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <form className="retro-card stack-md" onSubmit={handleSubmitCounseling}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', margin: 0 }}>
              학생 진로·창업·마음돌봄 상담 신청
            </h2>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="st-cns-id">5자리 학번</label>
                <input
                  id="st-cns-id"
                  className="input"
                  inputMode="numeric"
                  placeholder="20314"
                  value={studentIdRaw}
                  onChange={(e) => setStudentIdRaw(e.target.value)}
                  maxLength={5}
                />
              </div>
              <div className="field">
                <label htmlFor="st-cns-name">이름</label>
                <input
                  id="st-cns-name"
                  className="input"
                  placeholder="이름 입력"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  maxLength={40}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="st-cns-cat">상담 주제</label>
              <select
                id="st-cns-cat"
                className="select"
                value={cnsCategory}
                onChange={(e) => setCnsCategory(e.target.value)}
              >
                {CNS_CATS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>희망 긴급도</label>
              <div className="flex-wrap">
                {CNS_URG.map(([label, ico]) => (
                  <button
                    key={label}
                    type="button"
                    className={`btn btn-sm ${cnsUrgency === label ? 'btn-crimson' : ''}`}
                    onClick={() => setCnsUrgency(label)}
                  >
                    {ico} {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="st-cns-clarity">진로 방향 분명함: {careerClarity} / 5</label>
                <input
                  id="st-cns-clarity"
                  type="range"
                  min={1}
                  max={5}
                  value={careerClarity}
                  onChange={(e) => setCareerClarity(Number(e.target.value))}
                />
              </div>
              <div className="field">
                <label htmlFor="st-cns-stress">요즘 마음 부담감: {stressLevel} / 5</label>
                <input
                  id="st-cns-stress"
                  type="range"
                  min={1}
                  max={5}
                  value={stressLevel}
                  onChange={(e) => setStressLevel(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="st-cns-date">
                희망 상담 날짜 ({formatKoreanDate(preferredDate)})
              </label>
              <div className="flex-wrap" style={{ marginBottom: 4 }}>
                {[
                  ['내일', 1],
                  ['2일 뒤', 2],
                  ['다음 주', 7]
                ].map(([lbl, offset]) => (
                  <button
                    key={lbl}
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setPreferredDate(formatIsoDate(offset))}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <input
                id="st-cns-date"
                type="date"
                className="input"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="st-cns-slot">희망 시간대</label>
              <select
                id="st-cns-slot"
                className="select"
                value={preferredSlot}
                onChange={(e) => setPreferredSlot(e.target.value)}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="st-cns-sum">선생님께 나누고 싶은 이야기</label>
              <textarea
                id="st-cns-sum"
                className="textarea"
                placeholder="진로 고민, 동아리·프로젝트 아이디어, 친구 관계 등 무엇이든 편하게 적어 주세요."
                value={cnsSummary}
                onChange={(e) => setCnsSummary(e.target.value)}
                maxLength={2000}
              />
            </div>

            <button type="submit" className="btn btn-crimson" disabled={savingCns}>
              <Send size={15} /> {savingCns ? '접수 중...' : '비밀 상담 신청하기'}
            </button>
          </form>

          <div className="retro-card stack-md">
            <h3 style={{ margin: 0, fontSize: '1.08rem' }}>내 상담 신청 현황 ({myCounselings.length}건)</h3>
            {myCounselings.length === 0 ? (
              <p className="text-sm muted">접수된 상담 내역이 없습니다.</p>
            ) : (
              myCounselings.map((c) => (
                <div key={c.id} className="retro-card-soft stack-sm">
                  <div className="flex-between">
                    <span className="badge badge-crimson">{c.status}</span>
                    <span className="text-xs muted">
                      {formatKoreanDate(c.preferredDate)} · {c.preferredSlot}
                    </span>
                  </div>
                  <div className="fw-800 text-sm">{c.category}</div>
                  <p className="text-xs muted" style={{ margin: 0 }}>{c.summary}</p>
                  {c.teacherMemo && (
                    <div
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        background: 'var(--green-soft)',
                        fontSize: '0.82rem'
                      }}
                    >
                      <strong style={{ color: 'var(--green)' }}>선생님 안내: </strong>
                      {c.teacherMemo}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: Printable KDRAGON Student Growth Portfolio */}
      {tab === 'portfolio' && (
        <section className="retro-card stack-lg" aria-label="나의 성장 포트폴리오">
          <div className="flex-between" style={{ borderBottom: '2.5px solid var(--crimson)', paddingBottom: 16 }}>
            <div className="flex-wrap" style={{ gap: 14 }}>
              <img
                src="/brand/mascot_cheer.png"
                alt="KDRAGON 성장 응원 마스코트"
                style={{ width: 78, height: 78, objectFit: 'contain' }}
              />
              <img
                src="/brand/seal_badge.png"
                alt="KDRAGON EDUCATION 공식 인장"
                style={{ width: 66, height: 66, objectFit: 'contain' }}
              />
              <div>
                <span className="pixel-tag">OFFICIAL GROWTH REPORT</span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', margin: '6px 0 2px' }}>
                  KDRAGON 진로·기업가정신 성장 포트폴리오
                </h2>
                <div className="text-sm muted">
                  학생: <strong>{studentName || user?.displayName || '로그인 후 표시'}</strong>
                  {parsedId.grade ? ` · ${parsedId.grade}학년 ${parsedId.classNum}반 ${parsedId.number}번` : ''}
                </div>
              </div>
            </div>
            <div className="flex-wrap no-print">
              <button type="button" className="btn btn-crimson btn-sm" onClick={() => window.print()}>
                <Printer size={15} /> PDF 인쇄 / 저장
              </button>
              <button type="button" className="btn btn-gold btn-sm" onClick={copyPortfolioSummary}>
                <Copy size={15} /> 생기부 참고용 요약 복사
              </button>
            </div>
          </div>

          <div className="grid-4">
            <div className="retro-card-soft" style={{ background: 'var(--gold-soft)' }}>
              <div className="text-xs muted fw-700">누적 성찰 기록</div>
              <div className="fw-800" style={{ fontSize: '1.6rem', color: 'var(--crimson)' }}>
                {myReflections.length}회
              </div>
            </div>
            <div className="retro-card-soft" style={{ background: 'var(--green-soft)' }}>
              <div className="text-xs muted fw-700">소셜 린 캔버스</div>
              <div className="fw-800" style={{ fontSize: '1.6rem', color: 'var(--green)' }}>
                {myWorkbenches.length}건
              </div>
            </div>
            <div className="retro-card-soft" style={{ background: 'var(--blue-soft)' }}>
              <div className="text-xs muted fw-700">역량 자가진단</div>
              <div className="fw-800" style={{ fontSize: '1.6rem', color: 'var(--blue)' }}>
                {mySurveys.length}회
              </div>
            </div>
            <div className="retro-card-soft" style={{ background: 'var(--crimson-soft)' }}>
              <div className="text-xs muted fw-700">획득 KDRAGON 스탬프</div>
              <div className="fw-800" style={{ fontSize: '1.6rem', color: 'var(--crimson)' }}>
                {earnedStamps.length} / {STAMPS.length}
              </div>
            </div>
          </div>

          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', margin: '0 0 10px' }}>
              획득한 이커리어 역량 스탬프
            </h3>
            <div className="grid-3">
              {STAMPS.map(([title, desc]) => {
                const unlocked = earnedStamps.some(([t]) => t === title);
                return (
                  <div
                    key={title}
                    className="retro-card-soft"
                    style={{
                      background: unlocked ? 'var(--gold-soft)' : 'var(--bg-sand)',
                      borderColor: unlocked ? 'var(--gold)' : 'var(--border-warm)',
                      opacity: unlocked ? 1 : 0.6
                    }}
                  >
                    <div className="fw-800 text-sm" style={{ marginBottom: 4 }}>
                      {unlocked ? '★ ' : '○ '}
                      {title}
                    </div>
                    <p className="text-xs muted" style={{ margin: 0 }}>{desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {myReflections.length > 0 && (
            <div className="stack-sm">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', margin: 0 }}>
                나의 성찰 아카이브
              </h3>
              {myReflections.map((r) => (
                <div key={r.id} className="retro-card-soft">
                  <div className="flex-between" style={{ marginBottom: 4 }}>
                    <strong>{r.lessonCode}</strong>
                    <span className="text-xs muted">{r.weather} · {formatKoreanDate(r.createdAt)}</span>
                  </div>
                  <p className="text-sm" style={{ margin: '0 0 4px' }}>배운 점: {r.learned}</p>
                  {r.applyPlan && <p className="text-xs muted" style={{ margin: 0 }}>적용 계획: {r.applyPlan}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
