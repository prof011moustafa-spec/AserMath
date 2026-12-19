import React, { useState } from 'react';
import { ShieldAlert, Sparkles } from 'lucide-react';
import { MathBlock, MathInline, MathText } from '../MathText';

// 1. PowerDecoderLab (U1.S1, U1.S2, U1.S3, P1)
export const PowerDecoderLab: React.FC = () => {
  const [m, setM] = useState(3);
  const [n, setN] = useState(4);
  const [mode, setMode] = useState<'grid' | 'prime'>('grid');
  const [composite, setComposite] = useState<8 | 9 | 16 | 18 | 25 | 27 | 49 | 64>(18);

  const primeBreakdown: Record<number, { latex: string; explainAr: string }> = {
    8: { latex: '8^x = (2^3)^x = 2^{3x}', explainAr: 'الـ 8 هي $2 \\times 2 \\times 2 = 2^3$، فنضرب الأس 3 في $x$.' },
    9: { latex: '9^x = (3^2)^x = 3^{2x}', explainAr: 'الـ 9 هي $3 \\times 3 = 3^2$، ممتازة لحل $9^x = 27$!' },
    16: { latex: '16^{x-2} = (2^4)^{x-2} = 2^{4x-8}', explainAr: 'وزّع الـ 4 على القوس $(x - 2)$ كله!' },
    18: { latex: '18^x = (2 \\times 3^2)^x = 2^x \\times 3^{2x}', explainAr: 'قناع الـ 18 الشهير في النماذج 2 و 8!' },
    25: { latex: '25^{2x} = (5^2)^{2x} = 5^{4x}', explainAr: '25 هي $5^2$، ولما نرفعها لـ $2x$ نضرب $2 \\times 2x = 4x$.' },
    27: { latex: '27^n = (3^3)^n = 3^{3n}', explainAr: '27 هي $3^3$، تظهر في النموذج 3 و 6!' },
    49: { latex: '49^x = (7^2)^x = 7^{2x}', explainAr: '49 هي $7^2$، تظهر في النموذج 5!' },
    64: { latex: '64 = 2^6 = 4^3 = 8^2', explainAr: '64 ليها 3 أقنعة: $2^6$ أو $4^3$ أو $8^2$ حسب الأساس اللي في المسألة!' },
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Power Decoder Lab — مختبر فك شفرة القوى والأسس</h3>
          <p className="text-xs text-slate-600 mt-0.5">جرّب بإيدك ليه بنضرب الـ Exponents في Power of a Power وازاي بنفك أقنعة الـ Prime Bases</p>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('grid')}
            className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
              mode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Power of a Power Grid (شبكة قوة القوة)
          </button>
          <button
            type="button"
            onClick={() => setMode('prime')}
            className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
              mode === 'prime' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Prime Base Masks (أقنعة الأساس الأولي)
          </button>
        </div>
      </div>

      {mode === 'grid' ? (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span>Inner Exponent (<span dir="ltr" className="inline-block font-mono">m</span> — الأس الداخلي في كل صف)</span>
                <span dir="ltr" className="font-mono inline-block tabular-nums text-sky-700">{m}</span>
              </div>
              <input
                type="range"
                min={2}
                max={6}
                value={m}
                onChange={(e) => setM(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </label>
            <label className="block bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span>Outer Exponent (<span dir="ltr" className="inline-block font-mono">n</span> — الأس الخارجي / عدد الصفوف)</span>
                <span dir="ltr" className="font-mono inline-block tabular-nums text-sky-700">{n}</span>
              </div>
              <input
                type="range"
                min={2}
                max={6}
                value={n}
                onChange={(e) => setN(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </label>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <MathBlock latex={`(a^{${m}})^{${n}} = a^{${m} \\times ${n}} = a^{${m * n}}`} />
            <div dir="ltr" className="mt-3 space-y-1.5 flex flex-col items-center">
              {Array.from({ length: n }).map((_, rIdx) => (
                <div key={rIdx} className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono text-slate-400 w-10 text-right">Row {rIdx + 1}:</span>
                  {Array.from({ length: m }).map((__, cIdx) => (
                    <span
                      key={cIdx}
                      className="w-8 h-8 rounded-lg bg-sky-600 text-white font-mono text-xs font-bold inline-flex items-center justify-center shadow-xs"
                    >
                      a
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-slate-700 mt-3 font-medium">
              إجمالي عدد الـ <MathInline latex="a" /> المضروبين في بعض = <strong className="text-sky-700 font-mono">{m * n}</strong> (مش {m + n}!)
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {([8, 9, 16, 18, 25, 27, 49, 64] as const).map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setComposite(num)}
                className={`px-3.5 py-2 rounded-lg font-mono text-sm font-bold border cursor-pointer transition-colors ${
                  composite === num
                    ? 'bg-slate-900 !text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
          <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 text-center">
            <MathBlock latex={primeBreakdown[composite].latex} />
            <MathText text={primeBreakdown[composite].explainAr} className="text-sm text-slate-800 mt-2 font-medium" />
          </div>
        </div>
      )}
    </div>
  );
};

// 2. AlgebraTilesFactorLab (P3, U2.S3)
export const AlgebraTilesFactorLab: React.FC = () => {
  const [p, setP] = useState(-2);
  const [q, setQ] = useState(-3);
  const b = p + q;
  const c = p * q;

  const fmtTerm = (val: number) => (val >= 0 ? `+ ${val}` : `- ${Math.abs(val)}`);
  const exprLatex = `x^2 ${b === 0 ? '' : b > 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`} ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`}`;
  const factoredLatex = `(x ${fmtTerm(p)})(x ${fmtTerm(q)})`;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-bold text-slate-900 mb-1">Algebra Tiles Factorization — مختبر بلاطات التحليل الجبري</h3>
      <p className="text-xs text-slate-600 mb-4">غيّر الرقمين <span dir="ltr" className="inline-block font-mono">p, q</span> وشوف إزاي حاصل ضربهم بيدي الـ Constant Term ومجموعهم بيدي الـ Coefficient of x</p>

      <div className="grid sm:grid-cols-2 gap-4 mb-4">
        <label className="block bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="flex justify-between text-xs font-semibold mb-1">
            <span>First Factor (<span dir="ltr" className="inline-block font-mono">p</span> — العدد الأول)</span>
            <span dir="ltr" className="font-mono inline-block tabular-nums text-sky-700">{p}</span>
          </div>
          <input type="range" min={-5} max={5} value={p} onChange={(e) => setP(Number(e.target.value))} className="w-full accent-sky-600" />
        </label>
        <label className="block bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="flex justify-between text-xs font-semibold mb-1">
            <span>Second Factor (<span dir="ltr" className="inline-block font-mono">q</span> — العدد الثاني)</span>
            <span dir="ltr" className="font-mono inline-block tabular-nums text-sky-700">{q}</span>
          </div>
          <input type="range" min={-5} max={5} value={q} onChange={(e) => setQ(Number(e.target.value))} className="w-full accent-sky-600" />
        </label>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid md:grid-cols-2 gap-4 items-center">
        <div>
          <MathBlock latex={`${exprLatex} = ${factoredLatex}`} />
          <div className="mt-3 space-y-1.5 text-xs text-slate-700">
            <p>• Sum (المجموع) = Coefficient of <MathInline latex="x" /> (معامل <MathInline latex="x" />): <span dir="ltr" className="font-mono inline-block tabular-nums font-bold text-sky-700">{p} + ({q}) = {b}</span></p>
            <p>• Product (حاصل الضرب) = Constant Term (الحد المطلق): <span dir="ltr" className="font-mono inline-block tabular-nums font-bold text-emerald-700">{p} × ({q}) = {c}</span></p>
            <p>• Set of Zeroes <MathInline latex="Z(f)" /> (مجموعة أصفار الدالة): <MathInline latex={`\\{${-p}, ${-q}\\}`} /></p>
          </div>
        </div>

        {/* Visual Area Model */}
        <div dir="ltr" className="mx-auto w-56">
          <div className="grid grid-cols-2 text-center font-mono text-xs border-2 border-slate-800 rounded-lg overflow-hidden">
            <div className="p-4 bg-sky-100 border-r border-b border-slate-400 font-bold text-sky-900">x²</div>
            <div className="p-4 bg-emerald-100 border-b border-slate-400 font-bold text-emerald-900">{q}x</div>
            <div className="p-4 bg-amber-100 border-r border-slate-400 font-bold text-amber-900">{p}x</div>
            <div className="p-4 bg-rose-100 font-bold text-rose-900">{c}</div>
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1 px-2">
            <span>width: x {fmtTerm(q)}</span>
            <span>height: x {fmtTerm(p)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// 3. RationalDomainShieldLab (U2.S4, U2.S5, U2.S6)
export const RationalDomainShieldLab: React.FC = () => {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [op, setOp] = useState<'div' | 'add'>('div');

  const scenarios = {
    div: {
      title: 'قسمة كسرين جبريين (مثل النموذج 1 سؤال 13)',
      raw: 'f(x) = \\frac{x^2 - 4}{x^2 - x - 2} \\div \\frac{x^2 + 5x + 6}{x^2 + 2x - 3}',
      factored: 'f(x) = \\frac{(x-2)(x+2)}{(x-2)(x+1)} \\div \\frac{(x+2)(x+3)}{(x-1)(x+3)}',
      excluded: [-3, -2, -1, 1, 2],
      domainNote: 'في القسمة ÷ استبعدنا أصفار المقام الأول $(-1, 2)$ + مقام الثاني $(1, -3)$ + بسط الثاني $(-2, -3)$!',
      simplified: 'f(x) = \\frac{(x-2)(x+2)}{(x-2)(x+1)} \\times \\frac{(x-1)(x+3)}{(x+2)(x+3)} = \\frac{x-1}{x+1}',
    },
    add: {
      title: 'جمع كسرين جبريين (مثل النموذج 6 سؤال 13)',
      raw: 'f(x) = \\frac{x^2 + x}{x^2 + 3x + 2} + \\frac{2x}{x^2 + 2x}',
      factored: 'f(x) = \\frac{x(x+1)}{(x+1)(x+2)} + \\frac{2x}{x(x+2)}',
      excluded: [-2, -1, 0],
      domainNote: 'في الجمع + نستخرج أصفار المقامين معاً قبل اختصار كل كسر لوحده!',
      simplified: 'f(x) = \\frac{x}{x+2} + \\frac{2}{x+2} = \\frac{x+2}{x+2} = 1',
    },
  };

  const s = scenarios[op];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            Rational Domain Shield — درع المجال الأحمر والكسور الجبرية
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">القانون الذهبي: Factorize (حلل) ← Lock Domain Shield (قفل درع المجال) ← Cancel (اختصر)!</p>
        </div>
        <div className="flex gap-1.5 bg-slate-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => { setOp('div'); setStep(0); }}
            className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${op === 'div' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
          >
            Division (÷ قسمة)
          </button>
          <button
            type="button"
            onClick={() => { setOp('add'); setStep(0); }}
            className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${op === 'add' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
          >
            Addition (+ جمع)
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {[
          '1. Original (الكسر الأصلي)',
          '2. Factorization (التحليل)',
          '3. Domain Shield (درع المجال)',
          '4. Simplest Form (الاختصار الآمن)',
        ].map((lbl, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setStep(idx as 0 | 1 | 2 | 3)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
              step === idx
                ? 'bg-slate-900 !text-white border-slate-900'
                : idx < step
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <p className="text-xs font-semibold text-slate-500">{s.title}</p>
        {step === 0 && <MathBlock latex={s.raw} />}
        {step === 1 && <MathBlock latex={s.factored} />}
        {step >= 2 && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-bold text-rose-800">Domain Shield Locked (درع المجال مقفول قبل الشطب):</span>
              <MathInline latex={`D_f = \\mathbb{R} \\setminus \\{${s.excluded.join(', ')}\\}`} className="font-bold text-rose-900" />
            </div>
            <MathText text={s.domainNote} className="text-xs text-rose-800" />
          </div>
        )}
        {step === 3 && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <MathBlock latex={s.simplified} />
          </div>
        )}
      </div>
    </div>
  );
};

// 4. ParabolaVertexLab (U2.S1, U2.S2, P2)
export const ParabolaVertexLab: React.FC = () => {
  const [a, setA] = useState(1);
  const [h, setH] = useState(2);
  const [k, setK] = useState(-1);

  const W = 320;
  const H = 240;
  const pad = 24;
  const xMin = -5;
  const xMax = 6;
  const yMin = -6;
  const yMax = 8;
  const sx = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * (W - 2 * pad);
  const sy = (y: number) => H - pad - ((y - yMin) / (yMax - yMin)) * (H - 2 * pad);

  const pts: string[] = [];
  for (let x = xMin; x <= xMax; x += 0.12) {
    const y = a * (x - h) * (x - h) + k;
    if (y >= yMin - 1 && y <= yMax + 1) {
      pts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
    }
  }

  const hStr = h === 0 ? 'x^2' : h > 0 ? `(x - ${h})^2` : `(x + ${Math.abs(h)})^2`;
  const kStr = k === 0 ? '' : k > 0 ? ` + ${k}` : ` - ${Math.abs(k)}`;
  const aPrefix = a === 1 ? '' : a === -1 ? '-' : `${a}`;
  const xTable = [h - 2, h - 1, h, h + 1, h + 2];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-sky-600" />
            Parabola Vertex Lab — مختبر الدالة التربيعية ورأس المنحنى
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">حرّك الـ Sliders وشوف الـ Vertex والـ Axis of Symmetry والجدول المتماثل بيتحركوا معاك لحظياً</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 items-center">
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200 text-center">
            <MathBlock latex={`f(x) = ${aPrefix}${hStr}${kStr}`} />
          </div>

          <div className="space-y-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-700">Direction of Opening (<span dir="ltr" className="inline-block font-mono">a</span> — اتجاه الفتحة)</span>
              <div className="flex gap-1.5">
                {[-1, 1].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setA(val)}
                    className={`px-2.5 py-1 rounded font-bold cursor-pointer border inline-flex items-center gap-1 ${
                      a === val ? 'bg-slate-900 !text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    <span dir="ltr" className="font-mono inline-block">{val > 0 ? 'a = +1' : 'a = -1'}</span>
                    <span>{val > 0 ? '(Up ∪ لأعلى)' : '(Down ∩ لأسفل)'}</span>
                  </button>
                ))}
              </div>
            </div>
            <label className="block">
              <div className="flex justify-between font-semibold mb-1">
                <span>Horizontal Shift (<span dir="ltr" className="inline-block font-mono">h</span> — الإزاحة الأفقية، بتتعكس جوه القوس!)</span>
                <span dir="ltr" className="font-mono inline-block tabular-nums text-sky-700">{h}</span>
              </div>
              <input type="range" min={-3} max={4} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-sky-600" />
            </label>
            <label className="block">
              <div className="flex justify-between font-semibold mb-1">
                <span>Vertical Shift (<span dir="ltr" className="inline-block font-mono">k</span> — الإزاحة الرأسية / قيمة الـ Min-Max)</span>
                <span dir="ltr" className="font-mono inline-block tabular-nums text-sky-700">{k}</span>
              </div>
              <input type="range" min={-4} max={5} value={k} onChange={(e) => setK(Number(e.target.value))} className="w-full accent-sky-600" />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-500">Vertex (الرأس)</div>
              <div dir="ltr" className="font-mono tabular-nums font-bold text-slate-900 mt-0.5">({h}, {k})</div>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-500">Axis (التماثل)</div>
              <div dir="ltr" className="font-mono tabular-nums font-bold text-sky-700 mt-0.5">x = {h}</div>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-500">{a > 0 ? 'Minimum (صغرى)' : 'Maximum (عظمى)'}</div>
              <div dir="ltr" className="font-mono tabular-nums font-bold text-emerald-700 mt-0.5">{k}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3">
          <div dir="ltr" className="rounded-xl border border-slate-200 bg-white p-2">
            {(() => {
              const vxPx = sx(h);
              const vyPx = sy(k);
              const xAxisY = sy(0);
              const labelText = `Vertex (${h}, ${k})`;
              const boxW = Math.max(76, labelText.length * 6.2 + 12);
              const boxH = 18;
              // Offset horizontally away from the vertical dashed axis x = h
              const preferRight = vxPx + 10 + boxW <= W - pad - 2;
              const boxX = preferRight
                ? Math.min(W - pad - boxW - 2, vxPx + 10)
                : Math.max(pad + 2, vxPx - boxW - 10);
              let rawBoxY = a > 0 ? vyPx + 12 : vyPx - boxH - 12;
              // Avoid overlapping the x-axis line when vertex is close to y = 0
              if (Math.abs(rawBoxY + boxH / 2 - xAxisY) < 14) {
                rawBoxY = a > 0 ? Math.max(vyPx + 14, xAxisY + 8) : Math.min(vyPx - boxH - 14, xAxisY - boxH - 8);
              }
              const boxY = Math.max(pad + 2, Math.min(H - pad - boxH - 2, rawBoxY));
              const axisText = `x = ${h}`;
              const axisW = Math.max(38, axisText.length * 6.2 + 10);
              const axisX = Math.max(pad + 2, Math.min(W - pad - axisW - 2, vxPx - axisW / 2));
              return (
                <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
                  {Array.from({ length: 12 }, (_, i) => -5 + i).map((g) => (
                    <line key={`gx-${g}`} x1={sx(g)} y1={pad} x2={sx(g)} y2={H - pad} stroke="#E2E8F0" strokeWidth={1} />
                  ))}
                  {Array.from({ length: 15 }, (_, i) => -6 + i).map((g) => (
                    <line key={`gy-${g}`} x1={pad} y1={sy(g)} x2={W - pad} y2={sy(g)} stroke="#E2E8F0" strokeWidth={1} />
                  ))}
                  <line x1={pad} y1={xAxisY} x2={W - pad} y2={xAxisY} stroke="#0F172A" strokeWidth={1.6} />
                  <line x1={sx(0)} y1={pad} x2={sx(0)} y2={H - pad} stroke="#0F172A" strokeWidth={1.6} />
                  <text x={W - pad + 4} y={xAxisY + 3} fontSize="10" fontWeight="700" fill="#0F172A">x</text>
                  <text x={sx(0) + 5} y={pad + 8} fontSize="10" fontWeight="700" fill="#0F172A">y</text>
                  <line x1={vxPx} y1={pad} x2={vxPx} y2={H - pad} stroke="#0284C7" strokeWidth={1.5} strokeDasharray="4 4" />
                  <g>
                    <rect x={axisX} y={pad + 2} width={axisW} height={15} rx={4} fill="#FFFFFF" stroke="#BAE6FD" strokeWidth={1} />
                    <text x={axisX + axisW / 2} y={pad + 12.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369A1">
                      {axisText}
                    </text>
                  </g>
                  <polyline fill="none" stroke="#BE123C" strokeWidth={2.4} points={pts.join(' ')} />
                  <circle cx={vxPx} cy={vyPx} r={5} fill="#0284C7" stroke="#FFFFFF" strokeWidth={1.5} />
                  <line x1={vxPx} y1={vyPx} x2={preferRight ? boxX : boxX + boxW} y2={boxY + boxH / 2} stroke="#0284C7" strokeWidth={1} strokeDasharray="2 2" />
                  <g>
                    <rect x={boxX} y={boxY} width={boxW} height={boxH} rx={4} fill="#FFFFFF" stroke="#0284C7" strokeWidth={1.2} />
                    <text x={boxX + boxW / 2} y={boxY + 12.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369A1">
                      {labelText}
                    </text>
                  </g>
                </svg>
              );
            })()}
          </div>
          <div dir="ltr" className="w-full overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-xs font-mono text-center">
              <tbody>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-1 px-2 border-r border-slate-200">x</th>
                  {xTable.map((xv) => (
                    <td key={xv} className={`py-1 px-2 border-r border-slate-200 ${xv === h ? 'bg-sky-100 font-bold' : ''}`}>
                      {xv}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="py-1 px-2 border-r border-slate-200">f(x)</th>
                  {xTable.map((xv) => (
                    <td key={xv} className={`py-1 px-2 border-r border-slate-200 ${xv === h ? 'bg-sky-100 font-bold text-sky-800' : ''}`}>
                      {a * (xv - h) * (xv - h) + k}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
