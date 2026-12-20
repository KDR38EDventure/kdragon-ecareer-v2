import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Pause,
  Pin,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Timer,
  X
} from 'lucide-react';
import { copyToClipboard } from '../lib/korean';
import { getLessonPadletUrl, getLessonSlideUrl, LESSONS, STAGES } from '../data/content';
import { useApp } from '../context/AppContext';

export function MindfulModal({ onClose }) {
  const [seconds, setSeconds] = useState(60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    if (seconds <= 0) {
      setRunning(false);
      return undefined;
    }
    const id = setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [running, seconds]);

  const elapsed = 60 - seconds;
  const cyclePos = elapsed % 12;
  const phase =
    seconds === 0
      ? '호흡 완료! 오늘의 배움을 편안하게 시작해요.'
      : cyclePos < 4
        ? '4초 동안 코로 깊게 들이마시기'
        : cyclePos < 8
          ? '4초 동안 부드럽게 머금기'
          : '4초 동안 입으로 천천히 내쉬기';

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="1분 마음챙김 호흡 루틴">
      <div className="modal-panel">
        <div className="flex-between" style={{ marginBottom: 14 }}>
          <div className="flex-wrap">
            <span className="pixel-tag">SEL ROUTINE</span>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
              1분 마음챙김 호흡 루틴
            </h2>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="닫기">
            <X size={16} />
          </button>
        </div>

        <div
          className="retro-card-soft"
          style={{
            textAlign: 'center',
            background: 'var(--green-soft)',
            borderColor: 'var(--green)',
            padding: 24
          }}
        >
          <img
            src="/brand/mascot_counsel.png"
            alt="KDRAGON 마음챙김 가이드"
            style={{ width: 104, height: 104, objectFit: 'contain', margin: '0 auto 10px' }}
          />
          <div
            style={{
              fontFamily: 'var(--font-pixel)',
              fontSize: '2.5rem',
              color: 'var(--green)',
              lineHeight: 1.1
            }}
          >
            {String(Math.floor(seconds / 60)).padStart(2, '0')}:
            {String(seconds % 60).padStart(2, '0')}
          </div>
          <p className="fw-800" style={{ fontSize: '1.08rem', margin: '12px 0 6px' }}>
            {phase}
          </p>
          <p className="text-sm muted" style={{ margin: 0 }}>
            4초 들숨 · 4초 머금기 · 4초 날숨 × 5회 — 실수해도 괜찮은 안전한 교실의 시작
          </p>
          <div className="progress-track" style={{ marginTop: 16 }}>
            <div className="progress-fill" style={{ width: `${((60 - seconds) / 60) * 100}%` }} />
          </div>
        </div>

        <div className="flex-wrap" style={{ justifyContent: 'center', marginTop: 16 }}>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              if (seconds === 0) {
                setSeconds(60);
                setRunning(true);
              } else {
                setRunning((r) => !r);
              }
            }}
          >
            {running ? <Pause size={16} /> : <Play size={16} />}
            {running ? '잠시 멈춤' : seconds === 0 ? '다시 시작' : '호흡 시작'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setRunning(false);
              setSeconds(60);
            }}
          >
            <RotateCcw size={16} />
            초기화
          </button>
        </div>
      </div>
    </div>
  );
}

const QR_TARGETS = [
  {
    id: 'student',
    label: '학생 워크스페이스',
    param: '?student',
    desc: '오늘의 수업·실습, 3단계 성찰 쓰기, 역량 진단, 상담 신청, 나의 성장 포트폴리오 5개 탭이 바로 열립니다.'
  },
  {
    id: 'parent',
    label: '학부모 상담실',
    param: '?parent',
    desc: '이커리어 수업 안내와 학부모 진로·창업 상담 신청 및 현황 조회 전용 화면이 열립니다.'
  },
  {
    id: 'about',
    label: '대외 소개·쇼케이스',
    param: '?about',
    desc: '권대륜 교사 전체 프로필, 이커리어 6단계×연구모형, 학생 수상작 쇼케이스, EDventure 커뮤니티가 열립니다.'
  },
  {
    id: 'teacher',
    label: '교사 수업 허브',
    param: '',
    desc: '32차시 전체 수업 허브, 실습 스튜디오, 특강·선물꾸러미, 교사 관제실 전체 화면이 열립니다.'
  }
];

