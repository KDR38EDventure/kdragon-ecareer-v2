import React from 'react';
import {
  BookOpen,
  Compass,
  GraduationCap,
  HeartHandshake,
  LogIn,
  LogOut,
  Moon,
  QrCode,
  ShieldCheck,
  Sparkles,
  Sun,
  Wind
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const ROLES = [
  { id: 'teacher', label: '교사 수업 허브', icon: BookOpen, desc: '32차시·실습·관제실' },
  { id: 'student', label: '학생 워크스페이스', icon: GraduationCap, desc: '실습·성찰·포트폴리오' },
  { id: 'parent', label: '학부모 상담실', icon: HeartHandshake, desc: '수업 안내·상담 신청' },
  { id: 'about', label: '소개 · 연구 · 쇼케이스', icon: Compass, desc: '프로필·모형·수상작' }
];

export default function Header({ onOpenMindful, onOpenQr }) {
  const {
    role,
    setRole,
    boardDark,
    toggleBoardDark,
    user,
    isTeacher,
    signIn,
    signOut,
    authFallback,
    standaloneUrl
  } = useApp();

  return (
    <header className="site-header no-print">
      <div className="top-ribbon" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="container">
        <div className="header-row">
          <a
            href="#top"
            className="brand-lockup"
            onClick={(e) => {
              e.preventDefault();
              setRole('teacher');
            }}
          >
            <img
              src="/brand/master_emblem.png"
              alt="KDRAGON EDUCATION 마스코트 엠블럼"
              className="brand-emblem"
            />
            <div className="brand-titles">
              <div className="brand-title-line">
                <span className="brand-name">KDRAGON E-Career Lab</span>
                <span className="pixel-tag">V2.0</span>
              </div>
              <div className="brand-sub">
                이커리어 6단계 × SEL · 연간 32차시 진로·기업가정신 통합 플랫폼
              </div>
            </div>
          </a>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-green btn-sm"
              onClick={onOpenMindful}
              aria-label="1분 마음챙김 호흡 루틴 열기"
            >
              <Wind size={16} />
              <span className="hide-mobile">1분 마음챙김</span>
            </button>

            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={onOpenQr}
              aria-label="역할별 수업 QR 코드 열기"
            >
              <QrCode size={16} />
              <span className="hide-mobile">수업 QR</span>
            </button>

            <button
              type="button"
              className="btn btn-sm"
              onClick={toggleBoardDark}
              aria-pressed={boardDark}
              aria-label="칠판모드 전환"
            >
              {boardDark ? <Sun size={16} /> : <Moon size={16} />}
              <span className="hide-mobile">{boardDark ? '밝은 레트로' : '칠판모드'}</span>
            </button>

            {user ? (
              <button
                type="button"
                className={`btn btn-sm ${isTeacher ? 'btn-crimson' : 'btn-blue'}`}
                onClick={signOut}
                title={`${user.email} 로그아웃`}
              >
                {isTeacher ? <ShieldCheck size={16} /> : <LogOut size={16} />}
                <span className="hide-mobile">
                  {isTeacher ? '교사 인증됨' : user.displayName?.slice(0, 6) || '내 계정'} · 로그아웃
                </span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-crimson btn-sm"
                onClick={signIn}
              >
                <LogIn size={16} />
                <span className="hide-mobile">Google 로그인</span>
              </button>
            )}
          </div>
        </div>

        {authFallback && !user && (
          <div
            role="alert"
            style={{
              marginBottom: 10,
              padding: '8px 12px',
              borderRadius: 10,
              border: '2px solid var(--crimson)',
              background: 'var(--crimson-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              fontSize: '0.84rem'
            }}
          >
            <span>브라우저 팝업이 제한된 환경입니다. 새 창에서 Google 로그인을 진행해 주세요.</span>
            <a
              href={standaloneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-crimson btn-sm"
            >
              Open in Browser to Sign In
            </a>
          </div>
        )}
      </div>

      <div className="role-bar-wrap">
        <div className="container">
          <nav className="role-bar" aria-label="사용자 역할 선택">
            <div className="role-tabs" role="tablist">
              {ROLES.map((item) => {
                const Icon = item.icon;
                const active = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-role={item.id}
                    className={`role-tab ${active ? 'active' : ''}`}
                    onClick={() => setRole(item.id)}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="hide-mobile text-xs muted flex-wrap">
              <Sparkles size={14} style={{ color: 'var(--gold)' }} />
              <span>역할을 선택하면 꼭 필요한 기능만 깔끔하게 열립니다</span>
            </div>
          </nav>
        </div>
        <div className="scroll-fade-right" aria-hidden="true" />
      </div>
    </header>
  );
}
