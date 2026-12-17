import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Compass,
  Copy,
  ExternalLink,
  Globe,
  GraduationCap,
  Mic,
  Sparkles,
  Users
} from 'lucide-react';
import {
  BIO_KITS,
  COMMUNITY_MEMBERS,
  COMMUNITY_OUTPUTS,
  FEATURED_SHOWCASES,
  LANG_VIEWS,
  LESSONS,
  PERSPECTIVES,
  ROADMAP,
  SHOWCASE_TIMELINE,
  STAGES,
  STUDENT_WORKS
} from '../data/content';
import { copyToClipboard } from '../lib/korean';
import { useApp } from '../context/AppContext';

const SEL_COLUMNS = ['자기인식', '자기관리', '사회적 인식', '관계 기술', '책임 있는 의사결정'];
const STAGE_VARS = { 1: ['X', 'W'], 2: ['X'], 3: ['X'], 4: ['X', 'W'], 5: ['M'], 6: ['Y'] };

const CAREER_TIMELINE = [
  { period: '2023.03 ~ 현재', org: '화성 장안여자중학교', role: '미래진로부장 · 진로전담교사 (2026 2학년 학년부장 겸임)' },
  { period: '2010.03 ~ 2023.02', org: '화성 삼괴고등학교', role: '체육교사 · 학생안전부장 (2019.03 ~ 2023.02)' },
  { period: '2008.03 ~ 2010.02', org: '화성 장안여자중학교', role: '초임 임용 · 농어촌 사립학교 현장 교육 시작 (교직 18년 무휴직)' }
];

const HUB_ROLES = [
  '장안여중 청소년 비즈쿨 총괄 운영 (2024~ / 학교 비즈쿨 2016년 시작)',
  '아산 유스프러너 지역거점학교 운영 (거점 지정 2022~ / 2024~ 담당)',
  '경기 창업체험 거점학교 운영 (2026)',
  '중등 1급 정교사(체육) · 중등 2급 정교사(진로진학상담)'
];

const EDUCATION_RESEARCH = [
  { tag: '박사과정', title: '성균관대학교 대학원 교육행정전공 박사과정 (2026.09~ · 지도교수 배상훈)' },
  { tag: '석사(진로)', title: '아주대학교 교육대학원 진로진학상담전공 석사 (2025.08) — 「중학생 대상 디자인씽킹 기반 기업가정신 프로그램 개발」' },
  { tag: '석사(체육)', title: '경희대학교 교육대학원 체육교육전공 석사 (2012.02) — 「고등학생들의 학교스포츠클럽 참여가 학교생활만족도에 미치는 영향」' },
  { tag: '학사', title: '경희대학교 태권도학과 · 스포츠경영 복수전공 학사 (2008.02)' },
  { tag: '정책연구', title: '세종특별자치시교육청 정책연구 외부 공동연구원 (1급 정교사 자격연수 후속 체계 분석, 2026.10~12)' },
  { tag: '학술연구', title: '2026-2학기 KCI 투고 연구 2건: 중학생 창업교육 참여와 기업가정신 인식(진로교육현황조사 2차 분석) · 대학 지역사회 참여 교육프로그램 질적 내용분석' },
  { tag: '공동저술', title: '아산 티처프러너 6기 커리큘럼 가이드북 「세상을 바꿀 꿈, 돈키호테처럼」(2024.12) · 경기중등진로교육연구회 창업 수업자료 공동 집필' }
];

const AWARDS = [
  { year: '2026.12', title: '경기도교육감 표창' },
  { year: '2026.09', title: '비즈쿨협의회장 상장 (2024.11 표창 포함 2회)' },
  { year: '2025.10', title: '중소벤처기업부장관 표창' },
  { year: '2025.09', title: '화성오산교육지원청 교육장 표창' },
  { year: '2025.07', title: '화성시사회적경제지원센터장 표창' },
  { year: '2024.12', title: '아산 티처프러너 6기 최우수상' },
  { year: '2013.12', title: '경기도교육감 표창 (생활인권 및 학교폭력예방교육 활성화)' }
];

