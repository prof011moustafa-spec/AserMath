import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Clock,
  Download,
  FileText,
  FlaskConical,
  Loader2,
  Printer,
  RefreshCw,
  Shield,
  Sparkles,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ErrorCategory, MasteryStatus, SkillId, StudentProfile } from '../../types/math';
import {
  ERROR_CATEGORY_LABELS,
  PREREQUISITES,
  SKILLS,
} from '../../data/knowledgeGraph';
import {
  DeterministicParentInsights,
  buildDeterministicParentInsights,
  computeExpectedScoreOutOf30,
  createDefaultProfile,
  exportProfileJson,
  generateWeeklyMarkdownReport,
  importProfileJson,
  saveProfile,
} from '../../engine/studentStore';
import { requestParentAiInsights } from '../../services/aiTutorClient';
import { MathText } from '../MathText';

interface ParentDashboardViewProps {
  profile: StudentProfile;
  onUpdateProfile: (next: StudentProfile) => void;
  onLaunchRescueLab: (skillId: SkillId) => void;
}

function parentStatusBadge(status: MasteryStatus) {
  switch (status) {
    case 'mastered':
      return { text: 'متقن', cls: 'border-emerald-200 bg-emerald-50 text-emerald-800' };
    case 'fragile':
      return { text: 'هش / يحتاج تثبيت', cls: 'border-amber-200 bg-amber-50 text-amber-900' };
    case 'rescue':
      return { text: 'فجوة حادة (إنقاذ)', cls: 'border-rose-200 bg-rose-50 text-rose-800' };
    default:
      return { text: 'غير مختبر', cls: 'border-slate-200 bg-slate-50 text-slate-500' };
  }
}

