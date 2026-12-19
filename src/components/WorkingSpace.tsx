import React, { useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, RotateCcw, Trash2 } from 'lucide-react';

interface WorkingSpaceProps {
  title?: string;
  height?: number;
}

interface Stroke {
  color: string;
  width: number;
  points: { x: number; y: number }[];
}

const PEN_COLORS = [
  { id: 'ink', label: 'قلم كحلي', color: '#0F172A', width: 2.2 },
  { id: 'sky', label: 'أزرق', color: '#0284C7', width: 2.4 },
  { id: 'rose', label: 'أحمر للتحديد', color: '#E11D48', width: 2.4 },
];

export const WorkingSpace: React.FC<WorkingSpaceProps> = ({
  title = 'Working Space · مسودة الحل التفاعلية',
  height = 210,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [activeColor, setActiveColor] = useState(PEN_COLORS[0].color);
  const [activeWidth, setActiveWidth] = useState(PEN_COLORS[0].width);
  const [isEraser, setIsEraser] = useState(false);
  const drawingRef = useRef(false);
  const currentStrokeRef = useRef<Stroke | null>(null);

  const redraw = (strokeList: Stroke[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Draw ruled notebook lines
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let y = 32; y < h; y += 30) {
      ctx.beginPath();
      ctx.moveTo(12, y);
      ctx.lineTo(w - 12, y);
      ctx.stroke();
    }

    // Draw strokes
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of strokeList) {
      if (s.points.length < 2) continue;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      ctx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x, s.points[i].y);
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      const w = parent.clientWidth;
      canvas.width = Math.max(300, w) * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${height}px`;
      redraw(strokes);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [height, strokes]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    const stroke: Stroke = {
      color: isEraser ? '#FFFFFF' : activeColor,
      width: isEraser ? 16 : activeWidth,
      points: [pt],
    };
    currentStrokeRef.current = stroke;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !currentStrokeRef.current) return;
    const pt = getPoint(e);
    currentStrokeRef.current.points.push(pt);
    redraw([...strokes, currentStrokeRef.current]);
  };

  const onPointerUp = () => {
    if (!drawingRef.current || !currentStrokeRef.current) return;
    drawingRef.current = false;
    const finished = currentStrokeRef.current;
    currentStrokeRef.current = null;
    if (finished.points.length > 1) {
      setStrokes((prev) => [...prev, finished]);
    }
  };

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-slate-50 border-b border-slate-200">
        <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5 text-sky-600" />
          {title}
        </span>
        <div className="flex items-center gap-1.5">
          {PEN_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setIsEraser(false);
                setActiveColor(c.color);
                setActiveWidth(c.width);
              }}
              className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                !isEraser && activeColor === c.color ? 'border-sky-600 scale-110' : 'border-white shadow-xs'
              }`}
              style={{ backgroundColor: c.color }}
              title={c.label}
              aria-label={c.label}
            />
          ))}
          <button
            type="button"
            onClick={() => setIsEraser((v) => !v)}
            className={`px-2 py-1 rounded text-xs font-medium inline-flex items-center gap-1 cursor-pointer border ${
              isEraser
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            ممحاة
          </button>
          <button
            type="button"
            onClick={() => setStrokes((prev) => prev.slice(0, -1))}
            disabled={strokes.length === 0}
            className="px-2 py-1 rounded text-xs font-medium inline-flex items-center gap-1 bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            تراجع
          </button>
          <button
            type="button"
            onClick={() => setStrokes([])}
            disabled={strokes.length === 0}
            className="px-2 py-1 rounded text-xs font-medium inline-flex items-center gap-1 bg-white text-rose-600 border border-slate-200 hover:bg-rose-50 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            مسح
          </button>
        </div>
      </div>
      <div className="w-full bg-white touch-none select-none">
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="block cursor-crosshair"
        />
      </div>
    </div>
  );
};
