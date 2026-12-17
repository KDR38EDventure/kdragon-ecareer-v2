import React, { useState } from 'react';
import { Award, Compass, Copy, ExternalLink, GraduationCap, Sparkles, Users } from 'lucide-react';
import {
  BIO_KITS,
  COMMUNITY_MEMBERS,
  COMMUNITY_OUTPUTS,
  FEATURED_SHOWCASES,
  LANG_VIEWS,
  LESSONS,
  ROADMAP,
  SHOWCASE_TIMELINE,
  STAGES,
  STUDENT_WORKS
} from '../data/content';
import { copyToClipboard } from '../lib/korean';
import { useApp } from '../context/AppContext';

const SEL_COLUMNS = ['자기인식', '자기관리', '사회적 인식', '관계 기술', '책임 있는 의사결정'];
const STAGE_VARS = { 1: ['X', 'W'], 2: ['X'], 3: ['X'], 4: ['X', 'W'], 5: ['M'], 6: ['Y'] };

export default function AboutView() {
  const { showToast } = useApp();
  const [tab, setTab] = useState('profile');
  const [langMode, setLangMode] = useState('school');
  const [bioKind, setBioKind] = useState('short');
  const [activeStage, setActiveStage] = useState(1);

  const stage = STAGES.find((s) => s.stageNum === activeStage) || STAGES[0];
  const activeVars = STAGE_VARS[activeStage] || [];
  const bioText = BIO_KITS[bioKind] || BIO_KITS.short;

  return (
    <div className="stack-lg">
      <div className="subnav-wrap" style={{ marginTop: 0 }}>
        <div className="subnav" role="tablist" aria-label="소개 및 연구 탭">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            className={`subtab ${tab === 'profile' ? 'active' : ''}`}
            onClick={() => setTab('profile')}
          >
            <GraduationCap size={15} /> 프로필 & 철학
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'map'}
            className={`subtab ${tab === 'map' ? 'active' : ''}`}
            onClick={() => setTab('map')}
          >
            <Compass size={15} /> 이커리어 6단계 × 연구모형
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'showcase'}
            className={`subtab ${tab === 'showcase' ? 'active' : ''}`}
            onClick={() => setTab('showcase')}
          >
            <Award size={15} /> 학생 쇼케이스 ({STUDENT_WORKS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'community'}
            className={`subtab ${tab === 'community' ? 'active' : ''}`}
            onClick={() => setTab('community')}
          >
            <Users size={15} /> EDventure 커뮤니티
          </button>
        </div>
      </div>

      {/* TAB 1: Profile & Philosophy (Balanced 3-column grid — NO tall empty void!) */}
      {tab === 'profile' && (
        <section className="stack-lg">
          <div className="retro-card stack-md" style={{ background: 'var(--gold-soft)' }}>
            <div className="flex-between">
              <div className="flex-wrap">
                <span className="pixel-tag">EDUCATIONAL PHILOSOPHY</span>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: 0 }}>
                  권대륜 (DR K) · KDRAGON EDUCATION
                </h1>
              </div>
              <div className="flex-wrap">
                <button
                  type="button"
                  className={`btn btn-sm ${langMode === 'school' ? 'btn-green' : ''}`}
                  onClick={() => setLangMode('school')}
                >
                  학교 현장의 언어
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${langMode === 'policy' ? 'btn-blue' : ''}`}
                  onClick={() => setLangMode('policy')}
                >
                  교육행정·정책 연구의 언어
                </button>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.96rem' }}>
              <strong style={{ color: langMode === 'school' ? 'var(--green)' : 'var(--blue)' }}>
                [{LANG_VIEWS[langMode].tag}]{' '}
              </strong>
              {LANG_VIEWS[langMode].text}
            </p>
          </div>

          <div className="profile-grid">
            <article className="retro-card stack-sm">
              <div className="flex-wrap">
                <img src="/brand/emblem_icon.png" alt="KDRAGON 심볼" style={{ width: 52, height: 52 }} />
                <div>
                  <span className="badge badge-crimson">교직 18년 · 미래진로부장</span>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', margin: '4px 0 0' }}>
                    권대륜 (DR K)
                  </h2>
                </div>
              </div>
              <ul className="text-sm stack-sm" style={{ paddingLeft: 18, margin: '8px 0 0' }}>
                <li>화성 장안여자중학교 미래진로부장 · 진로전담교사 (2026 2학년 학년부장 겸임)</li>
                <li>2008년 임용 이후 18년 농어촌 사립학교 현장 교육 실천</li>
                <li>청소년 비즈쿨 거점·운영학교(2024~) · 아산 티처프러너 6기 팀장</li>
                <li>이커리어 6단계 × CASEL SEL × Human-in-the-loop AI 진로수업 설계</li>
              </ul>
            </article>

            <article className="retro-card stack-sm">
              <span className="badge badge-blue">교육행정 박사과정</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', margin: '4px 0 0' }}>
                현장 실천과 정책 연구의 가교
              </h2>
              <ul className="text-sm stack-sm" style={{ paddingLeft: 18, margin: '8px 0 0' }}>
                <li>연구모형: 프로젝트 기반 기업가정신 교육(X) → 실수에 대한 건설적 태도(M) → 진로적응성(Y), 교사 지지(W) 조절된 매개모형</li>
                <li>핵심 화두: 소규모 학교에서 개인 영웅에 의존하지 않는 <strong>영웅 없는 조직문화(Hero-less Culture)</strong></li>
                <li>지역 연계: 화성 조암시장, 서부 해안 업사이클링, 농어촌 AI 물류 등 지역 문제 해결 교육과정</li>
              </ul>
            </article>

            {/* Balanced Copy Kit card (align-self: start via .profile-grid — no giant empty void!) */}
            <aside className="retro-card stack-sm" style={{ background: 'var(--bg-sand)' }}>
              <div className="flex-between">
                <span className="pixel-tag">BIO COPY KIT</span>
                <span className="text-xs muted">{bioText.length}자</span>
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', margin: '2px 0' }}>
                대외 소개문 원클릭 복사
              </h2>
              <div className="flex-wrap">
                {[
                  ['short', '250자 요약'],
                  ['talk', '강연·좌장용'],
                  ['hwp', 'HWP 개조식']
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`btn btn-sm ${bioKind === key ? 'btn-crimson' : ''}`}
                    onClick={() => setBioKind(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <textarea
                aria-label="대외 소개문 미리보기"
                className="textarea text-xs"
                rows={8}
                readOnly
                value={bioText}
              />
              <button
                type="button"
                className="btn btn-crimson btn-sm"
                onClick={async () => {
                  await copyToClipboard(bioText);
                  showToast('대외 소개문을 클립보드에 복사했습니다.');
                }}
              >
                <Copy size={14} /> 소개문 복사하기
              </button>
            </aside>
          </div>
        </section>
      )}

      {/* TAB 2: E-Career 6 Stages + Hayes PROCESS Model 7 + Matrix */}
      {tab === 'map' && (
        <section className="stack-lg">
          <div className="retro-card stack-md">
            <div className="flex-wrap">
              {STAGES.map((st) => (
                <button
                  key={st.stageNum}
                  type="button"
                  className={`btn btn-sm ${activeStage === st.stageNum ? 'btn-crimson' : ''}`}
                  onClick={() => setActiveStage(st.stageNum)}
                >
                  {st.code} · {st.name.split(' ')[0]}
                </button>
              ))}
            </div>

            <div className="grid-2" style={{ alignItems: 'start' }}>
              <div className="retro-card-soft stack-sm" style={{ background: 'var(--gold-soft)' }}>
                <div className="flex-wrap">
                  <span className="badge badge-ink">{stage.code}</span>
                  <span className="badge badge-green">SEL · {stage.selCompetency}</span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.22rem', margin: '4px 0' }}>
                  {stage.name}
                </h2>
                <p className="text-xs muted" style={{ margin: 0 }}>{stage.engName}</p>
                <p className="text-sm" style={{ margin: '6px 0 0' }}>
                  <strong>SEL 교실 활동:</strong> {stage.selActivity}
                </p>
                <p className="text-sm" style={{ margin: 0 }}>
                  <strong>이론 기반:</strong> {stage.theory}
                </p>
                <p className="text-sm" style={{ margin: 0 }}>
                  <strong>교사 발문:</strong> {stage.scaffolding}
                </p>
                <div className="flex-wrap" style={{ marginTop: 8 }}>
                  <span className="badge badge-blue">
                    <Sparkles size={13} /> {stage.gemName}
                  </span>
                </div>
              </div>

              {/* Bright Retro Inline SVG: Hayes PROCESS Macro Model 7 */}
              <div className="retro-card-soft stack-sm">
                <div className="flex-between">
                  <span className="fw-800 text-sm">박사 연구모형 · Hayes PROCESS Model 7</span>
                  <span className="text-xs muted">활성 변인: {activeVars.join(', ')}</span>
                </div>
                <svg
                  viewBox="0 0 560 245"
                  role="img"
                  aria-label="Hayes PROCESS Macro Model 7 조절된 매개모형 도식"
                  style={{ width: '100%', height: 'auto' }}
                >
                  <defs>
                    <marker id="retroArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#241C18" />
                    </marker>
                  </defs>
                  {/* X -> M -> Y & X -> Y */}
                  <line x1="158" y1="168" x2="218" y2="112" stroke="#241C18" strokeWidth="2.5" markerEnd="url(#retroArrow)" />
                  <line x1="342" y1="112" x2="402" y2="168" stroke="#241C18" strokeWidth="2.5" markerEnd="url(#retroArrow)" />
                  <line x1="168" y1="190" x2="394" y2="190" stroke="#8B0024" strokeWidth="2" strokeDasharray="6 4" markerEnd="url(#retroArrow)" />
                  {/* W -> X->M path */}
                  <line x1="120" y1="74" x2="188" y2="136" stroke="#D49A32" strokeWidth="2.5" markerEnd="url(#retroArrow)" />

                  {/* Node W */}
                  <rect x="26" y="18" width="170" height="56" rx="10" fill={activeVars.includes('W') ? '#FEF7E4' : '#FFFDF8'} stroke={activeVars.includes('W') ? '#D49A32' : '#241C18'} strokeWidth={activeVars.includes('W') ? '3' : '2'} />
                  <text x="111" y="41" textAnchor="middle" fontSize="11" fontWeight="800" fill="#8A5B06">W · 조절변인</text>
                  <text x="111" y="59" textAnchor="middle" fontSize="12" fontWeight="700" fill="#241C18">교사 지지 & SEL 안전기지</text>

                  {/* Node M */}
                  <rect x="200" y="76" width="160" height="58" rx="10" fill={activeVars.includes('M') ? '#EBF7F2' : '#FFFDF8'} stroke={activeVars.includes('M') ? '#006A4E' : '#241C18'} strokeWidth={activeVars.includes('M') ? '3' : '2'} />
                  <text x="280" y="99" textAnchor="middle" fontSize="11" fontWeight="800" fill="#006A4E">M · 매개변인</text>
                  <text x="280" y="118" textAnchor="middle" fontSize="12" fontWeight="700" fill="#241C18">실수에 대한 건설적 태도</text>

                  {/* Node X */}
                  <rect x="16" y="160" width="152" height="62" rx="10" fill={activeVars.includes('X') ? '#FCEEEF' : '#FFFDF8'} stroke={activeVars.includes('X') ? '#8B0024' : '#241C18'} strokeWidth={activeVars.includes('X') ? '3' : '2'} />
                  <text x="92" y="184" textAnchor="middle" fontSize="11" fontWeight="800" fill="#8B0024">X · 독립변인</text>
                  <text x="92" y="204" textAnchor="middle" fontSize="12" fontWeight="700" fill="#241C18">이커리어 기업가정신 교육</text>

                  {/* Node Y */}
                  <rect x="394" y="160" width="150" height="62" rx="10" fill={activeVars.includes('Y') ? '#EDF2FC' : '#FFFDF8'} stroke={activeVars.includes('Y') ? '#1E3A8A' : '#241C18'} strokeWidth={activeVars.includes('Y') ? '3' : '2'} />
                  <text x="469" y="184" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1E3A8A">Y · 종속변인</text>
                  <text x="469" y="204" textAnchor="middle" fontSize="12" fontWeight="700" fill="#241C18">중학생 진로적응성</text>
                </svg>
              </div>
            </div>
          </div>

          <div className="retro-table-wrap">
            <table className="retro-table">
              <thead>
                <tr>
                  <th>단계</th>
                  {SEL_COLUMNS.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                  <th>합계</th>
                </tr>
              </thead>
              <tbody>
                {STAGES.map((st) => {
                  const stageLessons = LESSONS.filter((l) => l.stage === st.code);
                  return (
                    <tr key={st.code}>
                      <td className="fw-800">{st.code} · {st.name.split(' ')[0]}</td>
                      {SEL_COLUMNS.map((col) => {
                        const count = stageLessons.filter((l) => l.sel === col).length;
                        return <td key={col}>{count > 0 ? `${count}차시` : '—'}</td>;
                      })}
                      <td className="fw-800" style={{ color: 'var(--crimson)' }}>{stageLessons.length}차시</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: Student Showcase with Bright Retro Illustrations (Zero placeholders!) */}
      {tab === 'showcase' && (
        <section className="stack-lg">
          <div className="section-head">
            <div>
              <span className="pixel-tag">STUDENT DEMO DAY</span>
              <h2 className="section-title">학생 대표 수상작 & 프로젝트 쇼케이스</h2>
              <p className="section-desc">
                교실에서 시작된 작은 관찰이 시제품과 데모데이 발표로 이어진 학생들의 도전 기록입니다.
              </p>
            </div>
          </div>

          <div className="grid-3">
            {FEATURED_SHOWCASES.map((item) => (
              <article key={item.id} className="retro-card stack-sm">
                <img src={item.image} alt={item.title} className="showcase-thumb" />
                <div className="flex-between">
                  <span className="badge badge-crimson">{item.stageTag}</span>
                  <span className="text-xs muted">{item.period}</span>
                </div>
                <h3 style={{ margin: '4px 0', fontSize: '1.08rem' }}>{item.title}</h3>
                <div className="text-xs fw-700" style={{ color: 'var(--green)' }}>{item.badge}</div>
                <p className="text-sm muted" style={{ margin: 0 }}>{item.desc}</p>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-gold"
                    style={{ marginTop: 'auto' }}
                  >
                    <ExternalLink size={14} /> 발표 자료 보기
                  </a>
                )}
              </article>
            ))}
          </div>

          <div className="retro-card stack-md">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', margin: 0 }}>
              한눈에 보는 연간 프로젝트 타임라인
            </h3>
            <div className="grid-4">
              {SHOWCASE_TIMELINE.map((ev) => (
                <div key={ev.title} className="retro-card-soft stack-sm" style={{ background: 'var(--bg-sand)' }}>
                  <span className="pixel-tag">{ev.period}</span>
                  <div className="fw-800 text-sm">{ev.title}</div>
                  <p className="text-xs muted" style={{ margin: 0 }}>{ev.detail}</p>
                  {ev.url && (
                    <a href={ev.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ marginTop: 'auto' }}>
                      <ExternalLink size={13} /> 아카이브
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="retro-card stack-md">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', margin: 0 }}>
              학생 팀 발표 덱 아카이브 ({STUDENT_WORKS.length}팀)
            </h3>
            <div className="grid-3">
              {STUDENT_WORKS.map((w) => (
                <div key={w.id} className="retro-card-soft stack-sm">
                  <span className="badge badge-blue">{w.stageTag}</span>
                  <div className="fw-800">{w.title}</div>
                  <div className="text-xs muted">{w.by}</div>
                  {w.url && (
                    <a href={w.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ marginTop: 'auto' }}>
                      <ExternalLink size={13} /> Canva 발표 덱
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: Asan Teacherpreneur EDventure Community */}
      {tab === 'community' && (
        <section className="stack-lg">
          <div className="retro-banner" style={{ boxShadow: '6px 6px 0 var(--green)' }}>
            <span className="pixel-tag">ASAN TEACHERPRENEUR</span>
            <h2 className="hero-title" style={{ fontSize: '1.65rem' }}>
              교사 창업가정신 연구 공동체 · EDventure
            </h2>
            <p className="hero-lead" style={{ marginBottom: 0 }}>
              전국 중·고등학교 교사들이 함께 모여 기업가정신 수업 패키지, AER 기반 케이스 스터디, 현장 중심 교구와 연수 모델을 개발·공유합니다.
            </p>
          </div>

          <div className="grid-4">
            {COMMUNITY_OUTPUTS.map(([id, title, sub]) => (
              <div key={id} className="retro-card stack-sm" style={{ background: 'var(--gold-soft)' }}>
                <span className="pixel-tag">DELIVERABLE</span>
                <div className="fw-800">{title}</div>
                <p className="text-xs muted" style={{ margin: 0 }}>{sub}</p>
              </div>
            ))}
          </div>

          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="retro-card stack-sm">
              <h3 style={{ margin: 0, fontSize: '1.08rem' }}>연간 7회차 연구 로드맵</h3>
              {ROADMAP.map((r, i) => (
                <div key={`${r.d}-${i}`} className="retro-card-soft flex-between" style={{ padding: 12 }}>
                  <div>
                    <span className="badge badge-crimson" style={{ marginRight: 6 }}>{r.tag}</span>
                    <strong className="text-sm">{r.t}</strong>
                  </div>
                  <span className="text-xs muted">{r.d} · {r.p}</span>
                </div>
              ))}
            </div>

            <div className="retro-card stack-sm">
              <h3 style={{ margin: 0, fontSize: '1.08rem' }}>참여 교사 ({COMMUNITY_MEMBERS.length}명)</h3>
              <div className="grid-2">
                {COMMUNITY_MEMBERS.map((m) => (
                  <div key={m.n} className="retro-card-soft" style={{ padding: 12 }}>
                    <div className="fw-800">{m.n} <span className="badge badge-gold">{m.g}</span></div>
                    <div className="text-xs fw-700" style={{ color: 'var(--green)', marginTop: 4 }}>{m.r}</div>
                    <div className="text-xs muted">{m.s}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