const COMMITTEES = [
  '전국 비즈쿨 협의회 청소년 기업가정신 교과활성화 TF팀 위원 (2025~2026)',
  '화성오산교육지원청 창업교육 활성화 TF팀 · 공유학교 지역거버넌스 TF팀 위원 (2026)',
  '경기진로진학상담교사협의회 사무국 위원 (2026)',
  '화성시인재육성재단 중고등 AI 디지털 교육 운영자문위원 · 우정청소년문화의집 운영위원 (2026)',
  'AI 디지털 기반 교육 혁신 선도교사 (2025~2026) · 사회정서교육(SEL) 선도교사 (2026)',
  '아산 티처프러너 6기 (2024) · 커뮤니티 EDventure 시즌2 팀장 (2026.05~11)'
];

const LECTURES_2026 = [
  { date: '2026.12.12', title: '화성시인재육성재단 사회참여 동아리 우수사례 발표회 (교사·학생 공동 발표, 50명)' },
  { date: '2026.11.03~04', title: '2026 청소년비즈쿨 페스티벌 교육 포럼 · 꿈틀 타운홀 토크 콘서트 좌장' },
  { date: '2026.09.05~06', title: '화성 다가치 공유학교 글로벌 창업캠프 보조강사 (12시간)' },
  { date: '2026.08.06', title: '청소년 기업가정신 교과목 직무연수 강의 — 백워드 디자인씽킹 기반 교육과정 설계 및 운영' },
  { date: '2026.07.30', title: '전국 청소년비즈쿨 교원 워크숍 중학교 우수 운영 사례 발표' },
  { date: '2026.01.20~25', title: '[국외연수] 2025년 청소년비즈쿨 성과우수자 해외연수 (호주 시드니 · 창업진흥원)' }
];

const MASCOT_GALLERY = [
  { src: '/brand/mascot_teacher.png', name: '수업 가이드 DR K', where: '교사 수업 허브 · 32차시 안내' },
  { src: '/brand/mascot_coach.png', name: '발문 코치 KDRAGON', where: '실습 스튜디오 · AI 발문 코치' },
  { src: '/brand/mascot_counsel.png', name: '마음돌봄 KDRAGON', where: '학부모 상담실 · 1분 마음챙김' },
  { src: '/brand/mascot_cheer.png', name: '성장 응원 KDRAGON', where: '학생 성장 포트폴리오 · 역량 스탬프' }
];

