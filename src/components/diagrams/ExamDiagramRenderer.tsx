import React, { useState } from 'react';
import { DiagramSpec } from '../../types/math';
import { MathInline } from '../MathText';

interface ExamDiagramRendererProps {
  spec: DiagramSpec;
  revealSolution?: boolean;
}

export const ExamDiagramRenderer: React.FC<ExamDiagramRendererProps> = ({
  spec,
  revealSolution = false,
}) => {
  const [highlight, setHighlight] = useState<string | null>(null);

  if (spec.kind === 'stem_and_leaf') {
    return (
      <div dir="ltr" className="my-3 inline-block rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="px-3 py-1.5 bg-slate-50 border-b border-slate-200 text-xs font-mono font-semibold text-slate-700">
          {spec.keyText}
        </div>
        <table className="text-sm font-mono">
          <thead>
            <tr className="bg-slate-100 text-slate-700">
              <th className="px-4 py-1.5 border-r-2 border-slate-400 text-center">Stem</th>
              <th className="px-4 py-1.5 text-left">Leaves</th>
            </tr>
          </thead>
          <tbody>
            {spec.rows.map((r, i) => (
              <tr key={i} className="border-t border-slate-200 hover:bg-sky-50/60">
                <td className="px-4 py-1.5 border-r-2 border-slate-400 font-bold text-center text-slate-900">
                  {r.stem}
                </td>
                <td className="px-4 py-1.5 tracking-widest text-slate-800">
                  {r.leaves.map((lv, j) => {
                    const isMin = i === 0 && j === 0;
                    const isMax = i === spec.rows.length - 1 && j === r.leaves.length - 1;
                    return (
                      <span
                        key={j}
                        className={`inline-block px-1 rounded ${
                          revealSolution && (isMin || isMax)
                            ? 'bg-emerald-100 text-emerald-800 font-bold'
                            : ''
                        }`}
                      >
                        {lv}
                      </span>
                    );
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (spec.kind === 'frequency_table') {
    const totalF = spec.frequencies.reduce((a, b) => a + b, 0);
    return (
      <div dir="ltr" className="my-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm font-mono text-center border-collapse">
          <tbody>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-3 py-2 text-left font-sans font-semibold text-slate-800 border-r border-slate-200">
                {spec.row1Header}
              </th>
              {spec.values.map((v, i) => (
                <td key={i} className="px-3 py-2 font-bold text-slate-900 border-r border-slate-200">
                  {v}
                </td>
              ))}
              {spec.showTotal && <td className="px-3 py-2 font-sans font-bold text-sky-800">Total</td>}
            </tr>
            <tr>
              <th className="px-3 py-2 text-left font-sans font-semibold text-slate-700 border-r border-slate-200">
                {spec.row2Header}
              </th>
              {spec.frequencies.map((f, i) => (
                <td key={i} className="px-3 py-2 text-slate-800 border-r border-slate-200">
                  {f}
                </td>
              ))}
              {spec.showTotal && <td className="px-3 py-2 font-bold text-sky-800">{totalF}</td>}
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (spec.kind === 'sd_raw_table') {
    const n = spec.values.length;
    const mean = spec.values.reduce((a, b) => a + b, 0) / n;
    const sumSq = spec.values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
    return (
      <div dir="ltr" className="my-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm font-mono text-center border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
              <th className="px-3 py-2 border-r border-slate-200">
                <MathInline latex="x" />
              </th>
              <th className="px-3 py-2 border-r border-slate-200">
                <MathInline latex="x - \bar{x}" />
              </th>
              <th className="px-3 py-2">
                <MathInline latex="(x - \bar{x})^2" />
              </th>
            </tr>
          </thead>
          <tbody>
            {spec.values.map((v, idx) => {
              const diff = v - mean;
              const sq = diff * diff;
              return (
                <tr key={idx} className="border-b border-slate-100 hover:bg-sky-50/40">
                  <td className="px-3 py-1.5 font-semibold border-r border-slate-200">{v}</td>
                  <td className="px-3 py-1.5 border-r border-slate-200 text-slate-700">
                    {revealSolution ? diff : '—'}
                  </td>
                  <td className="px-3 py-1.5 font-semibold text-sky-800">
                    {revealSolution ? sq : '—'}
                  </td>
                </tr>
              );
            })}
            <tr className="bg-slate-50 font-bold">
              <td className="px-3 py-2 border-r border-slate-200 font-sans">Total</td>
              <td className="px-3 py-2 border-r border-slate-200">{revealSolution ? '0' : '—'}</td>
              <td className="px-3 py-2 text-emerald-700">{revealSolution ? sumSq : '—'}</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (spec.kind === 'parabola_graph') {
    const showCurve = Boolean(spec.showCurveInitially || revealSolution);
    const xMin = Math.min(-3, ...spec.xValues) - 1;
    const xMax = Math.max(4, ...spec.xValues) + 1;
    const yMin = spec.yMin ?? -4;
    const yMax = spec.yMax ?? 10;
    const W = 320;
    const H = 260;
    const pad = 28;
    const sx = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * (W - 2 * pad);
    const sy = (y: number) => H - pad - ((y - yMin) / (yMax - yMin)) * (H - 2 * pad);

    const pts: string[] = [];
    for (let x = xMin; x <= xMax; x += 0.15) {
      const y = spec.a * x * x + spec.b * x + spec.c;
      if (y >= yMin - 1 && y <= yMax + 1) {
        pts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
      }
    }

    const [vx, vy] = spec.vertex;

    return (
      <div className="my-3 flex flex-col sm:flex-row gap-4 items-start">
        <div dir="ltr" className="rounded-xl border border-slate-200 bg-white p-2 shadow-xs">
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block">
            {/* Grid */}
            {Array.from({ length: Math.floor(xMax - xMin) + 1 }, (_, i) => Math.ceil(xMin) + i).map((gx) => (
              <g key={`gx-${gx}`}>
                <line x1={sx(gx)} y1={pad} x2={sx(gx)} y2={H - pad} stroke="#E2E8F0" strokeWidth={1} />
                {gx !== 0 && (
                  <text x={sx(gx)} y={sy(0) + 12} textAnchor="middle" fontSize="9" fill="#64748B">
                    {gx}
                  </text>
                )}
              </g>
            ))}
            {Array.from({ length: Math.floor(yMax - yMin) + 1 }, (_, i) => Math.ceil(yMin) + i)
              .filter((gy) => (yMax - yMin > 12 ? gy % 2 === 0 : true))
              .map((gy) => (
                <g key={`gy-${gy}`}>
                  <line x1={pad} y1={sy(gy)} x2={W - pad} y2={sy(gy)} stroke="#E2E8F0" strokeWidth={1} />
                  {gy !== 0 && (
                    <text x={sx(0) - 6} y={sy(gy) + 3} textAnchor="end" fontSize="9" fill="#64748B">
                      {gy}
                    </text>
                  )}
                </g>
              ))}
            {/* Axes */}
            <line x1={pad} y1={sy(0)} x2={W - pad} y2={sy(0)} stroke="#0F172A" strokeWidth={1.6} />
            <line x1={sx(0)} y1={pad} x2={sx(0)} y2={H - pad} stroke="#0F172A" strokeWidth={1.6} />
            <text x={sx(0) - 5} y={sy(0) + 12} textAnchor="end" fontSize="9" fontWeight="700" fill="#475569">O</text>
            <text x={W - pad + 8} y={sy(0) + 3} fontSize="10" fontWeight="700" fill="#0F172A">x</text>
            <text x={sx(0) + 5} y={pad - 6} fontSize="10" fontWeight="700" fill="#0F172A">y</text>

            {/* Axis of symmetry */}
            {showCurve && (() => {
              const vxPx = sx(vx);
              const axisText = `x = ${vx}`;
              const axisW = Math.max(38, axisText.length * 6.2 + 10);
              const axisX = Math.max(pad + 2, Math.min(W - pad - axisW - 2, vxPx - axisW / 2));
              return (
                <g>
                  <line
                    x1={vxPx}
                    y1={pad}
                    x2={vxPx}
                    y2={H - pad}
                    stroke="#0284C7"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                  />
                  <rect x={axisX} y={pad + 2} width={axisW} height={15} rx={4} fill="#FFFFFF" stroke="#BAE6FD" strokeWidth={1} />
                  <text x={axisX + axisW / 2} y={pad + 12.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369A1">
                    {axisText}
                  </text>
                </g>
              );
            })()}

            {/* Curve */}
            {showCurve && pts.length > 1 && (
              <polyline fill="none" stroke="#BE123C" strokeWidth={2.4} points={pts.join(' ')} />
            )}

            {/* Plotted points */}
            {showCurve &&
              spec.xValues.map((xv) => {
                const yv = spec.a * xv * xv + spec.b * xv + spec.c;
                if (yv < yMin || yv > yMax) return null;
                const isVertex = xv === vx;
                return (
                  <circle
                    key={xv}
                    cx={sx(xv)}
                    cy={sy(yv)}
                    r={isVertex ? 4.8 : 3.2}
                    fill={isVertex ? '#0284C7' : '#BE123C'}
                    stroke="#FFFFFF"
                    strokeWidth={1.4}
                  />
                );
              })}

            {/* Vertex callout pill offset cleanly away from curve opening, x-axis & dashed axis line */}
            {showCurve && (() => {
              const vxPx = sx(vx);
              const vyPx = sy(vy);
              const labelText = `Vertex (${vx}, ${vy})`;
              const boxW = Math.max(82, labelText.length * 6.0 + 12);
              const boxH = 18;
              const placeRight = vxPx + 14 + boxW <= W - pad - 2;
              const rawBoxX = placeRight ? vxPx + 12 : vxPx - 12 - boxW;
              const boxX = Math.max(pad + 2, Math.min(W - pad - boxW - 2, rawBoxX));
              const preferBelow = spec.a > 0;
              let boxY = preferBelow ? vyPx + 10 : vyPx - boxH - 10;
              // Keep clear of x-axis and its tick labels
              if (boxY < sy(0) + 15 && boxY + boxH > sy(0) - 6) {
                boxY = preferBelow
                  ? Math.min(H - pad - boxH - 2, sy(0) + 16)
                  : Math.max(pad + 22, sy(0) - boxH - 10);
              }
              boxY = Math.max(pad + 22, Math.min(H - pad - boxH - 2, boxY));
              const anchorX = placeRight ? boxX : boxX + boxW;
              const anchorY = boxY + boxH / 2;
              return (
                <g>
                  <line
                    x1={vxPx}
                    y1={vyPx}
                    x2={anchorX}
                    y2={anchorY}
                    stroke="#0284C7"
                    strokeWidth={1.1}
                    strokeDasharray="2 2"
                  />
                  <rect x={boxX} y={boxY} width={boxW} height={boxH} rx={4} fill="#FFFFFF" stroke="#0284C7" strokeWidth={1.2} />
                  <text x={boxX + boxW / 2} y={boxY + 12.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369A1">
                    {labelText}
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>

        {!spec.showCurveInitially && (
          <div dir="ltr" className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="text-xs font-mono text-center border-collapse">
              <tbody>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-2.5 py-2 border-r border-slate-200 font-bold">x</th>
                  {spec.xValues.map((xv) => (
                    <td key={xv} className="px-2.5 py-2 border-r border-slate-200 font-bold text-slate-800">
                      {xv}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="px-2.5 py-2 border-r border-slate-200 font-bold">f(x)</th>
                  {spec.xValues.map((xv) => {
                    const yv = spec.a * xv * xv + spec.b * xv + spec.c;
                    return (
                      <td
                        key={xv}
                        className={`px-2.5 py-2 border-r border-slate-200 ${
                          revealSolution && xv === vx ? 'bg-sky-50 text-sky-800 font-bold' : 'text-slate-700'
                        }`}
                      >
                        {revealSolution ? yv : ''}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  if (spec.kind === 'dilation_grid') {
    const showImg = Boolean(spec.showImageInitially || revealSolution);
    const W = 320;
    const H = 260;
    const pad = 24;
    const xMin = -6;
    const xMax = 6;
    const yMin = -7;
    const yMax = 6;
    const sx = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * (W - 2 * pad);
    const sy = (y: number) => H - pad - ((y - yMin) / (yMax - yMin)) * (H - 2 * pad);

    const origPoly = spec.vertices.map((v) => `${sx(v.x)},${sy(v.y)}`).join(' ');
    const imgVerts = spec.vertices.map((v) => ({
      label: `${v.label}'`,
      x: v.x * spec.scaleFactor,
      y: v.y * spec.scaleFactor,
    }));
    const imgPoly = imgVerts.map((v) => `${sx(v.x)},${sy(v.y)}`).join(' ');

    return (
      <div dir="ltr" className="my-3 inline-block rounded-xl border border-slate-200 bg-white p-2 shadow-xs">
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          {Array.from({ length: 13 }, (_, i) => -6 + i).map((g) => (
            <g key={`vx-${g}`}>
              <line x1={sx(g)} y1={pad} x2={sx(g)} y2={H - pad} stroke="#E2E8F0" strokeWidth={1} />
              {g !== 0 && g % 2 === 0 && (
                <text x={sx(g)} y={sy(0) + 11} textAnchor="middle" fontSize="8.5" fill="#64748B">
                  {g}
                </text>
              )}
            </g>
          ))}
          {Array.from({ length: 14 }, (_, i) => -7 + i).map((g) => (
            <g key={`hy-${g}`}>
              <line x1={pad} y1={sy(g)} x2={W - pad} y2={sy(g)} stroke="#E2E8F0" strokeWidth={1} />
              {g !== 0 && g % 2 === 0 && (
                <text x={sx(0) - 5} y={sy(g) + 3} textAnchor="end" fontSize="8.5" fill="#64748B">
                  {g}
                </text>
              )}
            </g>
          ))}
          <line x1={pad} y1={sy(0)} x2={W - pad} y2={sy(0)} stroke="#0F172A" strokeWidth={1.6} />
          <line x1={sx(0)} y1={pad} x2={sx(0)} y2={H - pad} stroke="#0F172A" strokeWidth={1.6} />
          <text x={sx(0) - 5} y={sy(0) + 11} textAnchor="end" fontSize="9" fontWeight="700" fill="#475569">O</text>
          <text x={W - pad + 7} y={sy(0) + 3} fontSize="10" fontWeight="700" fill="#0F172A">x</text>
          <text x={sx(0) + 5} y={pad - 6} fontSize="10" fontWeight="700" fill="#0F172A">y</text>

          {/* Rays from O */}
          {showImg &&
            spec.vertices.map((v) => (
              <line
                key={`ray-${v.label}`}
                x1={sx(0)}
                y1={sy(0)}
                x2={sx(v.x)}
                y2={sy(v.y)}
                stroke="#94A3B8"
                strokeDasharray="3 3"
                strokeWidth={1}
              />
            ))}

          <polygon points={origPoly} fill="rgba(2,132,199,0.12)" stroke="#0284C7" strokeWidth={2} />
          {spec.vertices.map((v) => (
            <g key={v.label}>
              <circle cx={sx(v.x)} cy={sy(v.y)} r={3.5} fill="#0284C7" />
              <text x={sx(v.x) + 5} y={sy(v.y) - 5} fontSize="10" fontWeight="700" fill="#0369A1">
                {v.label}({v.x},{v.y})
              </text>
            </g>
          ))}

          {showImg && (
            <>
              <polygon points={imgPoly} fill="rgba(225,29,72,0.14)" stroke="#E11D48" strokeWidth={2} />
              {imgVerts.map((v) => (
                <g key={v.label}>
                  <circle cx={sx(v.x)} cy={sy(v.y)} r={3.5} fill="#E11D48" />
                  <text x={sx(v.x) + 5} y={sy(v.y) + 12} fontSize="10" fontWeight="700" fill="#BE123C">
                    {v.label}({v.x},{v.y})
                  </text>
                </g>
              ))}
            </>
          )}
        </svg>
      </div>
    );
  }

  // Navy vs Light Geometric SVG diagrams
  const isNavy =
    spec.kind === 'similar_right_triangles_pair' ||
    spec.kind === 'nested_right_altitude' ||
    spec.kind === 'two_squares_similarity' ||
    spec.kind === 'parallelogram_coord' ||
    (spec.kind === 'right_triangle_trig' && spec.theme === 'navy') ||
    (spec.kind === 'bowtie_similarity' && spec.theme === 'navy');

  const bg = isNavy ? '#0B2460' : '#FFFFFF';
  const fg = isNavy ? '#FFFFFF' : '#0F172A';
  const accent = isNavy ? '#38BDF8' : '#0284C7';
  const gold = isNavy ? '#FBBF24' : '#D97706';

  return (
    <div
      dir="ltr"
      className={`my-3 inline-block rounded-xl overflow-hidden border ${
        isNavy ? 'border-slate-800 shadow-sm' : 'border-slate-200 shadow-xs'
      }`}
    >
      <svg width={380} height={205} viewBox="0 0 380 205" style={{ backgroundColor: bg }} className="block max-w-full h-auto">
        {spec.kind === 'similar_right_triangles_pair' && (
          <g>
            {/* Large triangle ABC */}
            <polygon
              points="40,165 205,165 110,45"
              fill={highlight === 't1' ? 'rgba(56,189,248,0.18)' : 'none'}
              stroke={fg}
              strokeWidth={2.4}
              onMouseEnter={() => setHighlight('t1')}
              onMouseLeave={() => setHighlight(null)}
              className="cursor-pointer"
            />
            <rect x="103" y="55" width="12" height="12" fill="none" stroke={accent} strokeWidth={1.6} transform="rotate(38 110 45)" />
            <text x="26" y="176" fill={fg} fontWeight="700" fontSize="14">{spec.tri1.vertices[0]}</text>
            <text x="210" y="176" fill={fg} fontWeight="700" fontSize="14">{spec.tri1.vertices[1]}</text>
            <text x="105" y="34" fill={fg} fontWeight="700" fontSize="14">{spec.tri1.vertices[2]}</text>
            <text x="50" y="102" fill={gold} fontWeight="700" fontSize="13" transform="rotate(-52 60 102)">
              {spec.tri1.sideLabel}
            </text>

            {/* Small triangle DEF */}
            <polygon
              points="250,165 352,165 292,98"
              fill={highlight === 't2' ? 'rgba(56,189,248,0.18)' : 'none'}
              stroke={fg}
              strokeWidth={2.4}
              onMouseEnter={() => setHighlight('t2')}
              onMouseLeave={() => setHighlight(null)}
              className="cursor-pointer"
            />
            <text x="236" y="176" fill={fg} fontWeight="700" fontSize="14">{spec.tri2.vertices[0]}</text>
            <text x="357" y="176" fill={fg} fontWeight="700" fontSize="14">{spec.tri2.vertices[1]}</text>
            <text x="288" y="88" fill={fg} fontWeight="700" fontSize="14">{spec.tri2.vertices[2]}</text>
            <text x="248" y="132" fill={gold} fontWeight="700" fontSize="12">{spec.tri2.legs[0]}</text>
            <text x="322" y="128" fill={gold} fontWeight="700" fontSize="12">{spec.tri2.legs[1]}</text>
            <text x="288" y="182" fill={accent} fontWeight="700" fontSize="12">{spec.tri2.hyp}</text>
          </g>
        )}

        {spec.kind === 'right_triangle_trig' && spec.orientation === 'isosceles-alt' && (
          <g>
            <polygon points="95,165 285,165 190,32" fill="none" stroke={fg} strokeWidth={2.4} />
            <line x1="190" y1="32" x2="190" y2="165" stroke={accent} strokeWidth={2} strokeDasharray="4 3" />
            <rect x="190" y="151" width="14" height="14" fill="none" stroke={fg} strokeWidth={1.6} />
            <text x="80" y="175" fill={fg} fontWeight="700" fontSize="14">A</text>
            <text x="186" y="182" fill={fg} fontWeight="700" fontSize="14">D</text>
            <text x="292" y="175" fill={fg} fontWeight="700" fontSize="14">B</text>
            <text x="186" y="23" fill={fg} fontWeight="700" fontSize="14">C</text>
            <text x="104" y="102" fill={gold} fontWeight="700" fontSize="13">{spec.sides.ab}</text>
            <text x="246" y="102" fill={gold} fontWeight="700" fontSize="13">{spec.sides.bc}</text>
            <text x="172" y="197" fill={accent} fontWeight="700" fontSize="13">{spec.sides.ac}</text>
          </g>
        )}

        {spec.kind === 'right_triangle_trig' && spec.orientation !== 'isosceles-alt' && (
          <g>
            {spec.orientation === 'top-right-angle' ? (
              <>
                <polygon points="60,165 320,165 140,42" fill="none" stroke={fg} strokeWidth={2.4} />
                <rect x="136" y="54" width="13" height="13" fill="none" stroke={accent} strokeWidth={1.8} transform="rotate(35 140 42)" />
                {spec.angleLabel && (
                  <text x="95" y="152" fill={gold} fontWeight="700" fontSize="14">{spec.angleLabel.text}</text>
                )}
                {spec.sides.opp && <text x="225" y="92" fill={gold} fontWeight="700" fontSize="14">{spec.sides.opp}</text>}
                {spec.sides.adj && <text x="66" y="102" fill={gold} fontWeight="700" fontSize="14">{spec.sides.adj}</text>}
                {spec.sides.hyp && <text x="175" y="186" fill={accent} fontWeight="700" fontSize="14">{spec.sides.hyp}</text>}
                <text x="45" y="175" fill={fg} fontWeight="700" fontSize="14">{spec.vertices[0]}</text>
                <text x="136" y="30" fill={fg} fontWeight="700" fontSize="14">{spec.vertices[1]}</text>
                <text x="326" y="175" fill={fg} fontWeight="700" fontSize="14">{spec.vertices[2]}</text>
              </>
            ) : spec.orientation === 'left-acute' ? (
              <>
                <polygon points="55,160 315,160 315,52" fill="none" stroke={fg} strokeWidth={2.4} />
                <rect x="301" y="146" width="14" height="14" fill="none" stroke={accent} strokeWidth={1.8} />
                {spec.angleLabel && <text x="108" y="152" fill={gold} fontWeight="700" fontSize="14">{spec.angleLabel.text}</text>}
                {spec.sides.adj && <text x="172" y="182" fill={fg} fontWeight="700" fontSize="14">{spec.sides.adj}</text>}
                {spec.sides.hyp && <text x="165" y="94" fill={gold} fontWeight="700" fontSize="14">{spec.sides.hyp}</text>}
                {spec.sides.opp && <text x="324" y="112" fill={accent} fontWeight="700" fontSize="14">{spec.sides.opp}</text>}
              </>
            ) : (
              <>
                <polygon points="85,165 305,165 85,45" fill="none" stroke={fg} strokeWidth={2.4} />
                <rect x="85" y="151" width="14" height="14" fill="none" stroke={accent} strokeWidth={1.8} />
                <text x="72" y="38" fill={fg} fontWeight="700" fontSize="14">{spec.vertices[0]}</text>
                <text x="72" y="182" fill={fg} fontWeight="700" fontSize="14">{spec.vertices[1]}</text>
                <text x="312" y="175" fill={fg} fontWeight="700" fontSize="14">{spec.vertices[2]}</text>
                {spec.sides.opp && <text x="36" y="112" fill={gold} fontWeight="700" fontSize="14">{spec.sides.opp}</text>}
                {spec.sides.hyp && <text x="195" y="96" fill={accent} fontWeight="700" fontSize="14">{spec.sides.hyp}</text>}
                {spec.sides.adj && <text x="175" y="185" fill={gold} fontWeight="700" fontSize="14">{spec.sides.adj}</text>}
              </>
            )}
          </g>
        )}

        {spec.kind === 'bowtie_similarity' && (
          <g>
            <line x1="65" y1="36" x2="315" y2="170" stroke={fg} strokeWidth={2.2} />
            <line x1="85" y1="175" x2="295" y2="42" stroke={fg} strokeWidth={2.2} />
            <line x1="65" y1="36" x2="85" y2="175" stroke={accent} strokeWidth={2.4} />
            <line x1="295" y1="42" x2="315" y2="170" stroke={accent} strokeWidth={2.4} />
            <circle cx="192" cy="105" r="3.5" fill={gold} />
            <text x="48" y="34" fill={fg} fontWeight="700" fontSize="14">{spec.topLeft}</text>
            <text x="72" y="194" fill={fg} fontWeight="700" fontSize="14">{spec.bottomLeft}</text>
            <text x="188" y="88" fill={gold} fontWeight="700" fontSize="14">{spec.center}</text>
            <text x="300" y="36" fill={fg} fontWeight="700" fontSize="14">{spec.topRight}</text>
            <text x="320" y="184" fill={fg} fontWeight="700" fontSize="14">{spec.bottomRight}</text>

            {spec.labels.leftSide && <text x="20" y="114" fill={gold} fontWeight="700" fontSize="12">{spec.labels.leftSide}</text>}
            {spec.labels.rightSide && <text x="318" y="110" fill={gold} fontWeight="700" fontSize="12">{spec.labels.rightSide}</text>}
            {spec.labels.topLeftSeg && <text x="122" y="64" fill={accent} fontWeight="700" fontSize="12">{spec.labels.topLeftSeg}</text>}
            {spec.labels.bottomLeftSeg && <text x="120" y="160" fill={accent} fontWeight="700" fontSize="12">{spec.labels.bottomLeftSeg}</text>}
            {spec.labels.topRightSeg && <text x="228" y="68" fill={accent} fontWeight="700" fontSize="12">{spec.labels.topRightSeg}</text>}
            {spec.labels.bottomRightSeg && <text x="228" y="156" fill={accent} fontWeight="700" fontSize="12">{spec.labels.bottomRightSeg}</text>}
          </g>
        )}

        {spec.kind === 'overlapping_triangle_sas' && (
          <g>
            <polygon points="190,26 65,175 315,175" fill="none" stroke={fg} strokeWidth={2.3} />
            <line x1="145" y1="80" x2="245" y2="92" stroke={accent} strokeWidth={2.2} />
            <text x="186" y="19" fill={fg} fontWeight="700" fontSize="14">{spec.top}</text>
            <text x="48" y="182" fill={fg} fontWeight="700" fontSize="14">{spec.leftBase}</text>
            <text x="322" y="182" fill={fg} fontWeight="700" fontSize="14">{spec.rightBase}</text>
            <text x="128" y="80" fill={accent} fontWeight="700" fontSize="14">{spec.leftMid}</text>
            <text x="252" y="92" fill={accent} fontWeight="700" fontSize="14">{spec.rightMid}</text>
            <text x="126" y="54" fill={gold} fontWeight="700" fontSize="12">{spec.labels.topLeft}</text>
            <text x="64" y="128" fill={gold} fontWeight="700" fontSize="12">{spec.labels.bottomLeft}</text>
            <text x="225" y="58" fill={gold} fontWeight="700" fontSize="12">{spec.labels.topRight}</text>
            <text x="282" y="138" fill={gold} fontWeight="700" fontSize="12">{spec.labels.bottomRight}</text>
            <text x="182" y="106" fill={accent} fontWeight="700" fontSize="12">{spec.labels.innerSeg}</text>
          </g>
        )}

        {spec.kind === 'bisector_sas_triangles' && (
          <g>
            <polygon points="55,168 242,32 185,168" fill="none" stroke={fg} strokeWidth={2.2} />
            <line x1="242" y1="32" x2="315" y2="155" stroke={fg} strokeWidth={2.2} />
            <line x1="205" y1="120" x2="315" y2="155" stroke={accent} strokeWidth={2.2} />
            <text x="40" y="174" fill={fg} fontWeight="700" fontSize="14">{spec.vertices.A}</text>
            <text x="242" y="24" fill={fg} fontWeight="700" fontSize="14">{spec.vertices.B}</text>
            <text x="182" y="185" fill={fg} fontWeight="700" fontSize="14">{spec.vertices.C}</text>
            <text x="320" y="162" fill={fg} fontWeight="700" fontSize="14">{spec.vertices.D}</text>
            <text x="190" y="118" fill={accent} fontWeight="700" fontSize="13">{spec.vertices.E}</text>
            <text x="115" y="92" fill={gold} fontWeight="700" fontSize="12">{spec.labels.AB}</text>
            <text x="282" y="88" fill={gold} fontWeight="700" fontSize="12">{spec.labels.BD}</text>
            <text x="190" y="82" fill={accent} fontWeight="700" fontSize="12">{spec.labels.BE}</text>
            <text x="160" y="148" fill={accent} fontWeight="700" fontSize="12">{spec.labels.EC}</text>
            <text x="250" y="152" fill={accent} fontWeight="700" fontSize="12">{spec.labels.DE}</text>
            <text x="110" y="186" fill={gold} fontWeight="700" fontSize="12">{spec.labels.AC}</text>
          </g>
        )}

        {spec.kind === 'nested_right_altitude' && (
          <g>
            <polygon points="55,165 325,165 235,45" fill="none" stroke={fg} strokeWidth={2.4} />
            <line x1="235" y1="45" x2="235" y2="165" stroke={accent} strokeWidth={2.2} />
            <rect x="235" y="151" width="14" height="14" fill="none" stroke={fg} strokeWidth={1.6} />
            <text x="40" y="174" fill={fg} fontWeight="700" fontSize="14">{spec.left}</text>
            <text x="230" y="34" fill={fg} fontWeight="700" fontSize="14">{spec.top}</text>
            <text x="230" y="185" fill={fg} fontWeight="700" fontSize="14">{spec.foot}</text>
            <text x="330" y="174" fill={fg} fontWeight="700" fontSize="14">{spec.right}</text>
            <text x="135" y="184" fill={gold} fontWeight="700" fontSize="13">{spec.leftSeg}</text>
            <text x="268" y="184" fill={gold} fontWeight="700" fontSize="13">{spec.rightSeg}</text>
          </g>
        )}

        {spec.kind === 'cevian_sas_triangle' && (
          <g>
            <polygon points="180,32 65,168 318,168" fill="none" stroke={fg} strokeWidth={2.3} />
            <line x1="180" y1="32" x2="195" y2="168" stroke={accent} strokeWidth={2.2} />
            <text x="176" y="23" fill={fg} fontWeight="700" fontSize="14">{spec.top}</text>
            <text x="50" y="176" fill={fg} fontWeight="700" fontSize="14">{spec.left}</text>
            <text x="190" y="186" fill={accent} fontWeight="700" fontSize="14">{spec.mid}</text>
            <text x="324" y="176" fill={fg} fontWeight="700" fontSize="14">{spec.right}</text>
            <text x="90" y="96" fill={gold} fontWeight="700" fontSize="12">{spec.labels.leftSide}</text>
            <text x="255" y="92" fill={gold} fontWeight="700" fontSize="12">{spec.labels.rightSide}</text>
            <text x="194" y="114" fill={accent} fontWeight="700" fontSize="11">{spec.labels.cevian}</text>
            <text x="115" y="186" fill={fg} fontWeight="700" fontSize="12">{spec.labels.leftBase}</text>
            <text x="242" y="186" fill={fg} fontWeight="700" fontSize="12">{spec.labels.rightBase}</text>
          </g>
        )}

        {spec.kind === 'two_squares_similarity' && (
          <g>
            <rect x="45" y="45" width="110" height="110" fill="none" stroke={fg} strokeWidth={2.4} />
            <text x="32" y="42" fill={fg} fontWeight="700" fontSize="14">{spec.sq1.vertices[0]}</text>
            <text x="32" y="168" fill={fg} fontWeight="700" fontSize="14">{spec.sq1.vertices[1]}</text>
            <text x="160" y="168" fill={fg} fontWeight="700" fontSize="14">{spec.sq1.vertices[2]}</text>
            <text x="160" y="42" fill={fg} fontWeight="700" fontSize="14">{spec.sq1.vertices[3]}</text>
            <text x="84" y="176" fill={gold} fontWeight="700" fontSize="13">{spec.sq1.side}</text>

            <rect x="235" y="72" width="76" height="76" fill="none" stroke={accent} strokeWidth={2.4} />
            <text x="223" y="68" fill={fg} fontWeight="700" fontSize="14">{spec.sq2.vertices[0]}</text>
            <text x="223" y="162" fill={fg} fontWeight="700" fontSize="14">{spec.sq2.vertices[1]}</text>
            <text x="316" y="162" fill={fg} fontWeight="700" fontSize="14">{spec.sq2.vertices[2]}</text>
            <text x="316" y="68" fill={fg} fontWeight="700" fontSize="14">{spec.sq2.vertices[3]}</text>
          </g>
        )}

        {spec.kind === 'two_rhombuses_similarity' && (
          <g>
            <polygon points="55,155 155,155 175,55 75,55" fill="none" stroke={fg} strokeWidth={2.3} />
            <text x="40" y="165" fill={fg} fontWeight="700" fontSize="13">{spec.r1.vertices[0]}</text>
            <text x="158" y="165" fill={fg} fontWeight="700" fontSize="13">{spec.r1.vertices[1]}</text>
            <text x="178" y="50" fill={fg} fontWeight="700" fontSize="13">{spec.r1.vertices[2]}</text>
            <text x="64" y="50" fill={fg} fontWeight="700" fontSize="13">{spec.r1.vertices[3]}</text>
            <text x="128" y="144" fill={gold} fontWeight="700" fontSize="13">{spec.r1.angleLabel}</text>

            <polygon points="235,155 315,155 335,65 255,65" fill="none" stroke={accent} strokeWidth={2.3} />
            <text x="222" y="165" fill={fg} fontWeight="700" fontSize="13">{spec.r2.vertices[0]}</text>
            <text x="318" y="165" fill={fg} fontWeight="700" fontSize="13">{spec.r2.vertices[1]}</text>
            <text x="338" y="60" fill={fg} fontWeight="700" fontSize="13">{spec.r2.vertices[2]}</text>
            <text x="242" y="60" fill={fg} fontWeight="700" fontSize="13">{spec.r2.vertices[3]}</text>
            <text x="296" y="92" fill={gold} fontWeight="700" fontSize="13">{spec.r2.angleLabel}</text>
          </g>
        )}

        {spec.kind === 'parallelogram_coord' && (
          <g>
            <line x1="35" y1="160" x2="345" y2="160" stroke={fg} strokeWidth={2} />
            <line x1="85" y1="28" x2="85" y2="185" stroke={fg} strokeWidth={2} />
            <polygon points="120,160 225,160 285,82 180,82" fill="rgba(56,189,248,0.14)" stroke={accent} strokeWidth={2.4} />
            <text x="290" y="78" fill={fg} fontWeight="700" fontSize="13">A</text>
            <text x="224" y="178" fill={fg} fontWeight="700" fontSize="13">B</text>
            <text x="116" y="178" fill={fg} fontWeight="700" fontSize="13">C</text>
            <text x="172" y="76" fill={fg} fontWeight="700" fontSize="13">D</text>
            <text x="215" y="42" fill={gold} fontWeight="700" fontSize="12">{spec.knownText}</text>
            <text x="348" y="164" fill={fg} fontSize="12">X</text>
            <text x="72" y="34" fill={fg} fontSize="12">Y</text>
          </g>
        )}

        {spec.kind === 'parallelogram_similarity' && (
          <g>
            <polygon points="55,168 215,168 265,45 105,45" fill="none" stroke={fg} strokeWidth={2.3} />
            <line x1="215" y1="168" x2="325" y2="168" stroke={fg} strokeWidth={2.3} />
            <line x1="105" y1="45" x2="325" y2="168" stroke={accent} strokeWidth={2.3} />
            <text x="98" y="36" fill={fg} fontWeight="700" fontSize="14">B</text>
            <text x="268" y="40" fill={fg} fontWeight="700" fontSize="14">A</text>
            <text x="42" y="175" fill={fg} fontWeight="700" fontSize="14">C</text>
            <text x="210" y="185" fill={fg} fontWeight="700" fontSize="14">D</text>
            <text x="330" y="175" fill={fg} fontWeight="700" fontSize="14">E</text>
            <text x="242" y="114" fill={accent} fontWeight="700" fontSize="14">F</text>
            <text x="32" y="110" fill={gold} fontWeight="700" fontSize="12">{spec.labels.leftSide}</text>
            <text x="195" y="146" fill={accent} fontWeight="700" fontSize="12">{spec.labels.innerSeg}</text>
            <text x="280" y="130" fill={gold} fontWeight="700" fontSize="12">{spec.labels.extSeg}</text>
            <text x="255" y="186" fill={gold} fontWeight="700" fontSize="12">{spec.labels.extBase}</text>
          </g>
        )}

        {spec.kind === 'dilation_nested_quad' && (
          <g>
            <polygon points="65,165 325,165 265,55 155,55" fill="none" stroke={fg} strokeWidth={2.3} />
            <polygon points="65,165 238,165 198,92 125,92" fill="rgba(2,132,199,0.08)" stroke={accent} strokeWidth={2.2} />
            <text x="52" y="178" fill={fg} fontWeight="700" fontSize="14">B</text>
            <text x="150" y="46" fill={fg} fontWeight="700" fontSize="14">A</text>
            <text x="268" y="46" fill={fg} fontWeight="700" fontSize="14">D</text>
            <text x="330" y="178" fill={fg} fontWeight="700" fontSize="14">C</text>
            <text x="108" y="92" fill={accent} fontWeight="700" fontSize="13">E</text>
            <text x="200" y="88" fill={accent} fontWeight="700" fontSize="13">F</text>
            <text x="234" y="182" fill={accent} fontWeight="700" fontSize="13">G</text>
            <text x="80" y="110" fill={gold} fontWeight="700" fontSize="12">BA={spec.labels.totalLeft}</text>
            <text x="142" y="78" fill={gold} fontWeight="700" fontSize="12">{spec.labels.topLeftPart}</text>
            <text x="302" y="110" fill={gold} fontWeight="700" fontSize="12">{spec.labels.rightSide}</text>
            <text x="220" y="132" fill={accent} fontWeight="700" fontSize="13">{spec.labels.innerRight}</text>
          </g>
        )}

        {spec.kind === 'coord_line_slope_triangle' && (
          <g>
            <line x1="40" y1="150" x2="345" y2="150" stroke={fg} strokeWidth={1.8} />
            <line x1="100" y1="25" x2="100" y2="188" stroke={fg} strokeWidth={1.8} />
            <line x1="65" y1="168" x2="330" y2="55" stroke={accent} strokeWidth={2.5} />
            <line x1="275" y1="78" x2="275" y2="150" stroke={gold} strokeWidth={2} strokeDasharray="4 3" />
            <rect x="263" y="138" width="12" height="12" fill="none" stroke={fg} strokeWidth={1.4} />
            <text x="155" y="144" fill={gold} fontWeight="700" fontSize="13">{spec.angleSymbol}</text>
            <text x="172" y="98" fill={accent} fontWeight="700" fontSize="13">{spec.hyp}</text>
            <text x="180" y="170" fill={fg} fontWeight="700" fontSize="13">{spec.base}</text>
            <text x="334" y="55" fill={accent} fontWeight="700" fontSize="13">L</text>
            <text x="345" y="144" fill={fg} fontSize="12">x</text>
            <text x="86" y="34" fill={fg} fontSize="12">y</text>
          </g>
        )}

        {spec.kind === 'coord_triangle_area' && (
          <g>
            <line x1="45" y1="165" x2="345" y2="165" stroke={fg} strokeWidth={1.8} />
            <line x1="230" y1="22" x2="230" y2="190" stroke={fg} strokeWidth={1.8} />
            <line x1="60" y1="135" x2="335" y2="135" stroke="#64748B" strokeWidth={1.6} />
            <polygon points="230,42 230,135 135,135" fill="rgba(2,132,199,0.16)" stroke={accent} strokeWidth={2.3} />
            <line x1="112" y1="158" x2="245" y2="28" stroke={accent} strokeWidth={2} />
            <text x="236" y="45" fill={fg} fontWeight="700" fontSize="13">A (0, {spec.yTop})</text>
            <text x="236" y="150" fill={fg} fontWeight="700" fontSize="13">B</text>
            <text x="122" y="152" fill={fg} fontWeight="700" fontSize="13">C</text>
            <text x="285" y="128" fill={gold} fontWeight="700" fontSize="12">y = {spec.yLine}</text>
            <text x="235" y="180" fill={fg} fontSize="11">O</text>
            <text x="342" y="158" fill={fg} fontSize="12">x</text>
            <text x="216" y="30" fill={fg} fontSize="12">y</text>
          </g>
        )}
      </svg>
    </div>
  );
};
