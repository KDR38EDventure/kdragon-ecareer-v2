import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  FileText,
  FolderOpen,
  Gift,
  Layers,
  MonitorPlay,
  Search,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import {
  buildGemsGiftText,
  buildMindfulGiftText,
  buildScheduleGiftText,
  CLASS_BOARDS,
  CLASS_LINKS,
  CR_DEF,
  CR_SIZE,
  getLessonPadletUrl,
  getLessonSlideUrl,
  LESSON_STAGE_COLORS,
  LESSONS,
  LIBRARY_ITEMS,
  MATERIALS,
  MOTTO,
  STAGES
} from '../data/content';
import { copyToClipboard, formatKoreanDate } from '../lib/korean';
import { useApp } from '../context/AppContext';
import WorkbenchStudio from './WorkbenchStudio';

const GRADES = ['1', '2', '3'];
const CLASSES = ['1', '2', '3', '4', '5', '6'];

export default function TeacherView({ onOpenLesson }) {
  const {
    user,
    isTeacher,
    signIn,
    showToast,
    classProgressMap,
    toggleLessonDone,
    allReflections,
    allCounselings,
    allWorkbenches,
    allSurveys,
    updateCounselingTeacher,
    setRole
  } = useApp();

  const [subTab, setSubTab] = useState('hub');
  const [grade, setGrade] = useState('2');
  const [classNum, setClassNum] = useState('1');
  const [semester, setSemester] = useState('sem1');
  const [stageFilter, setStageFilter] = useState('all');
  const [queryText, setQueryText] = useState('');
  const [showResources, setShowResources] = useState(false);
  const [resourceCat, setResourceCat] = useState('전체');

  // Library state
  const [libKind, setLibKind] = useState('all');
  const [libQuery, setLibQuery] = useState('');

  // Counseling memo drafts inside Teacher Dashboard
  const [memoDrafts, setMemoDrafts] = useState({});
  const [statusDrafts, setStatusDrafts] = useState({});

  const classKey = `${grade}-${classNum}`;
  const completedIds = classProgressMap[classKey]?.completedIds || [];
  const completedCount = completedIds.length;
  const pct = Math.round((completedCount / LESSONS.length) * 100);

  const filteredLessons = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return LESSONS.filter((l) => {
      if (semester !== 'all' && l.sem !== semester) return false;
      if (stageFilter !== 'all' && l.stage !== stageFilter) return false;
      if (
        q &&
        !(
          l.title.toLowerCase().includes(q) ||
          l.code.toLowerCase().includes(q) ||
          l.goal.toLowerCase().includes(q) ||
          l.sel.toLowerCase().includes(q) ||
          l.stageName.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [semester, stageFilter, queryText]);

  const materialCats = useMemo(() => {
    const set = new Set(['전체']);
    MATERIALS.forEach((m) => m.k && set.add(m.k));
    return [...set];
  }, []);

  const filteredMaterials = useMemo(() => {
    if (resourceCat === '전체') return MATERIALS;
    return MATERIALS.filter((m) => m.k === resourceCat);
  }, [resourceCat]);

  const filteredLibrary = useMemo(() => {
    const q = libQuery.trim().toLowerCase();
    return LIBRARY_ITEMS.filter((item) => {
      if (libKind !== 'all' && item.kind !== libKind) return false;
      if (!q) return true;
      return [item.title, item.concept, item.kid, item.activity, item.lessons]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q));
    });
  }, [libKind, libQuery]);

  const handleGiftCopy = async (kind) => {
    const text =
      kind === 'schedule'
        ? buildScheduleGiftText()
        : kind === 'mindful'
          ? buildMindfulGiftText()
          : buildGemsGiftText();
    await copyToClipboard(text);
    const label =
      kind === 'schedule'
        ? '연간 32차시 진도표'
        : kind === 'mindful'
          ? '1분 마음챙김 교사 대본 6종'
          : 'Gemini Gems 프롬프트 세트';
    showToast(`${label}를 클립보드에 복사했습니다.`);
  };

  return (
    <div id="top" className="stack-lg">
      {/* Bright Retro Hero Banner */}
      <section className="retro-banner">
        <div className="hero-grid">
          <div>
            <div className="flex-wrap" style={{ marginBottom: 8 }}>
              <span className="pixel-tag">EST. 2026 · KDRAGON LAB</span>
              <span className="badge badge-green">연간 32차시 진로·기업가정신</span>
              <span className="badge badge-blue">이커리어 6단계 × CASEL SEL</span>
            </div>
            <h1 className="hero-title">
              교실에서 바로 여는<br />
              진로·기업가정신 수업 허브 v2.0
            </h1>
            <p className="hero-lead">
              복잡한 스크롤 없이 <strong>교사·학생·학부모·소개</strong> 4가지 화면으로 나눴습니다.
              32차시 지도안, 전자칠판 모드, 실습 스튜디오, 교사 관제실을 클릭 한 번으로 운영하세요.
            </p>
            <div className="motto-strip">
              <img src="/brand/laurel.png" alt="" aria-hidden="true" style={{ width: 28, height: 'auto' }} />
              <span>“{MOTTO.main}”</span>
            </div>

            <div className="flex-wrap">
              <button type="button" className="btn btn-crimson" onClick={() => setSubTab('hub')}>
                <BookOpen size={16} /> 32차시 수업 시작
              </button>
              <button type="button" className="btn btn-green" onClick={() => setRole('student')}>
                학생 화면 열기
              </button>
              <button type="button" className="btn btn-gold" onClick={() => setRole('about')}>
                권대륜(DR K) 전체 프로필
              </button>
              <button type="button" className="btn" onClick={() => setSubTab('dashboard')}>
                <ShieldCheck size={16} /> 교사 관제실
              </button>
            </div>
          </div>

          <div className="mascot-stage">
            <img src="/brand/mascot_teacher.png" alt="KDRAGON 교사 마스코트" style={{ width: 155 }} />
            <div className="text-xs fw-800" style={{ color: 'var(--crimson)', marginBottom: 4 }}>
              DR K 권대륜 · 교직 18년 · 장관·교육감 표창
            </div>
            <div className="flex-between" style={{ width: '100%', marginTop: 6 }}>
              <span className="text-xs fw-800">{grade}학년 {classNum}반 진도</span>
              <span className="text-xs fw-800" style={{ color: 'var(--green)' }}>
                {completedCount} / {LESSONS.length}차시 ({pct}%)
              </span>
            </div>
            <div className="progress-track" style={{ width: '100%', marginTop: 6 }}>
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex-wrap" style={{ marginTop: 10, justifyContent: 'center' }}>
              <label htmlFor="hero-grade" className="sr-only">학년 선택</label>
              <select
                id="hero-grade"
                className="select"
                style={{ width: 'auto', padding: '5px 10px', fontSize: '0.82rem' }}
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>{g}학년</option>
                ))}
              </select>
              <label htmlFor="hero-class" className="sr-only">반 선택</label>
              <select
                id="hero-class"
                className="select"
                style={{ width: 'auto', padding: '5px 10px', fontSize: '0.82rem' }}
                value={classNum}
                onChange={(e) => setClassNum(e.target.value)}
              >
                {CLASSES.map((c) => (
                  <option key={c} value={c}>{c}반</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Teacher Sub-Navigation */}
      <div className="subnav-wrap">
        <div className="subnav" role="tablist" aria-label="교사 허브 기능 탭">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'hub'}
            className={`subtab ${subTab === 'hub' ? 'active' : ''}`}
            onClick={() => setSubTab('hub')}
          >
            <BookOpen size={15} /> 32차시 수업 허브
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'workbench'}
            className={`subtab ${subTab === 'workbench' ? 'active' : ''}`}
            onClick={() => setSubTab('workbench')}
          >
            <Layers size={15} /> 실습 스튜디오
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'library'}
            className={`subtab ${subTab === 'library' ? 'active' : ''}`}
            onClick={() => setSubTab('library')}
          >
            <Gift size={15} /> 특강·팀빌딩 & 선물꾸러미
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'dashboard'}
            className={`subtab ${subTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setSubTab('dashboard')}
          >
            <ShieldCheck size={15} /> 교사 관제실 {isTeacher ? `(${allCounselings.length + allReflections.length})` : ''}
          </button>
        </div>
      </div>

      {/* TAB 1: 32-Session Curriculum Hub */}
      {subTab === 'hub' && (
        <section className="stack-md" aria-label="연간 32차시 수업 허브">
          <div className="retro-card stack-md">
            <div className="flex-between">
              <div className="flex-wrap">
                <button
                  type="button"
                  className={`btn btn-sm ${semester === 'sem1' ? 'btn-crimson' : ''}`}
                  onClick={() => setSemester('sem1')}
                >
                  1학기 (16차시)
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${semester === 'sem2' ? 'btn-crimson' : ''}`}
                  onClick={() => setSemester('sem2')}
                >
                  2학기 (16차시)
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${semester === 'all' ? 'btn-crimson' : ''}`}
                  onClick={() => setSemester('all')}
                >
                  전체 통합 (32차시)
                </button>
              </div>

              <div className="flex-wrap">
                <button
                  type="button"
                  className={`btn btn-sm ${showResources ? 'btn-gold' : ''}`}
                  onClick={() => setShowResources((v) => !v)}
                >
                  <FolderOpen size={15} /> 수업자료 & 학급 Padlet ({MATERIALS.length})
                </button>
              </div>
            </div>

            <div className="flex-between" style={{ gap: 12 }}>
              <div className="flex-wrap">
                <button
                  type="button"
                  className={`badge ${stageFilter === 'all' ? 'badge-ink' : 'badge-gold'}`}
                  style={{ cursor: 'pointer', padding: '5px 10px' }}
                  onClick={() => setStageFilter('all')}
                >
                  전체 단계
                </button>
                {STAGES.map((st) => (
                  <button
                    key={st.code}
                    type="button"
                    className={`badge ${stageFilter === st.code ? 'badge-ink' : 'badge-crimson'}`}
                    style={{ cursor: 'pointer', padding: '5px 10px' }}
                    onClick={() => setStageFilter(st.code)}
                  >
                    {st.code} · {st.name.split(' ')[0]}
                  </button>
                ))}
              </div>

              <div style={{ position: 'relative', minWidth: 230, flex: '0 1 280px' }}>
                <label htmlFor="lesson-search" className="sr-only">차시 키워드 검색</label>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 11,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-soft)'
                  }}
                />
                <input
                  id="lesson-search"
                  className="input"
                  style={{ paddingLeft: 34, paddingTop: 7, paddingBottom: 7 }}
                  placeholder="차시명·SEL·키워드 검색..."
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                />
              </div>
            </div>

            {showResources && (
              <div className="retro-card-soft stack-md" style={{ background: 'var(--bg-sand)' }}>
                <div className="flex-between">
                  <div className="fw-800">학급별 Padlet 바로가기 & 수업자료 라이브러리</div>
                  <div className="flex-wrap">
                    {Object.entries(CLASS_LINKS).map(([cls, info]) => (
                      <a
                        key={cls}
                        href={info.padlet}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-green"
                      >
                        <ExternalLink size={13} /> {cls}반 메인 Padlet
                      </a>
                    ))}
                    {Object.entries(CLASS_BOARDS).map(([cls, boards]) =>
                      boards.map((b) => (
                        <a
                          key={`${cls}-${b.t}`}
                          href={b.u}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm"
                        >
                          <ExternalLink size={13} /> {cls}반 {b.t}
                        </a>
                      ))
                    )}
                  </div>
                </div>

                <div className="flex-wrap">
                  {materialCats.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`btn btn-sm ${resourceCat === cat ? 'btn-blue' : ''}`}
                      onClick={() => setResourceCat(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid-3">
                  {filteredMaterials.map((item, idx) => (
                    <div key={`${item.t}-${idx}`} className="retro-card-soft" style={{ padding: 14 }}>
                      <div className="flex-between" style={{ marginBottom: 6 }}>
                        <span className="badge badge-gold">{item.k}</span>
                        <span className="text-xs muted">{item.m}</span>
                      </div>
                      <div className="fw-800 text-sm" style={{ marginBottom: 4 }}>{item.t}</div>
                      <p className="text-xs muted" style={{ margin: '0 0 10px' }}>{item.d}</p>
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm"
                        >
                          <ExternalLink size={13} /> 자료 열기
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid-2">
            {filteredLessons.map((lesson) => {
              const isDone = completedIds.includes(lesson.id);
              const badgeColor = LESSON_STAGE_COLORS[lesson.stage] || 'crimson';
              return (
                <article key={lesson.id} className={`lesson-card ${isDone ? 'is-done' : ''}`}>
                  <div className="flex-between">
                    <div className="flex-wrap">
                      <span className="badge badge-ink">{lesson.code}</span>
                      <span className={`badge badge-${badgeColor}`}>
                        {lesson.stage} · {lesson.stageName}
                      </span>
                      <span className="badge badge-green">SEL · {lesson.sel}</span>
                    </div>

                    <button
                      type="button"
                      className={`btn btn-sm ${isDone ? 'btn-green' : ''}`}
                      onClick={() => toggleLessonDone(classKey, lesson.id)}
                    >
                      {isDone ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                      {isDone ? '수업완료' : '진도체크'}
                    </button>
                  </div>

                  <h3 style={{ margin: 0, fontSize: '1.06rem', lineHeight: 1.38 }}>{lesson.title}</h3>
                  <p className="text-sm muted" style={{ margin: 0 }}>
                    <strong>학습목표:</strong> {lesson.goal}
                  </p>

                  <div className="lesson-mindful">
                    <strong>1분 마음챙김:</strong> {lesson.mindfulPrompt}
                  </div>

                  <div className="lesson-actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-green"
                      onClick={() => onOpenLesson(lesson, 'worksheet', classKey)}
                    >
                      <FileText size={14} /> 활동지
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onOpenLesson(lesson, 'plan', classKey)}
                    >
                      지도안
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onOpenLesson(lesson, 'gem', classKey)}
                    >
                      <Sparkles size={14} /> Gems
                    </button>
                    <a
                      href={getLessonSlideUrl(lesson)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm"
                    >
                      <ExternalLink size={14} /> 슬라이드
                    </a>
                    <a
                      href={getLessonPadletUrl(lesson, classKey)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm"
                    >
                      <ExternalLink size={14} /> Padlet
                    </a>
                    <button
                      type="button"
                      className="btn btn-sm btn-crimson"
                      style={{ width: '100%', marginTop: 4 }}
                      onClick={() => onOpenLesson(lesson, 'board', classKey)}
                    >
                      <MonitorPlay size={15} /> 전자칠판 수업 모드 열기
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredLessons.length === 0 && (
            <div className="retro-card" style={{ textAlign: 'center', padding: 36 }}>
              <p className="fw-700" style={{ margin: 0 }}>
                검색 조건에 맞는 차시가 없습니다. 필터를 초기화해 보세요.
              </p>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Workbench Studio */}
      {subTab === 'workbench' && <WorkbenchStudio />}

      {/* TAB 3: Lecture/Team-Building Library & Open-Source Gift Box */}
      {subTab === 'library' && (
        <section className="stack-lg">
          <div className="stack-md">
            <div className="section-head">
              <div>
                <span className="pixel-tag">OPEN-SOURCE GIFT BOX</span>
                <h2 className="section-title">교사 오픈소스 선물 꾸러미 (원클릭 복사)</h2>
                <p className="section-desc">
                  한글(HWP) 문서나 AI 수업 도구에 바로 붙여넣을 수 있도록 깔끔하게 정리했습니다.
                </p>
              </div>
            </div>

            <div className="grid-3">
              <div className="retro-card stack-sm" style={{ background: 'var(--gold-soft)' }}>
                <span className="badge badge-crimson">32차시 전체</span>
                <h3 style={{ margin: '4px 0', fontSize: '1.06rem' }}>연간 32차시 전체 진도표</h3>
                <p className="text-sm muted" style={{ margin: 0 }}>
                  1·2학기 32차시 코드, 이커리어 단계, SEL 역량, 학습목표 전체를 한 번에 복사합니다.
                </p>
                <button
                  type="button"
                  className="btn btn-crimson btn-sm"
                  style={{ marginTop: 'auto' }}
                  onClick={() => handleGiftCopy('schedule')}
                >
                  <Copy size={14} /> 진도표 복사
                </button>
              </div>

              <div className="retro-card stack-sm" style={{ background: 'var(--green-soft)' }}>
                <span className="badge badge-green">SEL 루틴 6종</span>
                <h3 style={{ margin: '4px 0', fontSize: '1.06rem' }}>6단계별 1분 마음챙김 대본</h3>
                <p className="text-sm muted" style={{ margin: 0 }}>
                  수업 도입 1분 호흡 명상 교사 발화 대본 6종을 그대로 읽어주며 활용할 수 있습니다.
                </p>
                <button
                  type="button"
                  className="btn btn-green btn-sm"
                  style={{ marginTop: 'auto' }}
                  onClick={() => handleGiftCopy('mindful')}
                >
                  <Copy size={14} /> 마음챙김 대본 복사
                </button>
              </div>

              <div className="retro-card stack-sm" style={{ background: 'var(--blue-soft)' }}>
                <span className="badge badge-blue">Human-in-the-loop</span>
                <h3 style={{ margin: '4px 0', fontSize: '1.06rem' }}>Gemini Gems 프롬프트 세트</h3>
                <p className="text-sm muted" style={{ margin: 0 }}>
                  정답을 대신 쓰지 않고 발문으로 학생 사고를 돕는 6단계 AI 코치 프롬프트 세트입니다.
                </p>
                <button
                  type="button"
                  className="btn btn-blue btn-sm"
                  style={{ marginTop: 'auto' }}
                  onClick={() => handleGiftCopy('gems')}
                >
                  <Copy size={14} /> 프롬프트 복사
                </button>
              </div>
            </div>
          </div>

          <div className="stack-md">
            <div className="section-head">
              <div>
                <span className="pixel-tag">LECTURE & TEAM BUILDING</span>
                <h2 className="section-title">특강 · 팀빌딩 라이브러리 (대학원 개념 → 중학생 말로 → 교실 활동)</h2>
              </div>
              <div className="flex-wrap">
                <button
                  type="button"
                  className={`btn btn-sm ${libKind === 'all' ? 'btn-crimson' : ''}`}
                  onClick={() => setLibKind('all')}
                >
                  전체 ({LIBRARY_ITEMS.length})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${libKind === 'lecture' ? 'btn-crimson' : ''}`}
                  onClick={() => setLibKind('lecture')}
                >
                  특강
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${libKind === 'team' ? 'btn-crimson' : ''}`}
                  onClick={() => setLibKind('team')}
                >
                  팀빌딩
                </button>
                <div style={{ position: 'relative' }}>
                  <label htmlFor="libQ" className="sr-only">특강 및 팀빌딩 검색</label>
                  <input
                    id="libQ"
                    className="input"
                    style={{ width: 220, padding: '6px 11px' }}
                    placeholder="검색 (개념·활동·차시)"
                    value={libQuery}
                    onChange={(e) => setLibQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="grid-2">
              {filteredLibrary.map((item) => (
                <article key={item.id} className="retro-card stack-sm">
                  <div className="flex-between">
                    <span className={`badge ${item.kind === 'lecture' ? 'badge-blue' : 'badge-gold'}`}>
                      {item.kind === 'lecture' ? '특강 모듈' : '팀빌딩 활동'}
                    </span>
                    <span className="text-xs muted">
                      {item.min ? `${item.min}분` : ''} {item.grade ? `· ${item.grade}` : ''}
                    </span>
                  </div>
                  <h3 style={{ margin: '2px 0', fontSize: '1.06rem' }}>{item.title}</h3>
                  {item.concept && (
                    <div className="retro-card-soft text-xs" style={{ padding: 10 }}>
                      <strong style={{ color: 'var(--blue)' }}>① 대학원 개념:</strong> {item.concept}
                    </div>
                  )}
                  {item.kid && (
                    <div className="retro-card-soft text-xs" style={{ padding: 10, background: 'var(--gold-soft)' }}>
                      <strong style={{ color: 'var(--crimson)' }}>② 중학생 말로:</strong> {item.kid}
                    </div>
                  )}
                  {item.activity && (
                    <div className="retro-card-soft text-xs" style={{ padding: 10, background: 'var(--green-soft)', whiteSpace: 'pre-line' }}>
                      <strong style={{ color: 'var(--green)' }}>③ 교실 활동:</strong>
                      {'\n'}
                      {item.activity}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: Authenticated Teacher Control Center (Replaces Client-Side PIN!) */}
      {subTab === 'dashboard' && (
        <section className="stack-lg" aria-label="교사 관제실">
          {!isTeacher ? (
            <div className="retro-card" style={{ textAlign: 'center', padding: 36 }}>
              <img
                src="/brand/seal_badge.png"
                alt="KDRAGON 교사 인증 인장"
                style={{ width: 92, height: 92, margin: '0 auto 12px' }}
              />
              <h2 style={{ fontFamily: 'var(--font-display)', margin: '0 0 8px' }}>
                교사 계정 인증이 필요합니다
              </h2>
              <p className="text-sm muted" style={{ maxWidth: 520, margin: '0 auto 18px' }}>
                v2에서는 학생의 학번·성찰·상담 개인정보를 안전하게 보호하기 위해 4자리 PIN 대신
                <strong> 담당 교사 Google 계정 인증</strong>으로 교사 관제실을 보호합니다.
              </p>
              {user ? (
                <div className="badge badge-crimson" style={{ padding: '8px 14px', fontSize: '0.88rem' }}>
                  현재 로그인 계정({user.email})은 학생/학부모 권한입니다. 담당 교사 계정으로 전환해 주세요.
                </div>
              ) : (
                <button type="button" className="btn btn-crimson" onClick={signIn}>
                  <ShieldCheck size={16} /> 교사 Google 계정으로 로그인
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid-4">
                <div className="retro-card" style={{ background: 'var(--crimson-soft)' }}>
                  <div className="text-xs fw-700 muted">누적 학생 성찰</div>
                  <div className="fw-800" style={{ fontSize: '1.8rem', color: 'var(--crimson)' }}>
                    {allReflections.length}건
                  </div>
                </div>
                <div className="retro-card" style={{ background: 'var(--gold-soft)' }}>
                  <div className="text-xs fw-700 muted">진로·창업 상담 신청</div>
                  <div className="fw-800" style={{ fontSize: '1.8rem', color: '#8A5B06' }}>
                    {allCounselings.length}건
                  </div>
                </div>
                <div className="retro-card" style={{ background: 'var(--green-soft)' }}>
                  <div className="text-xs fw-700 muted">제출된 린 캔버스</div>
                  <div className="fw-800" style={{ fontSize: '1.8rem', color: 'var(--green)' }}>
                    {allWorkbenches.length}건
                  </div>
                </div>
                <div className="retro-card" style={{ background: 'var(--blue-soft)' }}>
                  <div className="text-xs fw-700 muted">완료된 역량 진단</div>
                  <div className="fw-800" style={{ fontSize: '1.8rem', color: 'var(--blue)' }}>
                    {allSurveys.length}건
                  </div>
                </div>
              </div>

              {/* Counseling Management */}
              <div className="retro-card stack-md">
                <div className="flex-between">
                  <h3 style={{ margin: 0, fontSize: '1.1rem' }}>상담 신청 관리 ({allCounselings.length}건)</h3>
                  <span className="badge badge-green">실시간 동기화</span>
                </div>
                {allCounselings.length === 0 ? (
                  <p className="text-sm muted" style={{ margin: 0 }}>아직 접수된 상담 신청이 없습니다.</p>
                ) : (
                  <div className="stack-sm">
                    {allCounselings.map((item) => {
                      const curStatus = statusDrafts[item.id] ?? item.status;
                      const curMemo = memoDrafts[item.id] ?? item.teacherMemo ?? '';
                      return (
                        <div key={item.id} className="retro-card-soft stack-sm">
                          <div className="flex-between">
                            <div className="flex-wrap">
                              <span className={`badge ${item.applicantType === '학부모' ? 'badge-blue' : 'badge-green'}`}>
                                {item.applicantType}
                              </span>
                              <span className="fw-800">
                                {item.grade}학년 {item.classNum}반 {item.studentName}
                                {item.parentName ? ` (학부모: ${item.parentName})` : ''}
                              </span>
                              <span className="badge badge-gold">{item.category}</span>
                              <span className="badge badge-crimson">{item.urgency}</span>
                            </div>
                            <span className="text-xs muted">
                              희망: {formatKoreanDate(item.preferredDate)} {item.preferredSlot}
                            </span>
                          </div>
                          <p className="text-sm" style={{ margin: 0 }}>{item.summary}</p>
                          <div className="flex-wrap" style={{ alignItems: 'center' }}>
                            <select
                              aria-label="상담 진행 상태"
                              className="select"
                              style={{ width: 130, padding: '6px 10px' }}
                              value={curStatus}
                              onChange={(e) =>
                                setStatusDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                              }
                            >
                              <option value="접수대기">접수대기</option>
                              <option value="상담예정">상담예정</option>
                              <option value="상담완료">상담완료</option>
                            </select>
                            <input
                              aria-label="교사 안내 메모"
                              className="input"
                              style={{ flex: 1, minWidth: 200, padding: '6px 10px' }}
                              placeholder="학생·학부모에게 보일 상담 일정/안내 메모 입력"
                              value={curMemo}
                              onChange={(e) =>
                                setMemoDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                              }
                            />
                            <button
                              type="button"
                              className="btn btn-crimson btn-sm"
                              onClick={() => updateCounselingTeacher(item.id, curStatus, curMemo)}
                            >
                              상태 저장
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recent Reflections & Canvases */}
              <div className="grid-2" style={{ alignItems: 'start' }}>
                <div className="retro-card stack-sm">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>최근 학생 성찰 ({allReflections.length}건)</h3>
                  {allReflections.length === 0 ? (
                    <p className="text-sm muted">아직 제출된 성찰 기록이 없습니다.</p>
                  ) : (
                    allReflections.slice(0, 8).map((r) => (
                      <div key={r.id} className="retro-card-soft text-sm">
                        <div className="flex-between" style={{ marginBottom: 4 }}>
                          <strong>
                            {r.studentId} {r.studentName} · {r.lessonCode}
                          </strong>
                          <span className="badge badge-gold">{r.weather}</span>
                        </div>
                        <p className="text-xs muted" style={{ margin: 0 }}>
                          배운 점: {r.learned}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                <div className="retro-card stack-sm">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                    <Users size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    C-Level 팀 편성 가이드
                  </h3>
                  <p className="text-xs muted" style={{ margin: 0 }}>{CR_SIZE}</p>
                  <div className="grid-2">
                    {Object.entries(CR_DEF).map(([key, info]) => (
                      <div key={key} className="retro-card-soft" style={{ padding: 12 }}>
                        <div className="fw-800 text-sm">
                          {info.ico} {key} · {info.name}
                        </div>
                        <p className="text-xs muted" style={{ margin: '4px 0 0' }}>{info.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