export function QrModal({ onClose, onToast }) {
  const { activePinnedLessonId } = useApp();
  const [selected, setSelected] = useState('student');
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const pinnedLesson = activePinnedLessonId
    ? LESSONS.find((l) => l.id === activePinnedLessonId)
    : null;

  const target = QR_TARGETS.find((t) => t.id === selected) || QR_TARGETS[0];
  const studentQuery = pinnedLesson ? `?student&lesson=${pinnedLesson.id}` : '?student';
  const finalParam = selected === 'student' ? studentQuery : target.param;
  const fullUrl = `${window.location.origin}/${finalParam}`;

  useEffect(() => {
    QRCode.toDataURL(fullUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#241C18', light: '#FFFDF8' }
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(''));
  }, [fullUrl]);

  const handleCopy = async () => {
    await copyToClipboard(fullUrl);
    setCopied(true);
    onToast(`${target.label} 링크를 복사했습니다.`);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="역할별 수업 QR 코드">
      <div className="modal-panel">
        <div className="flex-between" style={{ marginBottom: 14 }}>
          <div className="flex-wrap">
            <span className="pixel-tag">QR SHARE</span>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
              역할별 바로 접속 QR 코드
            </h2>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="닫기">
            <X size={16} />
          </button>
        </div>

        <div className="flex-wrap" style={{ marginBottom: 16 }}>
          {QR_TARGETS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`subtab ${selected === item.id ? 'active' : ''}`}
              onClick={() => setSelected(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="retro-card-soft" style={{ textAlign: 'center', padding: 20 }}>
          {selected === 'student' && pinnedLesson && (
            <div className="badge badge-gold" style={{ marginBottom: 12, padding: '6px 12px' }}>
              <Pin size={13} /> 오늘 고정 수업 자동 연결: {pinnedLesson.code} · {pinnedLesson.title}
            </div>
          )}
          {qrUrl && (
            <img
              src={qrUrl}
              alt={`${target.label} QR 코드`}
              style={{
                width: 210,
                height: 210,
                margin: '0 auto 12px',
                border: '2px solid var(--border-ink)',
                borderRadius: 12,
                background: '#FFFDF8'
              }}
            />
          )}
          <div className="fw-800" style={{ fontSize: '1rem', marginBottom: 6 }}>
            {target.label}
          </div>
          <p className="text-sm muted" style={{ margin: '0 0 12px' }}>
            {target.desc}
          </p>
          <div
            style={{
              padding: '8px 12px',
              background: 'var(--bg-sand)',
              borderRadius: 8,
              fontSize: '0.82rem',
              wordBreak: 'break-all',
              marginBottom: 12
            }}
          >
            {fullUrl}
          </div>
          <button type="button" className="btn btn-crimson btn-sm" onClick={handleCopy}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? '복사 완료' : '접속 링크 복사'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function LessonLinkEditModal({ lesson, classKey, onClose }) {
  const { classroomConfig, saveLessonLinkOverride } = useApp();
  const [slideUrl, setSlideUrl] = useState(
    classroomConfig.lessonSlides?.[lesson.id] ?? getLessonSlideUrl(lesson)
  );
  const [padletUrl, setPadletUrl] = useState(
    classroomConfig.lessonPadlets?.[lesson.id] ?? getLessonPadletUrl(lesson, classKey)
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const ok = await saveLessonLinkOverride(lesson.id, slideUrl, padletUrl);
      if (ok) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="차시 링크 간편 편집">
      <form className="modal-panel stack-md" onSubmit={handleSave}>
        <div className="flex-between">
          <div className="flex-wrap">
            <span className="pixel-tag">INLINE EDIT</span>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>
              {lesson.code} 슬라이드 · Padlet 링크 수정
            </h2>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="닫기">
            <X size={16} />
          </button>
        </div>

        <p className="text-sm muted" style={{ margin: 0 }}>
          새 학년도 자료나 학급별 전용 링크를 코드 수정 없이 바로 반영할 수 있습니다. (비워두면 기본 링크로 복원)
        </p>

        <div className="field">
          <label htmlFor="edit-slide-url">Canva 슬라이드 URL (https://...)</label>
          <input
            id="edit-slide-url"
            type="url"
            className="input"
            placeholder="https://www.canva.com/design/..."
            value={slideUrl}
            onChange={(e) => setSlideUrl(e.target.value)}
            maxLength={2048}
          />
        </div>

        <div className="field">
          <label htmlFor="edit-padlet-url">Padlet 보드 URL (https://...)</label>
          <input
            id="edit-padlet-url"
            type="url"
            className="input"
            placeholder="https://padlet.com/..."
            value={padletUrl}
            onChange={(e) => setPadletUrl(e.target.value)}
            maxLength={2048}
          />
        </div>

        <div className="flex-wrap">
          <button type="submit" className="btn btn-crimson" disabled={saving}>
            <Save size={15} /> {saving ? '저장 중...' : '링크 저장하기'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setSlideUrl('');
              setPadletUrl('');
            }}
          >
            <Link2 size={15} /> 기본 링크로 초기화
          </button>
        </div>
      </form>
    </div>
  );
}

export function LessonDetailModal({ lesson, mode, classKey, onClose, onToast }) {
  const { classroomConfig } = useApp();
  const [timerSec, setTimerSec] = useState(300);
  const [timerOn, setTimerOn] = useState(false);

  useEffect(() => {
    if (!timerOn) return undefined;
    if (timerSec <= 0) {
      setTimerOn(false);
      return undefined;
    }
    const id = setInterval(() => setTimerSec((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [timerOn, timerSec]);

  if (!lesson) return null;

  const stageObj = STAGES.find((s) => s.code === lesson.stage) || STAGES[0];
  const slideUrl = classroomConfig.lessonSlides?.[lesson.id] || getLessonSlideUrl(lesson);
  const padletUrl = classroomConfig.lessonPadlets?.[lesson.id] || getLessonPadletUrl(lesson, classKey);

  const copyWorksheet = async () => {
    const text = `[${lesson.code}] ${lesson.title}\n\n■ 학습목표\n${lesson.goal}\n\n■ 1분 마음챙김\n${lesson.mindfulPrompt}\n\n■ 학생 활동 과제\n${lesson.wsTask}\n\n■ 교사 예시답안\n${lesson.wsAnswer}`;
    await copyToClipboard(text);
    onToast('활동지 내용을 한글(HWP) 붙여넣기용으로 복사했습니다.');
  };

  const copyPlan = async () => {
    const text = `[45분 교수·학습 과정안] ${lesson.code} · ${lesson.title}\n- 단계/SEL: ${lesson.stage} ${lesson.stageName} / ${lesson.sel}\n- 학습목표: ${lesson.goal}\n\n1. 도입 (10분): ${lesson.planIntro}\n2. 전개 (28분): ${lesson.planMain}\n3. 정리 (7분): ${lesson.planWrap}`;
    await copyToClipboard(text);
    onToast('45분 교수·학습 과정안을 복사했습니다.');
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`${lesson.code} 수업 자료`}>
      <div className={`modal-panel ${mode === 'board' ? 'modal-panel-wide' : ''}`}>
        <div className="flex-between" style={{ marginBottom: 14 }}>
          <div className="flex-wrap">
            <span className="badge badge-ink">{lesson.code}</span>
            <span className="badge badge-crimson">
              {lesson.stage} · {lesson.stageName}
            </span>
            <span className="badge badge-green">SEL · {lesson.sel}</span>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="닫기">
            <X size={16} />
          </button>
        </div>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: mode === 'board' ? '1.65rem' : '1.3rem', margin: '0 0 14px' }}>
          {lesson.title}
        </h2>

        {mode === 'worksheet' && (
          <div className="stack-md">
            <div className="retro-card-soft">
              <div className="fw-800 text-sm" style={{ color: 'var(--crimson)', marginBottom: 4 }}>
                학습목표
              </div>
              <p style={{ margin: 0 }}>{lesson.goal}</p>
            </div>
            <div className="lesson-mindful">
              <strong>1분 마음챙김 멘트:</strong> {lesson.mindfulPrompt}
            </div>
            <div className="retro-card-soft" style={{ borderColor: 'var(--green)' }}>
              <div className="fw-800 text-sm" style={{ color: 'var(--green)', marginBottom: 6 }}>
                학생 활동지 핵심 과제
              </div>
              <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{lesson.wsTask}</p>
            </div>
            <div className="retro-card-soft" style={{ background: 'var(--bg-sand)' }}>
              <div className="fw-800 text-sm" style={{ color: 'var(--blue)', marginBottom: 6 }}>
                교사 가이드 & 예시 답안
              </div>
              <p className="text-sm" style={{ margin: 0, whiteSpace: 'pre-line' }}>
                {lesson.wsAnswer}
              </p>
            </div>
            <div className="flex-wrap">
              <button type="button" className="btn btn-crimson" onClick={copyWorksheet}>
                <Copy size={15} /> 활동지 HWP 복사용 텍스트 복사
              </button>
              <a href={slideUrl} target="_blank" rel="noopener noreferrer" className="btn">
                <ExternalLink size={15} /> Canva 슬라이드 열기
              </a>
            </div>
          </div>
        )}

        {mode === 'plan' && (
          <div className="stack-md">
            <div className="retro-card-soft">
              <div className="fw-800 text-sm" style={{ color: 'var(--crimson)', marginBottom: 4 }}>
                학습목표
              </div>
              <p style={{ margin: 0 }}>{lesson.goal}</p>
            </div>
            <div className="grid-3">
              <div className="retro-card-soft" style={{ background: 'var(--gold-soft)' }}>
                <span className="pixel-tag">INTRO · 10M</span>
                <h3 style={{ fontSize: '1rem', margin: '8px 0 6px' }}>도입</h3>
                <p className="text-sm" style={{ margin: 0 }}>{lesson.planIntro}</p>
              </div>
              <div className="retro-card-soft" style={{ background: 'var(--green-soft)' }}>
                <span className="pixel-tag">MAIN · 28M</span>
                <h3 style={{ fontSize: '1rem', margin: '8px 0 6px' }}>전개</h3>
                <p className="text-sm" style={{ margin: 0 }}>{lesson.planMain}</p>
              </div>
              <div className="retro-card-soft" style={{ background: 'var(--blue-soft)' }}>
                <span className="pixel-tag">WRAP · 7M</span>
                <h3 style={{ fontSize: '1rem', margin: '8px 0 6px' }}>정리</h3>
                <p className="text-sm" style={{ margin: 0 }}>{lesson.planWrap}</p>
              </div>
            </div>
            <button type="button" className="btn btn-crimson" onClick={copyPlan}>
              <Copy size={15} /> 45분 지도안 텍스트 복사
            </button>
          </div>
        )}

        {mode === 'gem' && (
          <div className="stack-md">
            <div className="coach-bubble">
              <img src="/brand/mascot_coach.png" alt="KDRAGON AI 발문 코치 마스코트" className="coach-avatar" style={{ width: 68, height: 68 }} />
              <div>
                <div className="fw-800" style={{ color: 'var(--crimson)' }}>
                  {stageObj.gemName} (Human-in-the-loop)
                </div>
                <p className="text-sm muted" style={{ margin: '4px 0 0' }}>
                  AI는 정답을 대신 써주지 않고, 학생이 스스로 생각할 수 있도록 발문만 던집니다.
                </p>
              </div>
            </div>
            <div className="retro-card-soft">
              <div className="fw-800 text-sm" style={{ marginBottom: 6 }}>학생용 시작 질문</div>
              <p className="text-sm" style={{ margin: 0 }}>{stageObj.gemStudentPrompt}</p>
            </div>
            <div className="retro-card-soft" style={{ background: 'var(--bg-sand)' }}>
              <div className="fw-800 text-sm" style={{ marginBottom: 6 }}>교사 참고용 시스템 지침</div>
              <p className="text-sm muted" style={{ margin: 0 }}>{stageObj.gemSystemInstruction}</p>
            </div>
            <div className="flex-wrap">
              <button
                type="button"
                className="btn btn-gold"
                onClick={async () => {
                  await copyToClipboard(stageObj.gemStudentPrompt);
                  onToast('학생 시작 질문을 복사했습니다.');
                }}
              >
                <Copy size={15} /> 시작 질문 복사
              </button>
              <a
                href={stageObj.gemUrl || 'https://gemini.google.com/'}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-blue"
              >
                <Sparkles size={15} /> Gemini에서 열기
              </a>
            </div>
          </div>
        )}

        {mode === 'board' && (
          <div className="stack-md">
            <div
              className="retro-card"
              style={{
                background: '#172420',
                color: '#FAF6EE',
                borderColor: '#D49A32',
                padding: 28
              }}
            >
              <div className="flex-between" style={{ marginBottom: 14 }}>
                <span className="pixel-tag" style={{ background: '#D49A32', color: '#241C18' }}>
                  CHALKBOARD LESSON MODE
                </span>
                <div className="flex-wrap">
                  <span style={{ fontFamily: 'var(--font-pixel)', fontSize: '1.25rem', color: '#F0C25B' }}>
                    {String(Math.floor(timerSec / 60)).padStart(2, '0')}:
                    {String(timerSec % 60).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={() => setTimerOn((v) => !v)}
                  >
                    <Timer size={14} /> {timerOn ? '정지' : '5분 타이머'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setTimerOn(false);
                      setTimerSec(300);
                    }}
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
              </div>

              <div style={{ fontSize: '1.15rem', color: '#F0C25B', fontWeight: 700, marginBottom: 8 }}>
                오늘의 학습목표
              </div>
              <p style={{ fontSize: '1.35rem', fontWeight: 800, lineHeight: 1.45, margin: '0 0 18px' }}>
                {lesson.goal}
              </p>

              <div
                style={{
                  background: 'rgba(255,253,248,0.08)',
                  border: '1.5px dashed #F0C25B',
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 16
                }}
              >
                <div style={{ fontSize: '0.9rem', color: '#3CD09F', fontWeight: 700, marginBottom: 4 }}>
                  1분 마음챙김
                </div>
                <div style={{ fontSize: '1.08rem' }}>{lesson.mindfulPrompt}</div>
              </div>

              <div
                style={{
                  background: 'rgba(255,253,248,0.1)',
                  borderRadius: 12,
                  padding: 16
                }}
              >
                <div style={{ fontSize: '0.9rem', color: '#F0C25B', fontWeight: 700, marginBottom: 4 }}>
                  오늘의 활동 미션
                </div>
                <div style={{ fontSize: '1.12rem', whiteSpace: 'pre-line' }}>{lesson.wsTask}</div>
              </div>
            </div>

            <div className="flex-wrap">
              <a href={slideUrl} target="_blank" rel="noopener noreferrer" className="btn btn-crimson">
                <ExternalLink size={15} /> Canva 슬라이드
              </a>
              <a href={padletUrl} target="_blank" rel="noopener noreferrer" className="btn btn-green">
                <ExternalLink size={15} /> 학급 Padlet 보드
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
