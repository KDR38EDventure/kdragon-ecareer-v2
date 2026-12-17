import React, { useMemo, useState } from 'react';
import { Calendar, HeartHandshake, Send, ShieldCheck } from 'lucide-react';
import { CNS_CATS, CNS_URG, FLOW } from '../data/content';
import { formatIsoDate, formatKoreanDate, parseStudentId } from '../lib/korean';
import { useApp } from '../context/AppContext';

const PARENT_SLOTS = [
  '전화 상담 (15:30~16:30)',
  '학교 방문 상담 (16:00~17:00)',
  '온라인 화상 상담 (시간 협의)',
  '문자·서면 회신 희망'
];

export default function ParentView() {
  const { showToast, saveCounseling, myCounselings } = useApp();

  const [studentIdRaw, setStudentIdRaw] = useState('');
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [category, setCategory] = useState('자녀소통·가정 내 진로코칭');
  const [urgency, setUrgency] = useState(CNS_URG[0][0]);
  const [careerClarity, setCareerClarity] = useState(3);
  const [stressLevel, setStressLevel] = useState(3);
  const [preferredDate, setPreferredDate] = useState(() => formatIsoDate(2));
  const [preferredSlot, setPreferredSlot] = useState(PARENT_SLOTS[0]);
  const [summary, setSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const parsedId = useMemo(() => parseStudentId(studentIdRaw), [studentIdRaw]);
  const parentRequests = useMemo(
    () => myCounselings.filter((c) => c.applicantType === '학부모'),
    [myCounselings]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!parsedId.grade || !studentName.trim() || !parentName.trim()) {
      showToast('자녀의 5자리 학번, 자녀 이름, 학부모 성함을 모두 입력해 주세요.');
      return;
    }
    if (!summary.trim()) {
      showToast('상담을 원하시는 내용을 간단히 적어 주세요.');
      return;
    }
    setSubmitting(true);
    try {
      const ok = await saveCounseling({
        applicantType: '학부모',
        studentId: parsedId.studentId,
        grade: parsedId.grade,
        classNum: parsedId.classNum,
        studentName: studentName.trim(),
        parentName: parentName.trim(),
        category,
        urgency,
        careerClarity,
        stressLevel,
        preferredDate,
        preferredSlot,
        summary
      });
      if (ok) setSummary('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stack-lg">
      {/* Calm, Clear Parent Banner */}
      <section className="retro-banner" style={{ boxShadow: '6px 6px 0 var(--blue)' }}>
        <div className="hero-grid">
          <div>
            <div className="flex-wrap" style={{ marginBottom: 8 }}>
              <span className="pixel-tag">PARENT LOUNGE</span>
              <span className="badge badge-blue">학부모 전용 진로·창업 상담실</span>
            </div>
            <h1 className="hero-title">
              우리 아이의 진로와 성장을<br />
              함께 고민하는 학부모 상담실
            </h1>
            <p className="hero-lead" style={{ marginBottom: 0 }}>
              장안여자중학교 미래진로부(권대륜 교사)가 운영하는 연간 32차시 진로·기업가정신 수업 안내와
              1:1 비밀 상담 신청 공간입니다. 접수하신 내용은 본인 계정과 담당 교사만 안전하게 확인할 수 있습니다.
            </p>
          </div>
          <div className="retro-card-soft stack-sm" style={{ background: 'var(--bg-card)' }}>
            <div className="flex-between">
              <div className="flex-wrap">
                <img src="/brand/open_book.png" alt="" aria-hidden="true" style={{ width: 30 }} />
                <span className="fw-800" style={{ color: 'var(--blue)' }}>학교에서 배우는 3가지 약속</span>
              </div>
              <img src="/brand/mascot_counsel.png" alt="KDRAGON 마음돌봄 마스코트" style={{ width: 76, height: 76, objectFit: 'contain' }} />
            </div>
            {FLOW.map((item) => (
              <div key={item.key} className="text-sm">
                <strong style={{ color: 'var(--crimson)' }}>{item.key} · {item.title}:</strong>{' '}
                <span className="muted">{item.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form className="retro-card stack-md" onSubmit={handleSubmit}>
          <div className="flex-wrap">
            <HeartHandshake size={20} style={{ color: 'var(--blue)' }} />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.22rem', margin: 0 }}>
              학부모 진로·고입·소통 상담 신청
            </h2>
          </div>

          <div className="grid-3">
            <div className="field">
              <label htmlFor="p-sid">자녀 학번 (5자리)</label>
              <input
                id="p-sid"
                className="input"
                inputMode="numeric"
                placeholder="20314"
                value={studentIdRaw}
                onChange={(e) => setStudentIdRaw(e.target.value)}
                maxLength={5}
              />
              {parsedId.grade && (
                <span className="text-xs fw-700" style={{ color: 'var(--green)' }}>
                  {parsedId.grade}학년 {parsedId.classNum}반 {parsedId.number}번
                </span>
              )}
            </div>
            <div className="field">
              <label htmlFor="p-sname">자녀 이름</label>
              <input
                id="p-sname"
                className="input"
                placeholder="자녀 이름"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                maxLength={40}
              />
            </div>
            <div className="field">
              <label htmlFor="p-pname">학부모 성함</label>
              <input
                id="p-pname"
                className="input"
                placeholder="학부모 성함"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                maxLength={40}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="p-cat">상담 희망 분야</label>
            <select
              id="p-cat"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CNS_CATS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>희망 진행 속도</label>
            <div className="flex-wrap">
              {CNS_URG.map(([label, ico]) => (
                <button
                  key={label}
                  type="button"
                  className={`btn btn-sm ${urgency === label ? 'btn-blue' : ''}`}
                  onClick={() => setUrgency(label)}
                >
                  {ico} {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="p-clarity">가정에서 본 자녀 진로 방향성: {careerClarity} / 5</label>
              <input
                id="p-clarity"
                type="range"
                min={1}
                max={5}
                value={careerClarity}
                onChange={(e) => setCareerClarity(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="p-stress">자녀의 학업·진로 부담감: {stressLevel} / 5</label>
              <input
                id="p-stress"
                type="range"
                min={1}
                max={5}
                value={stressLevel}
                onChange={(e) => setStressLevel(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="p-date">
              <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              희망 날짜 ({formatKoreanDate(preferredDate)})
            </label>
            <div className="flex-wrap" style={{ marginBottom: 4 }}>
              {[
                ['내일', 1],
                ['3일 뒤', 3],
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
              id="p-date"
              type="date"
              className="input"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="p-slot">희망 상담 방식·시간</label>
            <select
              id="p-slot"
              className="select"
              value={preferredSlot}
              onChange={(e) => setPreferredSlot(e.target.value)}
            >
              {PARENT_SLOTS.map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="p-sum">상담 요청 내용</label>
            <textarea
              id="p-sum"
              className="textarea"
              placeholder="고입 준비, 진로 탐색, 가정 내 진로 대화 등 궁금하신 점을 편하게 남겨 주세요."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              maxLength={2000}
            />
          </div>

          <button type="submit" className="btn btn-blue" disabled={submitting}>
            <Send size={15} /> {submitting ? '접수 중...' : '학부모 상담 신청하기'}
          </button>
        </form>

        <div className="stack-md">
          <div className="retro-card stack-md">
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>내 상담 신청 현황 ({parentRequests.length}건)</h3>
            {parentRequests.length === 0 ? (
              <p className="text-sm muted" style={{ margin: 0 }}>
                아직 신청하신 상담 내역이 없습니다. 신청 후 로그인된 Google 계정으로 언제든 접수 상태와 교사 안내 메모를 확인하실 수 있습니다.
              </p>
            ) : (
              parentRequests.map((item) => (
                <div key={item.id} className="retro-card-soft stack-sm">
                  <div className="flex-between">
                    <span className="badge badge-blue">{item.status}</span>
                    <span className="text-xs muted">
                      {formatKoreanDate(item.preferredDate)} · {item.preferredSlot}
                    </span>
                  </div>
                  <div className="fw-800 text-sm">
                    {item.grade}학년 {item.classNum}반 {item.studentName} · {item.category}
                  </div>
                  <p className="text-xs muted" style={{ margin: 0 }}>{item.summary}</p>
                  {item.teacherMemo && (
                    <div
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        background: 'var(--green-soft)',
                        fontSize: '0.84rem'
                      }}
                    >
                      <strong style={{ color: 'var(--green)' }}>담당 교사 안내: </strong>
                      {item.teacherMemo}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="retro-card-soft flex-wrap" style={{ background: 'var(--green-soft)' }}>
            <ShieldCheck size={22} style={{ color: 'var(--green)', flexShrink: 0 }} />
            <div className="text-xs">
              <strong>개인정보 보호 안내:</strong> 상담 신청 내역은 작성하신 학부모 본인 계정과 장안여중 담당 진로교사 외에는 열람할 수 없도록 암호화·접근 제어되어 있습니다.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