export default function AboutView() {
  const { showToast, isTeacher, classroomConfig, saveShowcaseOverride } = useApp();
  const [tab, setTab] = useState('profile');
  const [profileSection, setProfileSection] = useState('career');
  const [langMode, setLangMode] = useState('school');
  const [bioKind, setBioKind] = useState('short');
  const [pvIdx, setPvIdx] = useState(0);
  const [activeStage, setActiveStage] = useState(1);
  const [editingShowcaseId, setEditingShowcaseId] = useState(null);
  const [scImgDraft, setScImgDraft] = useState('');
  const [scDeckDraft, setScDeckDraft] = useState('');
  const [savingSc, setSavingSc] = useState(false);

  const stage = STAGES.find((s) => s.stageNum === activeStage) || STAGES[0];
  const activeVars = STAGE_VARS[activeStage] || [];
  const bioText = BIO_KITS[bioKind] || BIO_KITS.short;
  const activePv = PERSPECTIVES[pvIdx] || PERSPECTIVES[0];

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
            <GraduationCap size={15} /> 권대륜(DR K) 소개 & 철학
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

      {/* TAB 1: Full Rich Director Profile & KDRAGON Brand Identity */}
      {tab === 'profile' && (
        <section className="stack-lg">
          {/* Proud Director Hero Card */}
          <div className="retro-banner">
            <div className="hero-grid">
              <div>
                <div className="flex-wrap" style={{ marginBottom: 8 }}>
                  <span className="pixel-tag">DIRECTOR PROFILE</span>
                  <span className="badge badge-crimson">교직 18년 · 무휴직</span>
                  <span className="badge badge-blue">성균관대 교육행정 박사과정</span>
                </div>
                <h1 className="hero-title" style={{ marginBottom: 6 }}>
                  권대륜 (DR K)
                </h1>
                <p className="fw-700" style={{ color: 'var(--crimson)', margin: '0 0 10px', fontSize: '0.98rem' }}>
                  화성 장안여자중학교 미래진로부장 · 진로전담교사 (2026 2학년 학년부장 겸임)
                </p>
                <p className="hero-lead" style={{ marginBottom: 14 }}>
                  “정답은 없습니다. 다만 관찰과 근거 없는 주장은 받지 않습니다.”<br />
                  체육교사 18년의 현장 감각과 진로·교육행정 박사 연구를 결합해, 농어촌 작은 학교에서도
                  <strong> 영웅 없는 지속가능한 조직문화(Hero-less Culture)</strong>와 학생 주도 기업가정신 교육을 실천합니다.
                </p>

                <div className="grid-4">
                  <div className="retro-card-soft" style={{ padding: 10, background: 'var(--bg-card)' }}>
                    <div className="text-xs muted fw-700">교직 경력</div>
                    <div className="fw-800" style={{ color: 'var(--crimson)', fontSize: '1.08rem' }}>18년 무휴직</div>
                  </div>
                  <div className="retro-card-soft" style={{ padding: 10, background: 'var(--bg-card)' }}>
                    <div className="text-xs muted fw-700">주요 표창</div>
                    <div className="fw-800" style={{ color: 'var(--gold)', fontSize: '1.08rem' }}>7회 (장관·교육감)</div>
                  </div>
                  <div className="retro-card-soft" style={{ padding: 10, background: 'var(--bg-card)' }}>
                    <div className="text-xs muted fw-700">2026 강의·좌장</div>
                    <div className="fw-800" style={{ color: 'var(--green)', fontSize: '1.08rem' }}>11건 · 628명</div>
                  </div>
                  <div className="retro-card-soft" style={{ padding: 10, background: 'var(--bg-card)' }}>
                    <div className="text-xs muted fw-700">거점학교</div>
                    <div className="fw-800" style={{ color: 'var(--blue)', fontSize: '1.08rem' }}>비즈쿨·유스프러너</div>
                  </div>
                </div>
              </div>

              <div className="mascot-stage">
                <img src="/brand/mascot_teacher.png" alt="KDRAGON 교사 마스코트" style={{ width: 165 }} />
                <div className="fw-800 text-sm">KDRAGON EDUCATION 대표 디렉터</div>
                <div className="text-xs muted" style={{ marginTop: 4 }}>
                  이커리어 6단계 × CASEL SEL × AI 발문 코치
                </div>
              </div>
            </div>
          </div>

          {/* Language Perspective Toggle */}
          <div className="retro-card stack-sm" style={{ background: 'var(--gold-soft)' }}>
            <div className="flex-between">
              <div className="fw-800">두 가지 언어로 읽는 DR K의 교육</div>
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
            <p style={{ margin: 0, fontSize: '0.94rem' }}>
              <strong style={{ color: langMode === 'school' ? 'var(--green)' : 'var(--blue)' }}>
                [{LANG_VIEWS[langMode].tag}]{' '}
              </strong>
              {LANG_VIEWS[langMode].text}
            </p>
          </div>

          {/* Full Detailed Credentials (Easy-to-Scan Tabs + Balanced Bio Copy Kit on the Right) */}
          <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.55fr) minmax(0, 0.95fr)', alignItems: 'start' }}>
            <div className="retro-card stack-md">
              <div className="flex-wrap" role="tablist" aria-label="프로필 상세 카테고리">
                <button
                  type="button"
                  role="tab"
                  aria-selected={profileSection === 'career'}
                  className={`btn btn-sm ${profileSection === 'career' ? 'btn-crimson' : ''}`}
                  onClick={() => setProfileSection('career')}
                >
                  <Briefcase size={14} /> 경력 · 거점학교
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={profileSection === 'research'}
                  className={`btn btn-sm ${profileSection === 'research' ? 'btn-blue' : ''}`}
                  onClick={() => setProfileSection('research')}
                >
                  <BookOpen size={14} /> 학력 · 연구 · 저술
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={profileSection === 'awards'}
                  className={`btn btn-sm ${profileSection === 'awards' ? 'btn-gold' : ''}`}
                  onClick={() => setProfileSection('awards')}
                >
                  <Award size={14} /> 표창(7) · 위촉(6)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={profileSection === 'lectures'}
                  className={`btn btn-sm ${profileSection === 'lectures' ? 'btn-green' : ''}`}
                  onClick={() => setProfileSection('lectures')}
                >
                  <Mic size={14} /> 2026 강의 · 국외연수
                </button>
              </div>

              {profileSection === 'career' && (
                <div className="stack-md">
                  <div className="stack-sm">
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.12rem', margin: 0 }}>
                      교직 18년 현장 타임라인 (무휴직)
                    </h2>
                    {CAREER_TIMELINE.map((c) => (
                      <div key={c.period} className="retro-card-soft flex-between" style={{ padding: 12 }}>
                        <div>
                          <div className="fw-800 text-sm">{c.org}</div>
                          <div className="text-xs muted">{c.role}</div>
                        </div>
                        <span className="badge badge-crimson">{c.period}</span>
                      </div>
                    ))}
                  </div>
                  <div className="stack-sm">
                    <h3 style={{ fontSize: '0.98rem', margin: 0 }}>거점학교 총괄 운영 & 교원 자격</h3>
                    <ul className="text-sm stack-sm" style={{ paddingLeft: 18, margin: 0 }}>
                      {HUB_ROLES.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {profileSection === 'research' && (
                <div className="stack-sm">
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.12rem', margin: 0 }}>
                    학력 · 박사 연구 · 정책연구 · 공동 저술
                  </h2>
                  {EDUCATION_RESEARCH.map((item) => (
                    <div key={item.title} className="retro-card-soft" style={{ padding: 12 }}>
                      <span className="badge badge-blue" style={{ marginBottom: 4 }}>{item.tag}</span>
                      <div className="text-sm fw-700">{item.title}</div>
                    </div>
                  ))}
                </div>
              )}

              {profileSection === 'awards' && (
                <div className="stack-md">
                  <div className="stack-sm">
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.12rem', margin: 0 }}>
                      주요 표창 (7건)
                    </h2>
                    <div className="grid-2">
                      {AWARDS.map((a) => (
                        <div key={`${a.year}-${a.title}`} className="retro-card-soft" style={{ padding: 10, background: 'var(--gold-soft)' }}>
                          <span className="pixel-tag">{a.year}</span>
                          <div className="text-sm fw-800" style={{ marginTop: 4 }}>{a.title}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="stack-sm">
                    <h3 style={{ fontSize: '0.98rem', margin: 0 }}>위원 위촉 · 선도교사 활동</h3>
                    <ul className="text-sm stack-sm" style={{ paddingLeft: 18, margin: 0 }}>
                      {COMMITTEES.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {profileSection === 'lectures' && (
                <div className="stack-sm">
                  <div className="flex-between">
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.12rem', margin: 0 }}>
                      2026 강의 · 좌장 (총 11건, 628명) & 국외연수
                    </h2>
                    <span className="badge badge-green">
                      <Globe size={13} /> 호주 시드니 연수 포함
                    </span>
                  </div>
                  {LECTURES_2026.map((lec) => (
                    <div key={lec.title} className="retro-card-soft" style={{ padding: 12 }}>
                      <span className="badge badge-gold" style={{ marginBottom: 4 }}>{lec.date}</span>
                      <div className="text-sm fw-700">{lec.title}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Balanced Bio Copy Kit Card */}
            <aside className="retro-card stack-sm" style={{ background: 'var(--bg-sand)' }}>
              <div className="flex-between">
                <span className="pixel-tag">BIO COPY KIT</span>
                <span className="text-xs muted">{bioText.length}자</span>
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', margin: '2px 0' }}>
                대외 소개문 원클릭 복사 키트
              </h2>
              <p className="text-xs muted" style={{ margin: 0 }}>
                포럼·연수·공문·사회자 멘트용 공식 프로필을 클릭 한 번으로 복사합니다.
              </p>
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
                rows={12}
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

          {/* 4 Teacher × Student Perspectives */}
          <div className="retro-card stack-md">
            <div className="flex-between">
              <div>
                <span className="pixel-tag">4 PERSPECTIVES</span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.18rem', margin: '4px 0 0' }}>
                  교사의 설계 의도 × 학생의 실제 반응
                </h2>
              </div>
              <div className="flex-wrap">
                {PERSPECTIVES.map((p, idx) => (
                  <button
                    key={p.tag}
                    type="button"
                    className={`btn btn-sm ${pvIdx === idx ? 'btn-crimson' : ''}`}
                    onClick={() => setPvIdx(idx)}
                  >
                    {p.tag}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid-2">
              <div className="retro-card-soft" style={{ background: 'var(--blue-soft)' }}>
                <div className="fw-800 text-sm" style={{ color: 'var(--blue)', marginBottom: 6 }}>
                  {activePv.teacherTitle}
                </div>
                <p className="text-sm" style={{ margin: 0 }}>{activePv.teacherText}</p>
              </div>
              <div className="retro-card-soft" style={{ background: 'var(--green-soft)' }}>
                <div className="fw-800 text-sm" style={{ color: 'var(--green)', marginBottom: 6 }}>
                  {activePv.studentTitle}
                </div>
                <p className="text-sm" style={{ margin: 0 }}>{activePv.studentText}</p>
              </div>
            </div>
          </div>

          {/* KDRAGON Mascot Brand Variations Showcase */}
          <div className="retro-card stack-md">
            <div className="flex-between">
              <div>
                <span className="pixel-tag">MASCOT SYSTEM</span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', margin: '4px 0 0' }}>
                  KDRAGON 마스코트 4종 캐릭터 가이드
                </h2>
              </div>
              <img src="/brand/horizontal_sig.png" alt="KDRAGON 시그니처" style={{ height: 34 }} />
            </div>
            <div className="grid-4">
              {MASCOT_GALLERY.map((m) => (
                <div key={m.name} className="retro-card-soft" style={{ textAlign: 'center', background: 'var(--bg-sand)' }}>
                  <img src={m.src} alt={m.name} style={{ width: 112, height: 112, objectFit: 'contain', margin: '0 auto 8px' }} />
                  <div className="fw-800 text-sm">{m.name}</div>
                  <div className="text-xs muted">{m.where}</div>
                </div>
              ))}
            </div>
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
                  <line x1="158" y1="168" x2="218" y2="112" stroke="#241C18" strokeWidth="2.5" markerEnd="url(#retroArrow)" />
                  <line x1="342" y1="112" x2="402" y2="168" stroke="#241C18" strokeWidth="2.5" markerEnd="url(#retroArrow)" />
                  <line x1="168" y1="190" x2="394" y2="190" stroke="#8B0024" strokeWidth="2" strokeDasharray="6 4" markerEnd="url(#retroArrow)" />
                  <line x1="120" y1="74" x2="188" y2="136" stroke="#D49A32" strokeWidth="2.5" markerEnd="url(#retroArrow)" />

                  <rect x="26" y="18" width="170" height="56" rx="10" fill={activeVars.includes('W') ? '#FEF7E4' : '#FFFDF8'} stroke={activeVars.includes('W') ? '#D49A32' : '#241C18'} strokeWidth={activeVars.includes('W') ? '3' : '2'} />
                  <text x="111" y="41" textAnchor="middle" fontSize="11" fontWeight="800" fill="#8A5B06">W · 조절변인</text>
                  <text x="111" y="59" textAnchor="middle" fontSize="12" fontWeight="700" fill="#241C18">교사 지지 & SEL 안전기지</text>

                  <rect x="200" y="76" width="160" height="58" rx="10" fill={activeVars.includes('M') ? '#EBF7F2' : '#FFFDF8'} stroke={activeVars.includes('M') ? '#006A4E' : '#241C18'} strokeWidth={activeVars.includes('M') ? '3' : '2'} />
                  <text x="280" y="99" textAnchor="middle" fontSize="11" fontWeight="800" fill="#006A4E">M · 매개변인</text>
                  <text x="280" y="118" textAnchor="middle" fontSize="12" fontWeight="700" fill="#241C18">실수에 대한 건설적 태도</text>

                  <rect x="16" y="160" width="152" height="62" rx="10" fill={activeVars.includes('X') ? '#FCEEEF' : '#FFFDF8'} stroke={activeVars.includes('X') ? '#8B0024' : '#241C18'} strokeWidth={activeVars.includes('X') ? '3' : '2'} />
                  <text x="92" y="184" textAnchor="middle" fontSize="11" fontWeight="800" fill="#8B0024">X · 독립변인</text>
                  <text x="92" y="204" textAnchor="middle" fontSize="12" fontWeight="700" fill="#241C18">이커리어 기업가정신 교육</text>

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

      {/* TAB 3: Student Showcase */}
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
            {FEATURED_SHOWCASES.map((item) => {
              const imgSrc = classroomConfig.showcaseImages?.[item.id] || item.image;
              const deckUrl = classroomConfig.showcaseDecks?.[item.id] || item.url;
              const isEditing = editingShowcaseId === item.id;
              return (
                <article key={item.id} className="retro-card stack-sm">
                  <img src={imgSrc} alt={item.title} className="showcase-thumb" />
                  <div className="flex-between">
                    <span className="badge badge-crimson">{item.stageTag}</span>
                    <span className="text-xs muted">{item.period}</span>
                  </div>
                  <h3 style={{ margin: '4px 0', fontSize: '1.08rem' }}>{item.title}</h3>
                  <div className="text-xs fw-700" style={{ color: 'var(--green)' }}>{item.badge}</div>
                  <p className="text-sm muted" style={{ margin: 0 }}>{item.desc}</p>

                  {isEditing ? (
                    <div className="retro-card-soft stack-sm" style={{ background: 'var(--bg-sand)', padding: 10 }}>
                      <div className="field">
                        <label htmlFor={`sc-img-${item.id}`} className="text-xs">사진 URL (비우면 기본 일러스트)</label>
                        <input
                          id={`sc-img-${item.id}`}
                          type="url"
                          className="input text-xs"
                          placeholder="https://..."
                          value={scImgDraft}
                          onChange={(e) => setScImgDraft(e.target.value)}
                          maxLength={2048}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor={`sc-deck-${item.id}`} className="text-xs">발표 자료 링크</label>
                        <input
                          id={`sc-deck-${item.id}`}
                          type="url"
                          className="input text-xs"
                          placeholder="https://www.canva.com/..."
                          value={scDeckDraft}
                          onChange={(e) => setScDeckDraft(e.target.value)}
                          maxLength={2048}
                        />
                      </div>
                      <div className="flex-wrap">
                        <button
                          type="button"
                          className="btn btn-crimson btn-sm"
                          disabled={savingSc}
                          onClick={async () => {
                            setSavingSc(true);
                            try {
                              const ok = await saveShowcaseOverride(item.id, scImgDraft, scDeckDraft);
                              if (ok) setEditingShowcaseId(null);
                            } finally {
                              setSavingSc(false);
                            }
                          }}
                        >
                          {savingSc ? '저장 중...' : '저장'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setEditingShowcaseId(null)}
                        >
                          취소
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-wrap" style={{ marginTop: 'auto' }}>
                      {deckUrl && (
                        <a
                          href={deckUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-gold"
                        >
                          <ExternalLink size={14} /> 발표 자료 보기
                        </a>
                      )}
                      {isTeacher && (
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          onClick={() => {
                            setEditingShowcaseId(item.id);
                            setScImgDraft(classroomConfig.showcaseImages?.[item.id] || '');
                            setScDeckDraft(classroomConfig.showcaseDecks?.[item.id] || item.url || '');
                          }}
                        >
                          사진·링크 편집
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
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

      {/* TAB 4: EDventure Community */}
      {tab === 'community' && (
        <section className="stack-lg">
          <div className="retro-banner" style={{ boxShadow: '6px 6px 0 var(--green)' }}>
            <div className="hero-grid">
              <div>
                <span className="pixel-tag">ASAN TEACHERPRENEUR</span>
                <h2 className="hero-title" style={{ fontSize: '1.65rem' }}>
                  교사 창업가정신 연구 공동체 · EDventure
                </h2>
                <p className="hero-lead" style={{ marginBottom: 0 }}>
                  전국 중·고등학교 교사들이 함께 모여 기업가정신 수업 패키지, AER 기반 케이스 스터디, 현장 중심 교구와 연수 모델을 개발·공유합니다.
                </p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <img src="/brand/mascot_cheer.png" alt="EDventure 응원 마스코트" style={{ width: 145, margin: '0 auto' }} />
              </div>
            </div>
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