export const ParentDashboardView: React.FC<ParentDashboardViewProps> = ({
  profile,
  onUpdateProfile,
  onLaunchRescueLab,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const deterministicInsights = useMemo(() => buildDeterministicParentInsights(profile), [profile]);
  const [aiInsights, setAiInsights] = useState<
    (DeterministicParentInsights & { source: 'ai' | 'deterministic' }) | null
  >(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const activeInsights = aiInsights || { ...deterministicInsights, source: 'deterministic' as const };
  const expectedScore = useMemo(() => computeExpectedScoreOutOf30(profile), [profile]);

  // 8-Category Error Counts
  const errorBreakdown = useMemo(() => {
    const counts: Record<ErrorCategory, number> = {
      Conceptual: 0,
      RuleSelection: 0,
      Procedural: 0,
      AlgebraicManipulation: 0,
      Calculation: 0,
      EnglishComprehension: 0,
      VisualInterpretation: 0,
      Careless: 0,
    };
    for (const e of profile.errorLog) {
      counts[e.errorCategory] = (counts[e.errorCategory] || 0) + 1;
    }
    const maxVal = Math.max(1, ...Object.values(counts));
    return (Object.keys(counts) as ErrorCategory[])
      .map((cat) => ({
        cat,
        count: counts[cat],
        pct: Math.round((counts[cat] / maxVal) * 100),
        meta: ERROR_CATEGORY_LABELS[cat],
      }))
      .sort((a, b) => b.count - a.count);
  }, [profile.errorLog]);

  // Avg hesitation telemetry
  const avgSolveTimeSec = useMemo(() => {
    const tested = Object.values(profile.skillProgress).filter((s) => s.totalAttempts > 0);
    if (tested.length === 0) return 0;
    return Math.round(tested.reduce((acc, s) => acc + s.avgTimeSec, 0) / tested.length);
  }, [profile.skillProgress]);

  const handleGenerateAiInsights = async () => {
    setLoadingAi(true);
    setStatusMessage(null);
    try {
      const result = await requestParentAiInsights(profile);
      setAiInsights(result);
      if (result.source === 'deterministic') {
        setStatusMessage(
          profile.offlineOnlyMode
            ? 'تم تحديث التحليل الفوري المضمون في الوضع المحلي (Offline).'
            : 'تم عرض التحليل الفوري المضمون من سجل الطالب الفعلي (استجابة سريعة بدون انتظار).'
        );
      } else {
        setStatusMessage('تم توليد التحليل الذكي العميق لولي الأمر بنجاح ✓');
      }
    } catch {
      setAiInsights({ ...deterministicInsights, source: 'deterministic' });
      setStatusMessage('تم عرض التحليل الفوري المضمون من سجل الطالب الفعلي.');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleToggleOfflineMode = () => {
    const next = { ...profile, offlineOnlyMode: !profile.offlineOnlyMode };
    saveProfile(next);
    onUpdateProfile(next);
  };

  const handleExportJson = () => {
    const json = exportProfileJson(profile);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prep3-math-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('تم تحميل نسخة احتياطية كاملة (JSON) لملف تقدم الطالب.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const restored = importProfileJson(text);
      if (restored) {
        onUpdateProfile(restored);
        setStatusMessage('تم استعادة ملف تقدم الطالب بنجاح ✓');
      } else {
        setStatusMessage('تعذّر قراءة الملف — تأكد من اختيار ملف JSON صحيح تم تصديره من التطبيق.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportMarkdown = () => {
    const md = generateWeeklyMarkdownReport(profile);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weekly-parent-report-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('تم تصدير التقرير الأسبوعي بصيغة Markdown.');
  };

  const handleResetProfile = () => {
    const fresh = createDefaultProfile(profile.name);
    saveProfile(fresh);
    onUpdateProfile(fresh);
    setConfirmReset(false);
    setAiInsights(null);
    setStatusMessage('تم تصفير سجل التدريب والبدء من جديد.');
  };

  return (
    <div className="space-y-6">
      {/* Header & Operational Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <Shield className="h-4 w-4 text-slate-800" />
              <span>بوابة ولي الأمر التحليلية · Parent Intelligence Dashboard</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              تشخيص الأسباب الجذرية وخطة المتابعة الأسبوعية للطالب
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              هنا تُعرض البيانات التشخيصية الدقيقة لولي الأمر (بينما يرى الطالب لغة تحفيزية إيجابية فقط)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={handleToggleOfflineMode}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                profile.offlineOnlyMode
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              {profile.offlineOnlyMode ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
              <span>{profile.offlineOnlyMode ? 'الوضع المحلي الحتمي (Offline)' : 'وضع الذكاء الاصطناعي الكامل'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>تصدير تقرير MD</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>طباعة التقرير</span>
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-500">التقدير المتوقع الآن</div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900">
              <span dir="ltr" className="inline-block font-mono-num">{expectedScore}</span>{' '}
              <span dir="ltr" className="inline-block font-mono-num text-sm font-semibold text-slate-400">/ 30</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-500">زمن التدريب الفعلي</div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900">
              <span dir="ltr" className="inline-block font-mono-num">{profile.totalPracticeMinutes}</span>{' '}
              <span className="text-xs font-semibold text-slate-500">دقيقة</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-500">متوسط زمن الحل (التردد)</div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900">
              <span dir="ltr" className="inline-block font-mono-num">{avgSolveTimeSec}s</span>{' '}
              <span className="text-xs font-semibold text-slate-500">
                {avgSolveTimeSec > 75 ? '· تردد ملحوظ' : avgSolveTimeSec > 0 ? '· سرعة جيدة' : ''}
              </span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-500">النماذج الكاملة المحلولة</div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900">
              <span dir="ltr" className="inline-block font-mono-num">{profile.examAttempts.length}</span>{' '}
              <span className="text-xs font-semibold text-slate-500">امتحان</span>
            </div>
          </div>
        </div>

        {statusMessage && (
          <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-bold text-sky-900">
            {statusMessage}
          </div>
        )}
      </div>

      {/* Root-Cause Arabic Narrative Insights (Deterministic + Deep AI) */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              التحليل السردي للأسباب الجذرية (Root-Cause Narrative)
            </h2>
            <p className="text-xs text-slate-500">
              {activeInsights.source === 'ai'
                ? 'تم التوليد بتحليل عميق من المعلم الذكي بناءً على سجل الطالب الفعلي'
                : 'ملخص تحليلي فوري محسوب مباشرة من سجل الأخطاء والسرعة'}
            </p>
          </div>
          <button
            type="button"
            disabled={loadingAi}
            onClick={handleGenerateAiInsights}
            className="no-print inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
          >
            {loadingAi ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>جارٍ التحليل العميق...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {profile.offlineOnlyMode
                    ? 'تحديث التحليل الفوري لولي الأمر'
                    : 'توليد تحليل ذكي عميق لولي الأمر'}
                </span>
              </>
            )}
          </button>
        </div>

        <MathText
          text={activeInsights.executiveSummaryAr}
          className="text-sm font-medium leading-7 text-slate-800"
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
            <h3 className="text-xs font-bold text-slate-900">الأسباب الجذرية المكتشفة:</h3>
            <ul className="space-y-2 text-xs leading-6 text-slate-700 list-disc pr-4">
              {activeInsights.rootCausesAr.map((cause, i) => (
                <li key={i}>
                  <MathText text={cause} inline />
                </li>
              ))}
            </ul>
            <div className="mt-3 rounded-md border border-emerald-200 bg-emerald-50/70 p-3 text-xs font-semibold text-emerald-900">
              💡 <MathText text={activeInsights.encouragementNoteAr} inline />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <h3 className="text-xs font-bold text-slate-900">خطة الإنقاذ المقترحة للـ 7 أيام القادمة:</h3>
            <div className="space-y-1.5">
              {activeInsights.actionPlan7Days.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs leading-5 text-slate-700">
                  <span className="shrink-0 rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                    {item.day}
                  </span>
                  <MathText text={item.taskAr} inline />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8-Category Error Breakdown + Exam Score Trend */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-slate-700" />
              <h2 className="text-base font-bold text-slate-900">تصنيف الأخطاء الـ 8 (Error Taxonomy)</h2>
            </div>
            <span className="text-xs text-slate-500">
              إجمالي الأخطاء المسجلة: <span dir="ltr" className="inline-block font-mono-num font-bold text-slate-900">{profile.errorLog.length}</span>
            </span>
          </div>

          <div className="space-y-3">
            {errorBreakdown.map(({ cat, count, pct, meta }) => (
              <div key={cat} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    {meta.ar}{' '}
                    <span className="font-normal text-slate-400">({meta.en})</span>
                  </span>
                  <span className="font-mono-num font-bold text-slate-900">{count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${count > 0 ? Math.max(6, pct) : 0}%`,
                      backgroundColor: meta.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Exam Score Trend */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-700" />
            <h2 className="text-base font-bold text-slate-900">تطور درجات محاكاة الامتحانات (من 30)</h2>
          </div>

          {profile.examAttempts.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-xs leading-6 text-slate-600">
              لم يُكمل الطالب محاكاة امتحان كامل بعد. شجّعه على تجربة النموذج الأول في وضع «امتحان بزمن» لتظهر هنا خريطة تطور الدرجات.
            </div>
          ) : (
            <div className="space-y-3">
              {/* Simple SVG Sparkline */}
              <svg viewBox="0 0 320 96" className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2">
                <line x1="16" y1="16" x2="304" y2="16" stroke="#CBD5E1" strokeDasharray="3 3" />
                <line x1="16" y1="80" x2="304" y2="80" stroke="#CBD5E1" />
                {(() => {
                  const list = [...profile.examAttempts].reverse();
                  const pts = list.map((e, i) => {
                    const x = list.length === 1 ? 160 : 24 + (i * 272) / (list.length - 1);
                    const y = 80 - (e.score / 30) * 64;
                    return { x, y, score: e.score, model: e.modelNumber };
                  });
                  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                  return (
                    <>
                      <path d={pathD} fill="none" stroke="#0284C7" strokeWidth="2.5" />
                      {pts.map((p, idx) => (
                        <g key={idx}>
                          <circle cx={p.x} cy={p.y} r="4.5" fill="#0F172A" />
                          <text x={p.x} y={p.y - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                            {p.score}
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>

              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {profile.examAttempts.slice(0, 6).map((ex) => (
                  <div key={ex.id} className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">النموذج {ex.modelNumber}</span>
                      <span className="mr-2 text-slate-500">
                        ({new Date(ex.completedAt).toLocaleDateString('ar-EG')})
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-500">
                        <span dir="ltr" className="inline-block font-mono-num">{Math.round(ex.durationSec / 60)}</span> د
                      </span>
                      <span dir="ltr" className="inline-block font-mono-num font-extrabold text-slate-900">
                        {ex.score}/{ex.totalMarks}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Full 16-Skill + 8-Prerequisite Mastery Heatmap */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            خريطة الإتقان الحرارية الكاملة (16 مهارة + 8 أساسيات تراكمية)
          </h2>
          <p className="text-xs text-slate-500">
            اضغط على أي مهارة لفتح مختبر الإنقاذ الخاص بها مباشرة مع الطالب
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {SKILLS.map((sk) => {
            const p = profile.skillProgress[sk.id];
            const b = parentStatusBadge(p.status);
            return (
              <div
                key={sk.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-3.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-xs font-bold text-slate-600">{sk.id}</span>
                    <span className={`rounded border px-2 py-0.5 text-[10px] font-bold ${b.cls}`}>
                      {b.text}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-bold text-slate-900">{sk.titleAr}</div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px] text-slate-500">
                  <span>
                    <span dir="ltr" className="inline-block font-mono-num">{p.totalCorrect}/{p.totalAttempts}</span> صح ·{' '}
                    <span dir="ltr" className="inline-block font-mono-num">{p.avgTimeSec}s</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onLaunchRescueLab(sk.id)}
                    className="no-print inline-flex items-center gap-1 font-bold text-sky-700 hover:underline cursor-pointer"
                  >
                    <FlaskConical className="h-3 w-3" />
                    <span>مختبر</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-slate-100 pt-4">
          <h3 className="text-xs font-bold text-slate-800 mb-3">
            حالة الأساسيات التراكمية السابقة (P1–P8):
          </h3>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {PREREQUISITES.map((pr) => {
              const p = profile.prereqProgress[pr.id];
              const b = parentStatusBadge(p.status);
              return (
                <div key={pr.id} className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs font-bold text-slate-700">{pr.id}</span>
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${b.cls}`}>
                      {b.text}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-800">{pr.titleAr}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Data Backup / Restore & Reset Controls */}
      <section className="no-print rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-slate-600">
            <strong className="text-slate-900">إدارة بيانات التقدم المحلية (Local Backup):</strong>{' '}
            يتم حفظ تقدم الطالب تلقائياً على هذا الجهاز، ويمكنك تصديره أو نقله لأي جهاز آخر.
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>حفظ نسخة احتياطية JSON</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>استعادة نسخة JSON</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>تصفير التقدم</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs">
                <AlertTriangle className="h-3.5 w-3.5 text-rose-700" />
                <span className="font-bold text-rose-900">تأكيد المسح؟</span>
                <button
                  type="button"
                  onClick={handleResetProfile}
                  className="rounded bg-rose-600 px-2.5 py-1 font-bold text-white cursor-pointer"
                >
                  نعم، صفّر
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-700 cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
