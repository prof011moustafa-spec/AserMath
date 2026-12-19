import React, { useState } from 'react';
import { MathBlock, MathInline } from '../MathText';

// 9. StatsDispersionLab (U4.S1, U4.S2, P8)
export const StatsDispersionLab: React.FC = () => {
  const [values, setValues] = useState<number[]>([3, 5, 7, 9, 11]);

  const updateVal = (idx: number, next: number) => {
    setValues((prev) => prev.map((v, i) => (i === idx ? next : v)));
  };

  const sorted = [...values].sort((a, b) => a - b);
  const n = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const sumSq = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
  const sigma = Math.sqrt(sumSq / n);
  const range = sorted[n - 1] - sorted[0];
  const q1 = (sorted[0] + sorted[1]) / 2;
  const q3 = (sorted[3] + sorted[4]) / 2;
  const iqr = q3 - q1;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Stats Dispersion Lab — مختبر التشتت والانحراف المعياري</h3>
          <p className="text-xs text-slate-600 mt-0.5">حرّك أي قيمة وشوف الـ Arithmetic Mean (x̄) والـ Range والـ IQR والـ Standard Deviation (σ) قدامك!</p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setValues([3, 5, 7, 9, 11])}
            className="px-2.5 py-1 rounded text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            Model 1/2 Dataset (بيانات 1/2)
          </button>
          <button
            type="button"
            onClick={() => setValues([8, 8, 8, 8, 8])}
            className="px-2.5 py-1 rounded text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-pointer"
          >
            Dispersion = 0 (تشتت = 0)
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 items-start">
        <div className="space-y-3">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
            {values.map((v, idx) => (
              <label key={idx} className="flex items-center gap-3 text-xs">
                <span dir="ltr" className="font-mono inline-block tabular-nums font-bold text-slate-600 w-16 text-left">x{idx + 1} = {v}</span>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={v}
                  onChange={(e) => updateVal(idx, Number(e.target.value))}
                  className="flex-1 accent-violet-600"
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-600 font-semibold">Mean (x̄)</div>
              <div className="text-[10px] text-slate-400">الوسط الحسابي</div>
              <div dir="ltr" className="font-mono tabular-nums font-bold text-slate-900 mt-0.5">{mean.toFixed(1)}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-600 font-semibold">Range</div>
              <div className="text-[10px] text-slate-400">المدى</div>
              <div dir="ltr" className="font-mono tabular-nums font-bold text-sky-700 mt-0.5">{range}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-600 font-semibold">IQR</div>
              <div className="text-[10px] text-slate-400">المدى الربيعي</div>
              <div dir="ltr" className="font-mono tabular-nums font-bold text-amber-700 mt-0.5">{iqr.toFixed(1)}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-violet-50 border border-violet-200">
              <div className="text-violet-700 font-semibold">SD (σ)</div>
              <div className="text-[10px] text-violet-500">الانحراف المعياري</div>
              <div dir="ltr" className="font-mono tabular-nums font-bold text-violet-900 mt-0.5">{sigma.toFixed(2)}</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-violet-50/70 border border-violet-200 text-center">
            <MathBlock latex={`\\sigma = \\sqrt{\\frac{${sumSq.toFixed(1)}}{${n}}} \\approx ${sigma.toFixed(2)}`} />
          </div>
        </div>

        <div dir="ltr" className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-xs font-mono text-center border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2 px-2 border-r border-slate-200"><MathInline latex="x" /></th>
                <th className="py-2 px-2 border-r border-slate-200"><MathInline latex="x - \bar{x}" /></th>
                <th className="py-2 px-2"><MathInline latex="(x - \bar{x})^2" /></th>
              </tr>
            </thead>
            <tbody>
              {values.map((v, i) => {
                const diff = v - mean;
                return (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="py-1.5 px-2 font-bold border-r border-slate-200">{v}</td>
                    <td className="py-1.5 px-2 border-r border-slate-200">{diff.toFixed(1)}</td>
                    <td className="py-1.5 px-2 font-semibold text-violet-700">{(diff * diff).toFixed(2)}</td>
                  </tr>
                );
              })}
              <tr className="bg-slate-50 font-bold">
                <td className="py-2 px-2 border-r border-slate-200 font-sans">Total</td>
                <td className="py-2 px-2 border-r border-slate-200 text-emerald-700">0.0 ✓</td>
                <td className="py-2 px-2 text-violet-900">{sumSq.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
