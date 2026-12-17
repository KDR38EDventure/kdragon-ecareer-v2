import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Copy, Layers, Lightbulb, Save, Trash2 } from 'lucide-react';
import { LEAN_PRESETS, LEAN_TITLES, POV_SAMPLES } from '../data/content';
import { copyToClipboard, josa, won } from '../lib/korean';
import { useApp } from '../context/AppContext';

const WHY_LABELS = [
  '관찰한 대상 (누가?)',
  '1단계 불편 현상 (무엇이 불편한가?)',
  'Why 1 (왜 이런 일이 생기나?)',
  'Why 2 (그 뒤에 숨은 원인은?)',
  'Why 3 · 근본 원인 (진짜 해결할 핵심)'
];

export default function WorkbenchStudio({ compact = false }) {
  const { showToast, saveWorkbench, deleteWorkbench, myWorkbenches } = useApp();
  const [tab, setTab] = useState('why');

  // Stage 3: Why Tree & POV/HMW
  const [whySteps, setWhySteps] = useState([...POV_SAMPLES.market]);

  // Stage 4: 9-Block Social Lean Canvas
  const [teamName, setTeamName] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [linkedHmw, setLinkedHmw] = useState('');
  const [blocks, setBlocks] = useState(() => Array(9).fill(''));
  const [saving, setSaving] = useState(false);

  // Stage 5: BEP & Carbon Simulator
  const [unitCost, setUnitCost] = useState(1800);
  const [unitPrice, setUnitPrice] = useState(5000);
  const [fixedCost, setFixedCost] = useState(50000);
  const [qty, setQty] = useState(40);
  const [co2PerUnit, setCo2PerUnit] = useState(35);

  // Batchim-aware natural Korean POV & HMW synthesis
  const povText = useMemo(() => {
    const [who, symptom, , , root] = whySteps.map((s) => s.trim());
    if (!who || !symptom) {
      return '대상과 불편 현상을 입력하면 자연스러운 한국어 조사로 POV 문장이 자동 완성됩니다.';
    }
    return `${josa(who, '은/는')} '${symptom}' 문제 때문에 어려움을 겪고 있으며, 사실은 '${root || symptom}' 해결이 절실하다.`;
  }, [whySteps]);

  const hmwText = useMemo(() => {
    const [who, , , , root] = whySteps.map((s) => s.trim());
    if (!who || !root) {
      return '근본 원인(Why 3)까지 채우면 HMW 질문이 만들어집니다.';
    }
    return `어떻게 하면 우리가 ${josa(who, '을/를')} 위해 '${root}' 문제를 쉽고 지속 가능하게 해결할 수 있을까?`;
  }, [whySteps]);

  const handleLinkToLeanCanvas = () => {
    const [who, symptom, , , root] = whySteps.map((s) => s.trim());
    setLinkedHmw(hmwText);
    setBlocks((prev) => {
      const next = [...prev];
      next[0] = root ? `${symptom} (근본 원인: ${root})` : symptom;
      next[1] = who;
      // Fix from v1 audit: do NOT dump the raw HMW question into UVP; scaffold a true Value Proposition prompt instead!
      next[2] =
        who && root
          ? `${who}에게 '${root}' 문제를 해결해 주는 우리 팀만의 핵심 가치: (한 문장으로 완성해 보세요)`
          : prev[2];
      return next;
    });
    setTab('lean');
    showToast('문제·대상은 ①②블록에, HMW 질문은 상단 참고 배너에 연동했습니다.');
  };

  const applyLeanPreset = (key) => {
    const preset = LEAN_PRESETS[key];
    if (!preset) return;
    setBlocks([...preset]);
    setProjectTitle(
      key === 'keycap'
        ? '폐조개껍질 공룡알 & 병뚜껑 키캡'
        : key === 'market'
          ? '조암시장 어르신 기억저장소'
          : '농어촌 AI 스마트 공동물류'
    );
    showToast('수상작 예시 캔버스를 불러왔습니다.');
  };

  const handleCopyLeanHwp = async () => {
    const lines = [
      `■ 9-블록 소셜 린 캔버스 (${teamName || '우리 팀'} · ${projectTitle || '프로젝트명 미입력'})`,
      linkedHmw ? `◦ 참고 HMW 질문: ${linkedHmw}` : '',
      '',
      ...LEAN_TITLES.map((title, i) => `□ ${title}\n  - ${blocks[i] || '(작성 전)'}`)
    ].filter(Boolean);
    await copyToClipboard(lines.join('\n'));
    showToast('9-블록 소셜 린 캔버스를 한글(HWP) 개조식으로 복사했습니다.');
  };

  const handleSaveCanvas = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveWorkbench({
        type: 'lean_canvas',
        teamName: teamName || '우리 팀',
        title: projectTitle || '소셜 린 캔버스',
        hmw: linkedHmw || hmwText,
        whySteps,
        blocks
      });
    } finally {
      setSaving(false);
    }
  };

  // BEP math
  const margin = unitPrice - unitCost;
  const bepUnits = margin > 0 ? Math.ceil(fixedCost / margin) : null;
  const profit = margin * qty - fixedCost;
  const totalCo2Kg = ((qty * co2PerUnit) / 1000).toFixed(2);

  return (
    <section className="stack-md" aria-label="실습 스튜디오">
      {!compact && (
        <div className="section-head">
          <div>
            <span className="pixel-tag">LIVE WORKBENCH</span>
            <h2 className="section-title">실습 스튜디오 · Why Tree · 린 캔버스 · BEP</h2>
            <p className="section-desc">
              관찰한 문제를 자연스러운 한국어 POV·HMW로 정리하고, 9-블록 린 캔버스와 손익분기점까지 한 번에 실습합니다.
            </p>
          </div>
        </div>
      )}

      <div className="flex-wrap" role="tablist" aria-label="실습 도구 선택">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'why'}
          className={`subtab ${tab === 'why' ? 'active' : ''}`}
          onClick={() => setTab('why')}
        >
          <Lightbulb size={15} /> Stage 3 · Why Tree & POV·HMW
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'lean'}
          className={`subtab ${tab === 'lean' ? 'active' : ''}`}
          onClick={() => setTab('lean')}
        >
          <Layers size={15} /> Stage 4 · 9-블록 소셜 린 캔버스
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'bep'}
          className={`subtab ${tab === 'bep' ? 'active' : ''}`}
          onClick={() => setTab('bep')}
        >
          <Calculator size={15} /> Stage 5 · BEP & 탄소감축 시뮬레이터
        </button>
      </div>

      {tab === 'why' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="retro-card stack-md">
            <div className="flex-between">
              <h3 style={{ margin: 0, fontSize: '1.06rem' }}>5단계 Why Tree 입력</h3>
              <div className="flex-wrap">
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setWhySteps([...POV_SAMPLES.market]);
                    showToast('조암시장 예시를 불러왔습니다.');
                  }}
                >
                  조암시장 예시
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setWhySteps([...POV_SAMPLES.keycap]);
                    showToast('병뚜껑 키캡 예시를 불러왔습니다.');
                  }}
                >
                  병뚜껑 키캡 예시
                </button>
              </div>
            </div>

            {WHY_LABELS.map((label, idx) => (
              <div className="field" key={label}>
                <label htmlFor={`why-step-${idx}`}>{label}</label>
                <textarea
                  id={`why-step-${idx}`}
                  className="textarea"
                  rows={2}
                  style={{ minHeight: 56 }}
                  value={whySteps[idx]}
                  onChange={(e) =>
                    setWhySteps((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                  }
                />
              </div>
            ))}
          </div>

          <div className="stack-md">
            <div className="retro-card" style={{ background: 'var(--gold-soft)' }}>
              <span className="badge badge-crimson" style={{ marginBottom: 8 }}>
                자동 합성 · POV (관점 정의)
              </span>
              <p className="fw-700" style={{ fontSize: '1.02rem', margin: '0 0 14px' }}>
                {povText}
              </p>

              <span className="badge badge-blue" style={{ marginBottom: 8 }}>
                자동 합성 · HMW (도전 질문)
              </span>
              <p className="fw-700" style={{ fontSize: '1.02rem', margin: 0 }}>
                {hmwText}
              </p>

              <div className="flex-wrap" style={{ marginTop: 18 }}>
                <button type="button" className="btn btn-crimson" onClick={handleLinkToLeanCanvas}>
                  린 캔버스로 연동 <ArrowRight size={15} />
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={async () => {
                    await copyToClipboard(`[POV]\n${povText}\n\n[HMW]\n${hmwText}`);
                    showToast('POV·HMW 문장을 복사했습니다.');
                  }}
                >
                  <Copy size={15} /> 문장 복사
                </button>
              </div>
            </div>

            <div className="coach-bubble">
              <img src="/brand/mascot_coach.png" alt="KDRAGON 발문 코치 마스코트" className="coach-avatar" style={{ width: 68, height: 68 }} />
              <div className="text-sm">
                <strong>KDRAGON 작성 팁</strong>
                <p className="muted" style={{ margin: '4px 0 0' }}>
                  v2에서는 받침에 맞춰 조사(은/는, 을/를)가 자동으로 바뀝니다. 린 캔버스로 넘길 때 HMW 질문은 UVP 칸을 덮어쓰지 않고 참고 배너로 분리됩니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'lean' && (
        <form className="stack-md" onSubmit={handleSaveCanvas}>
          <div className="retro-card stack-md">
            <div className="flex-between">
              <h3 style={{ margin: 0, fontSize: '1.08rem' }}>9-블록 소셜 린 캔버스 빌더</h3>
              <div className="flex-wrap">
                <button type="button" className="btn btn-sm" onClick={() => applyLeanPreset('keycap')}>
                  예시 1 · 병뚜껑 키캡
                </button>
                <button type="button" className="btn btn-sm" onClick={() => applyLeanPreset('market')}>
                  예시 2 · 조암시장
                </button>
                <button type="button" className="btn btn-sm" onClick={() => applyLeanPreset('ai')}>
                  예시 3 · 스마트 물류
                </button>
              </div>
            </div>

            {linkedHmw && (
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: '2px dashed var(--blue)',
                  background: 'var(--blue-soft)',
                  fontSize: '0.88rem'
                }}
              >
                <strong style={{ color: 'var(--blue)' }}>참고 HMW 질문: </strong>
                {linkedHmw}
              </div>
            )}

            <div className="grid-2">
              <div className="field">
                <label htmlFor="lean-team">팀명 (또는 학번·이름)</label>
                <input
                  id="lean-team"
                  className="input"
                  placeholder="예: 2학년 3반 에코메이커팀"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  maxLength={80}
                />
              </div>
              <div className="field">
                <label htmlFor="lean-title">프로젝트명</label>
                <input
                  id="lean-title"
                  className="input"
                  placeholder="예: 고래 빗물받이 스마트 거름망"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  maxLength={120}
                />
              </div>
            </div>

            <div className="grid-3">
              {LEAN_TITLES.map((title, idx) => (
                <div className="field" key={title}>
                  <label htmlFor={`lean-block-${idx}`}>{title}</label>
                  <textarea
                    id={`lean-block-${idx}`}
                    className="textarea"
                    rows={3}
                    value={blocks[idx]}
                    onChange={(e) =>
                      setBlocks((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                    }
                    placeholder={`${title} 내용을 적어보세요`}
                    maxLength={500}
                  />
                </div>
              ))}
            </div>

            <div className="flex-wrap">
              <button type="submit" className="btn btn-crimson" disabled={saving}>
                <Save size={15} /> {saving ? '저장 중...' : '내 캔버스 저장하기'}
              </button>
              <button type="button" className="btn" onClick={handleCopyLeanHwp}>
                <Copy size={15} /> 한글(HWP) 개조식 복사
              </button>
            </div>
          </div>

          {myWorkbenches.length > 0 && (
            <div className="retro-card-soft stack-sm">
              <div className="fw-800 text-sm">내가 저장한 린 캔버스 ({myWorkbenches.length}건)</div>
              <div className="grid-2">
                {myWorkbenches.map((wb) => (
                  <div key={wb.id} className="retro-card-soft" style={{ background: 'var(--bg-sand)' }}>
                    <div className="flex-between">
                      <div>
                        <div className="fw-800 text-sm">{wb.title}</div>
                        <div className="text-xs muted">{wb.teamName}</div>
                      </div>
                      <div className="flex-wrap">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            setTeamName(wb.teamName || '');
                            setProjectTitle(wb.title || '');
                            setLinkedHmw(wb.hmw || '');
                            if (Array.isArray(wb.blocks) && wb.blocks.length === 9) setBlocks(wb.blocks);
                            showToast(`'${wb.title}' 캔버스를 불러왔습니다.`);
                          }}
                        >
                          불러오기
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          aria-label="삭제"
                          onClick={() => deleteWorkbench(wb.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      )}

      {tab === 'bep' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="retro-card stack-md">
            <h3 style={{ margin: 0, fontSize: '1.08rem' }}>업사이클링 메이커 조건 설정</h3>
            <div className="field">
              <label htmlFor="bep-cost">개당 제작 원가: {won(unitCost)}</label>
              <input
                id="bep-cost"
                type="range"
                min={500}
                max={10000}
                step={100}
                value={unitCost}
                onChange={(e) => setUnitCost(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="bep-price">개당 판매가: {won(unitPrice)}</label>
              <input
                id="bep-price"
                type="range"
                min={1000}
                max={20000}
                step={500}
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="bep-fixed">초기 고정비 (금형·부스·홍보비, 원)</label>
              <input
                id="bep-fixed"
                type="number"
                className="input"
                min={0}
                step={5000}
                value={fixedCost}
                onChange={(e) => setFixedCost(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
            <div className="field">
              <label htmlFor="bep-qty">예상 판매 수량: {qty}개</label>
              <input
                id="bep-qty"
                type="range"
                min={1}
                max={200}
                step={1}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="bep-co2">개당 업사이클링 탄소 감축량: {co2PerUnit}g CO₂</label>
              <input
                id="bep-co2"
                type="range"
                min={5}
                max={200}
                step={5}
                value={co2PerUnit}
                onChange={(e) => setCo2PerUnit(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="stack-md">
            <div className="grid-2">
              <div className="retro-card" style={{ background: 'var(--gold-soft)' }}>
                <div className="text-xs fw-700 muted">손익분기점 (BEP)</div>
                <div className="fw-800" style={{ fontSize: '1.35rem', color: 'var(--crimson)', marginTop: 6 }}>
                  {bepUnits === null ? '달성 불가 (판매가 ≤ 원가)' : `${bepUnits}개 판매 시 달성`}
                </div>
              </div>
              <div className="retro-card" style={{ background: profit >= 0 ? 'var(--green-soft)' : 'var(--crimson-soft)' }}>
                <div className="text-xs fw-700 muted">예상 사회적 순이익 ({qty}개 기준)</div>
                <div
                  className="fw-800"
                  style={{
                    fontSize: '1.35rem',
                    color: profit >= 0 ? 'var(--green)' : 'var(--crimson)',
                    marginTop: 6
                  }}
                >
                  {won(profit)}
                </div>
              </div>
              <div className="retro-card" style={{ background: 'var(--blue-soft)' }}>
                <div className="text-xs fw-700 muted">개당 공헌이익</div>
                <div className="fw-800" style={{ fontSize: '1.25rem', color: 'var(--blue)', marginTop: 6 }}>
                  {won(margin)}
                </div>
              </div>
              <div className="retro-card" style={{ background: 'var(--green-soft)' }}>
                <div className="text-xs fw-700 muted">누적 탄소 감축량</div>
                <div className="fw-800" style={{ fontSize: '1.25rem', color: 'var(--green)', marginTop: 6 }}>
                  {totalCo2Kg} kg CO₂
                </div>
              </div>
            </div>
            <div className="retro-card-soft text-sm muted">
              <strong>해석 가이드:</strong> 고정비({won(fixedCost)})를 개당 공헌이익({won(margin)})으로 나누면 손익분기점 수량이 계산됩니다. 원가 절감이나 가치 제안을 높여 건강한 소셜벤처 구조를 설계해 보세요.
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
