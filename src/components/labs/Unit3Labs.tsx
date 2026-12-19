import React, { useState } from 'react';
import { MathBlock, MathInline } from '../MathText';

// 5. SimilarityRadarLab (U3.S1, P4, P5)
export const SimilarityRadarLab: React.FC = () => {
  const [scale, setScale] = useState(1.5);
  const [caseMode, setCaseMode] = useState<'AA' | 'SAS'>('AA');
  const [activePair, setActivePair] = useState<0 | 1 | 2>(0);

  const pairs = [
    { left: 'AB', right: 'CD', aVal: 6, bVal: +(6 / scale).toFixed(1), color: '#0284C7' },
    { left: 'AE', right: 'CE', aVal: 7.5, bVal: +(7.5 / scale).toFixed(1), color: '#059669' },
    { left: 'BE', right: 'DE', aVal: 9, bVal: +(9 / scale).toFixed(1), color: '#D97706' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Similarity Radar Lab — رادار تشابه المثلثات</h3>
          <p className="text-xs text-slate-600 mt-0.5">اضغط على أي نسبة Corresponding Sides وشوف الـ Alternate Z و V.O.A X بتنور في الرسم!</p>
        </div>
        <div className="flex gap-1.5 bg-slate-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setCaseMode('AA')}
            className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${caseMode === 'AA' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
          >
            AA Case (Alt Z & V.O.A X)
          </button>
          <button
            type="button"
            onClick={() => setCaseMode('SAS')}
            className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${caseMode === 'SAS' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
          >
            SAS Case (Common Angle — زاوية مشتركة)
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 items-center">
        <div dir="ltr" className="rounded-xl bg-[#0B2460] p-3 flex justify-center">
          <svg width={320} height={190} viewBox="0 0 320 190">
            {caseMode === 'AA' ? (
              <g>
                <line x1="45" y1="30" x2="275" y2="155" stroke={activePair === 1 ? '#34D399' : '#FFFFFF'} strokeWidth={activePair === 1 ? 3.5 : 2} />
                <line x1="65" y1="165" x2="255" y2="35" stroke={activePair === 2 ? '#FBBF24' : '#FFFFFF'} strokeWidth={activePair === 2 ? 3.5 : 2} />
                <line x1="45" y1="30" x2="65" y2="165" stroke={activePair === 0 ? '#38BDF8' : '#FFFFFF'} strokeWidth={activePair === 0 ? 3.5 : 2.2} />
                <line x1="255" y1="35" x2="275" y2="155" stroke={activePair === 0 ? '#38BDF8' : '#FFFFFF'} strokeWidth={activePair === 0 ? 3.5 : 2.2} />
                <circle cx="163" cy="95" r="4" fill="#FBBF24" />
                <text x="30" y="28" fill="#FFF" fontWeight="700" fontSize="13">A</text>
                <text x="52" y="180" fill="#FFF" fontWeight="700" fontSize="13">B</text>
                <text x="158" y="80" fill="#FBBF24" fontWeight="700" fontSize="13">E</text>
                <text x="260" y="30" fill="#FFF" fontWeight="700" fontSize="13">D</text>
                <text x="280" y="166" fill="#FFF" fontWeight="700" fontSize="13">C</text>
                <text x="100" y="182" fill="#38BDF8" fontSize="11" fontWeight="700">AB ∥ DC → ∠A = ∠C (Alt Z) & ∠E = ∠E (V.O.A X)</text>
              </g>
            ) : (
              <g>
                <polygon points="160,24 55,165 265,165" fill="none" stroke="#FFFFFF" strokeWidth={2.2} />
                <line x1="118" y1="80" x2="210" y2="92" stroke="#38BDF8" strokeWidth={2.5} />
                <circle cx="160" cy="24" r="5" fill="#FBBF24" />
                <text x="156" y="16" fill="#FBBF24" fontWeight="700" fontSize="13">A (مشتركة)</text>
                <text x="40" y="172" fill="#FFF" fontWeight="700" fontSize="13">C</text>
                <text x="270" y="172" fill="#FFF" fontWeight="700" fontSize="13">B</text>
                <text x="102" y="82" fill="#38BDF8" fontWeight="700" fontSize="13">D</text>
                <text x="218" y="94" fill="#38BDF8" fontWeight="700" fontSize="13">E</text>
                <text x="80" y="184" fill="#34D399" fontSize="11" fontWeight="700">AD/AB = AE/AC = 1/{scale.toFixed(1)} → SAS</text>
              </g>
            )}
          </svg>
        </div>

        <div className="space-y-3">
          <label className="block bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div className="flex justify-between font-semibold mb-1">
              <span>Scale Ratio (نسبة التشابه)</span>
              <span dir="ltr" className="font-mono inline-block tabular-nums text-sky-700">{scale.toFixed(1)} : 1</span>
            </div>
            <input type="range" min={1.2} max={3} step={0.3} value={scale} onChange={(e) => setScale(Number(e.target.value))} className="w-full accent-sky-600" />
          </label>

          <div className="grid grid-cols-3 gap-2">
            {pairs.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActivePair(idx as 0 | 1 | 2)}
                className={`p-2.5 rounded-xl border text-center cursor-pointer transition-colors ${
                  activePair === idx ? 'bg-sky-50 border-sky-400' : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <MathInline latex={`\\frac{${p.left}}{${p.right}}`} className="font-bold text-sm" />
                <div dir="ltr" className="text-[11px] font-mono text-slate-600 mt-1">
                  {p.aVal} / {p.bVal} = {scale.toFixed(1)}
                </div>
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            رتب الحروف بنفس ترتيب الزوايا المتساوية، وهتلاقي الـ 3 نسب متساوية وتقدر تحل بالمقص فوراً!
          </p>
        </div>
      </div>
    </div>
  );
};

// 6. DilationCanvasLab (U3.S2)
export const DilationCanvasLab: React.FC = () => {
  const [k, setK] = useState(0.5);
  const orig = [
    { label: 'A', x: -4, y: 4 },
    { label: 'B', x: 4, y: 0 },
    { label: 'C', x: -2, y: -6 },
  ];
  const img = orig.map((v) => ({ label: `${v.label}'`, x: +(v.x * k).toFixed(1), y: +(v.y * k).toFixed(1) }));

  const W = 310;
  const H = 240;
  const pad = 20;
  const sx = (x: number) => pad + ((x + 8) / 16) * (W - 2 * pad);
  const sy = (y: number) => H - pad - ((y + 8) / 16) * (H - 2 * pad);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-bold text-slate-900 mb-1">Dilation Canvas Lab — مختبر التمدد في المستوى الإحداثي</h3>
      <p className="text-xs text-slate-600 mb-4">
        غيّر الـ Scale Factor <span dir="ltr" className="font-mono inline-block">k</span> وشوف الفرق بين Reduction (تصغير{' '}
        <span dir="ltr" className="font-mono inline-block">0 &lt; k &lt; 1</span>) و Enlargement (تكبير{' '}
        <span dir="ltr" className="font-mono inline-block">k &gt; 1</span>)
      </p>

      <div className="grid md:grid-cols-2 gap-4 items-center">
        <div dir="ltr" className="rounded-xl border border-slate-200 bg-white p-2 flex justify-center">
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            {Array.from({ length: 17 }, (_, i) => -8 + i).map((g) => (
              <g key={g}>
                <line x1={sx(g)} y1={pad} x2={sx(g)} y2={H - pad} stroke="#F1F5F9" strokeWidth={1} />
                <line x1={pad} y1={sy(g)} x2={W - pad} y2={sy(g)} stroke="#F1F5F9" strokeWidth={1} />
              </g>
            ))}
            <line x1={pad} y1={sy(0)} x2={W - pad} y2={sy(0)} stroke="#0F172A" strokeWidth={1.5} />
            <line x1={sx(0)} y1={pad} x2={sx(0)} y2={H - pad} stroke="#0F172A" strokeWidth={1.5} />
            {orig.map((v) => (
              <line key={v.label} x1={sx(0)} y1={sy(0)} x2={sx(v.x * Math.max(1, k))} y2={sy(v.y * Math.max(1, k))} stroke="#CBD5E1" strokeDasharray="3 3" />
            ))}
            <polygon points={orig.map((v) => `${sx(v.x)},${sy(v.y)}`).join(' ')} fill="rgba(2,132,199,0.14)" stroke="#0284C7" strokeWidth={2} />
            <polygon points={img.map((v) => `${sx(v.x)},${sy(v.y)}`).join(' ')} fill="rgba(225,29,72,0.16)" stroke="#E11D48" strokeWidth={2} />
            <circle cx={sx(0)} cy={sy(0)} r={3.5} fill="#0F172A" />
            <text x={sx(0) + 5} y={sy(0) + 12} fontSize="10" fontWeight="700" fill="#0F172A">O</text>
          </svg>
        </div>

        <div className="space-y-3">
          <label className="block bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div className="flex justify-between font-semibold mb-1.5">
              <span>Scale Factor (<span dir="ltr" className="inline-block font-mono">k</span> — معامل التمدد)</span>
              <span className="font-bold text-rose-700 inline-flex items-center gap-1.5">
                <span dir="ltr" className="font-mono inline-block tabular-nums">k = {k}</span>
                <span>({k < 1 ? 'Reduction تصغير' : k === 1 ? 'Congruent تطابق' : 'Enlargement تكبير'})</span>
              </span>
            </div>
            <input type="range" min={0.25} max={1.5} step={0.25} value={k} onChange={(e) => setK(Number(e.target.value))} className="w-full accent-rose-600" />
          </label>
          <div className="space-y-1.5 text-xs font-mono" dir="ltr">
            {orig.map((v, i) => (
              <div key={v.label} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-sky-700 font-bold">{v.label}({v.x}, {v.y})</span>
                <span className="text-slate-400">× {k} →</span>
                <span className="text-rose-700 font-bold">{img[i].label}({img[i].x}, {img[i].y})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// 7. TrigRightTriangleLab (U3.S3, P7)
export const TrigRightTriangleLab: React.FC = () => {
  const [angle, setAngle] = useState<30 | 45 | 60>(30);
  const table: Record<30 | 45 | 60, { sin: string; cos: string; tan: string; comp: number }> = {
    30: { sin: '\\frac{1}{2}', cos: '\\frac{\\sqrt{3}}{2}', tan: '\\frac{1}{\\sqrt{3}}', comp: 60 },
    45: { sin: '\\frac{1}{\\sqrt{2}}', cos: '\\frac{1}{\\sqrt{2}}', tan: '1', comp: 45 },
    60: { sin: '\\frac{\\sqrt{3}}{2}', cos: '\\frac{1}{2}', tan: '\\sqrt{3}', comp: 30 },
  };
  const info = table[angle];
  const rad = (angle * Math.PI) / 180;
  const hyp = 160;
  const adj = Math.cos(rad) * hyp;
  const opp = Math.sin(rad) * hyp;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Trig Right-Triangle Lab — مختبر النسب المثلثية والمثلث القائم</h3>
          <p className="text-xs text-slate-600 mt-0.5">اختار Special Angle وشوف الـ Opposite (المقابل) و الـ Adjacent (المجاور) و الـ Hypotenuse (الوتر) فوراً</p>
        </div>
        <div className="flex gap-1.5">
          {([30, 45, 60] as const).map((deg) => (
            <button
              key={deg}
              type="button"
              onClick={() => setAngle(deg)}
              className={`px-3.5 py-1.5 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                angle === deg ? 'bg-slate-900 !text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {deg}°
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 items-center">
        <div dir="ltr" className="rounded-xl bg-[#0B2460] p-3 flex justify-center">
          <svg width={260} height={190} viewBox="0 0 260 190">
            <polygon
              points={`40,160 ${(40 + adj).toFixed(1)},160 ${(40 + adj).toFixed(1)},${(160 - opp).toFixed(1)}`}
              fill="rgba(56,189,248,0.16)"
              stroke="#FFFFFF"
              strokeWidth={2.4}
            />
            <rect x={40 + adj - 12} y={148} width={12} height={12} fill="none" stroke="#38BDF8" strokeWidth={1.6} />
            <text x="68" y="152" fill="#FBBF24" fontWeight="700" fontSize="13">{angle}°</text>
            <text x={40 + adj + 8} y={160 - opp / 2} fill="#34D399" fontWeight="700" fontSize="12">Opp</text>
            <text x={40 + adj / 2 - 10} y="178" fill="#38BDF8" fontWeight="700" fontSize="12">Adj</text>
            <text x={40 + adj / 2 - 22} y={160 - opp / 2 - 8} fill="#FBBF24" fontWeight="700" fontSize="12">Hyp</text>
          </svg>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-[11px] font-semibold text-emerald-700 mb-1">sin {angle}° (Opp/Hyp)</div>
              <MathInline latex={info.sin} className="text-base font-bold" />
            </div>
            <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
              <div className="text-[11px] font-semibold text-sky-700 mb-1">cos {angle}° (Adj/Hyp)</div>
              <MathInline latex={info.cos} className="text-base font-bold" />
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
              <div className="text-[11px] font-semibold text-amber-700 mb-1">tan {angle}° (Opp/Adj)</div>
              <MathInline latex={info.tan} className="text-base font-bold" />
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <p className="font-semibold text-slate-800">Complementary Angles (الزاويتان المتتامتان — مجموعهم 90°):</p>
            <MathBlock latex={`\\sin ${angle}^\\circ = \\cos ${info.comp}^\\circ, \\quad \\sin^2 ${angle}^\\circ + \\cos^2 ${angle}^\\circ = 1`} />
          </div>
        </div>
      </div>
    </div>
  );
};

// 8. SlopeCompassLab (U3.S4, U3.S5, P6)
export const SlopeCompassLab: React.FC = () => {
  const [mNum, setMNum] = useState(2);
  const [mDen, setMDen] = useState(1);
  const [cVal, setCVal] = useState(1);
  const [showPerp, setShowPerp] = useState(true);

  const m = mNum / mDen;
  const mPerp = mNum === 0 ? null : -mDen / mNum;
  const angleDeg = Math.round((Math.atan(m) * 180) / Math.PI);

  const W = 310;
  const H = 230;
  const pad = 20;
  const sx = (x: number) => pad + ((x + 6) / 12) * (W - 2 * pad);
  const sy = (y: number) => H - pad - ((y + 6) / 12) * (H - 2 * pad);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Slope Compass Lab — بوصلة الميل ومعادلة الخط المستقيم</h3>
          <p className="text-xs text-slate-600 mt-0.5">شوف الخط الأصلي والـ Perpendicular (العمودي — Negative Reciprocal) مع الـ Angle والـ y-intercept (c)</p>
        </div>
        <button
          type="button"
          onClick={() => setShowPerp((v) => !v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
            showPerp ? 'bg-rose-700 !text-white border-rose-700 hover:bg-rose-800' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          {showPerp ? 'Hide Perpendicular (⊥) — إخفاء العمودي' : 'Show Perpendicular (⊥) — إظهار العمودي'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4 items-center">
        <div dir="ltr" className="rounded-xl border border-slate-200 bg-white p-2 flex justify-center">
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            {Array.from({ length: 13 }, (_, i) => -6 + i).map((g) => (
              <g key={g}>
                <line x1={sx(g)} y1={pad} x2={sx(g)} y2={H - pad} stroke="#F1F5F9" strokeWidth={1} />
                <line x1={pad} y1={sy(g)} x2={W - pad} y2={sy(g)} stroke="#F1F5F9" strokeWidth={1} />
              </g>
            ))}
            <line x1={pad} y1={sy(0)} x2={W - pad} y2={sy(0)} stroke="#0F172A" strokeWidth={1.5} />
            <line x1={sx(0)} y1={pad} x2={sx(0)} y2={H - pad} stroke="#0F172A" strokeWidth={1.5} />

            {/* Original Line */}
            <line
              x1={sx(-6)}
              y1={sy(m * -6 + cVal)}
              x2={sx(6)}
              y2={sy(m * 6 + cVal)}
              stroke="#0284C7"
              strokeWidth={2.5}
            />
            {/* Perpendicular Line through (0, c) */}
            {showPerp && (
              mPerp === null ? (
                <line x1={sx(0)} y1={pad} x2={sx(0)} y2={H - pad} stroke="#E11D48" strokeWidth={2.2} strokeDasharray="5 3" />
              ) : (
                <line
                  x1={sx(-6)}
                  y1={sy(mPerp * -6 + cVal)}
                  x2={sx(6)}
                  y2={sy(mPerp * 6 + cVal)}
                  stroke="#E11D48"
                  strokeWidth={2.2}
                  strokeDasharray="5 3"
                />
              )
            )}
            <circle cx={sx(0)} cy={sy(cVal)} r={4.5} fill="#0F172A" />
          </svg>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <label className="block">
              <div className="flex justify-between font-semibold mb-1">
                <span>Rise (فرق الصادات — بسط الميل)</span>
                <span dir="ltr" className="font-mono inline-block tabular-nums text-sky-700">{mNum}</span>
              </div>
              <input type="range" min={-4} max={4} value={mNum} onChange={(e) => setMNum(Number(e.target.value))} className="w-full accent-sky-600" />
            </label>
            <label className="block">
              <div className="flex justify-between font-semibold mb-1">
                <span>Run (فرق السينات — مقام الميل)</span>
                <span dir="ltr" className="font-mono inline-block tabular-nums text-sky-700">{mDen}</span>
              </div>
              <input type="range" min={1} max={4} value={mDen} onChange={(e) => setMDen(Number(e.target.value))} className="w-full accent-sky-600" />
            </label>
            <label className="block">
              <div className="flex justify-between font-semibold mb-1">
                <span>y-intercept (<span dir="ltr" className="inline-block font-mono">c</span> — المقطع الصادي)</span>
                <span dir="ltr" className="font-mono inline-block tabular-nums text-sky-700">{cVal}</span>
              </div>
              <input type="range" min={-4} max={4} value={cVal} onChange={(e) => setCVal(Number(e.target.value))} className="w-full accent-sky-600" />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200">
              <div className="text-sky-700 font-semibold mb-1">Original Slope (m₁ — الميل)</div>
              <MathInline latex={`\\frac{${mNum}}{${mDen}} \\ (${angleDeg}^\\circ)`} className="font-bold" />
            </div>
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200">
              <div className="text-rose-700 font-semibold mb-1">Perpendicular (m⊥ — العمودي)</div>
              <MathInline
                latex={mNum === 0 ? '\\text{undefined}' : `\\frac{${-mDen * Math.sign(mNum)}}{${Math.abs(mNum)}}`}
                className="font-bold"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
