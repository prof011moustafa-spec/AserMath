import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FlaskConical,
  Layers,
  RotateCcw,
  Sparkles,
  Target,
  Volume2,
} from 'lucide-react';
import { ErrorCategory, PrereqId, Question, SkillId, StudentProfile } from '../../types/math';
import {
  ERROR_CATEGORY_LABELS,
  PREREQUISITES,
  SKILLS,
  getPrereqById,
  getSkillById,
} from '../../data/knowledgeGraph';
import { ALL_QUESTIONS } from '../../data/models';
import { generatePrereqDrill, generateTwinForSkill } from '../../engine/variantGenerator';
import { voiceEngine } from '../../services/voiceEngine';
import { MathInline, MathText } from '../MathText';
import { GlossaryHighlightedStem } from '../GlossaryHighlightedStem';
import { ExamDiagramRenderer } from '../diagrams/ExamDiagramRenderer';
import { findMatchingGlossaryTerms } from '../../data/bilingualGlossary';

interface DiagnosticViewProps {
  profile: StudentProfile;
  onRecordAttempt: (input: {
    questionId: string;
    skillId: SkillId;
    correct: boolean;
    usedHint: boolean;
    timeSpentSec: number;
    errorCategory?: ErrorCategory;
    prereqId?: PrereqId;
  }) => void;
  onRecordPrereqAttempt: (prereqId: PrereqId, correct: boolean) => void;
  onCompleteDiagnostic: () => void;
  onLaunchRescueLab: (skillId: SkillId) => void;
}

interface DiagnosticItem {
  kind: 'skill' | 'prereq';
  skillId: SkillId;
  prereqId?: PrereqId;
  question: Question;
  reasonAr?: string;
}

interface SessionResult {
  skillId: SkillId;
  prereqId?: PrereqId;
  correct: boolean;
  timeSec: number;
  errorCategory?: ErrorCategory;
}

function buildInitialQueue(): DiagnosticItem[] {
  // 16 diagnostic probes — 1 per Prep 3 skill (prefer MCQ from official bank, else deterministic twin)
  return SKILLS.map((sk) => {
    const officialMcq = ALL_QUESTIONS.find(
      (q) => q.skillId === sk.id && q.type === 'mcq' && q.options && q.options.length === 4
    );
    const q = officialMcq || generateTwinForSkill(sk.id);
    return {
      kind: 'skill',
      skillId: sk.id,
      question: q,
    };
  });
}

export const DiagnosticView: React.FC<DiagnosticViewProps> = ({
  profile,
  onRecordAttempt,
  onRecordPrereqAttempt,
  onCompleteDiagnostic,
  onLaunchRescueLab,
}) => {
  const [phase, setPhase] = useState<'intro' | 'running' | 'summary'>('intro');
  const [queue, setQueue] = useState<DiagnosticItem[]>(() => buildInitialQueue());
  const [index, setIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<'a' | 'b' | 'c' | 'd' | null>(null);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [probedPrereqs, setProbedPrereqs] = useState<Set<PrereqId>>(new Set());
  const [results, setResults] = useState<SessionResult[]>([]);
  const [showTranslation, setShowTranslation] = useState(false);

  const current = queue[index];

  useEffect(() => {
    setShowTranslation(false);
  }, [index, phase]);

  useEffect(() => {
    if (phase !== 'running' || selectedOpt !== null) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.round((Date.now() - startedAt) / 1000));
    }, 500);
    return () => window.clearInterval(id);
  }, [phase, startedAt, selectedOpt]);

  const startDiagnostic = () => {
    const fresh = buildInitialQueue();
    setQueue(fresh);
    setIndex(0);
    setSelectedOpt(null);
    setShowTranslation(false);
    setStartedAt(Date.now());
    setElapsedSec(0);
    setProbedPrereqs(new Set());
    setResults([]);
    setPhase('running');
    voiceEngine.speak(
      'أهلاً يا بطل! ده فحص أشعة سريع بيكتشف مهاراتك بدقة بدون أي ضغط. اختار الإجابة اللي شايفها صح، ولو احتجت أساس قديم هختبرهولك في سؤال صغير عشان نعرف نبدأ منين بالظبط!',
      { offlineOnlyMode: profile.offlineOnlyMode }
    );
  };

  const handleSelectOption = (optId: 'a' | 'b' | 'c' | 'd') => {
    if (!current || selectedOpt !== null) return;
    setSelectedOpt(optId);
    const timeSec = Math.max(2, Math.round((Date.now() - startedAt) / 1000));
    const q = current.question;
    const chosen = q.options?.find((o) => o.id === optId);
    const correct = optId === q.correctOptionId;
    const errCat: ErrorCategory | undefined = correct
      ? undefined
      : chosen?.diagnosticErrorType || 'Conceptual';

    if (current.kind === 'prereq' && current.prereqId) {
      onRecordPrereqAttempt(current.prereqId, correct);
      setResults((prev) => [
        ...prev,
        { skillId: current.skillId, prereqId: current.prereqId, correct, timeSec, errorCategory: errCat },
      ]);
    } else {
      onRecordAttempt({
        questionId: q.id,
        skillId: current.skillId,
        correct,
        usedHint: false,
        timeSpentSec: timeSec,
        errorCategory: errCat,
        prereqId: chosen?.suspectedGapId && chosen.suspectedGapId.startsWith('P')
          ? (chosen.suspectedGapId as PrereqId)
          : undefined,
      });
      setResults((prev) => [
        ...prev,
        { skillId: current.skillId, correct, timeSec, errorCategory: errCat },
      ]);

      // Adaptive Prerequisite Drop-Down Probing!
      if (!correct && queue.length < 20) {
        const skill = getSkillById(current.skillId);
        const candidatePrereq =
          (chosen?.suspectedGapId?.startsWith('P') ? (chosen.suspectedGapId as PrereqId) : null) ||
          skill.prereqIds.find((pid) => !probedPrereqs.has(pid));

        if (candidatePrereq && !probedPrereqs.has(candidatePrereq)) {
          const drill = generatePrereqDrill(candidatePrereq);
          const prDef = getPrereqById(candidatePrereq);
          const nextSet = new Set(probedPrereqs);
          nextSet.add(candidatePrereq);
          setProbedPrereqs(nextSet);
          setQueue((prev) => {
            const copy = [...prev];
            copy.splice(index + 1, 0, {
              kind: 'prereq',
              skillId: current.skillId,
              prereqId: candidatePrereq,
              question: drill,
              reasonAr: `سؤال تأسيسي سريع (${prDef.id}: ${prDef.titleAr}) عشان نعرف لو دي النقطة اللي محتاجين نثبّتها الأول!`,
            });
            return copy;
          });
        }
      }
    }

    if (correct) {
      voiceEngine.speak('ممتاز! إجابة صح وبسرعة حلوة.', {
        offlineOnlyMode: profile.offlineOnlyMode,
      });
    } else {
      voiceEngine.speak(
        chosen?.wrongExplanationAr || 'ولا يهمك خالص! سجلنا النقطة دي وهنضبطها سوا في المختبر التفاعلي.',
        { offlineOnlyMode: profile.offlineOnlyMode }
      );
    }
  };

  const handleNext = () => {
    if (index + 1 >= queue.length) {
      onCompleteDiagnostic();
      setPhase('summary');
      voiceEngine.speak(
        'برافو إنك خلصت الفحص التشخيصي! دلوقتي عندنا خريطة واضحة جداً لطريقك للثلاثين من ثلاثين. ابدأ بأول مهمة إنقاذ في المختبر!',
        { offlineOnlyMode: profile.offlineOnlyMode }
      );
    } else {
      setIndex((i) => i + 1);
      setSelectedOpt(null);
      setStartedAt(Date.now());
      setElapsedSec(0);
    }
  };

  const summaryStats = useMemo(() => {
    const skillResults = results.filter((r) => !r.prereqId);
    const prereqResults = results.filter((r) => Boolean(r.prereqId));
    const rightCount = skillResults.filter((r) => r.correct).length;
    const rescueSkillIds = skillResults.filter((r) => !r.correct).map((r) => r.skillId);
    const slowSkillIds = skillResults.filter((r) => r.correct && r.timeSec > 60).map((r) => r.skillId);
    const gapPrereqs = prereqResults.filter((r) => !r.correct).map((r) => r.prereqId!);
    const errorCounts: Partial<Record<ErrorCategory, number>> = {};
    for (const r of results) {
      if (!r.correct && r.errorCategory) {
        errorCounts[r.errorCategory] = (errorCounts[r.errorCategory] || 0) + 1;
      }
    }
    return { skillResults, rightCount, rescueSkillIds, slowSkillIds, gapPrereqs, errorCounts };
  }, [results]);

  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-700">
            <Activity className="h-4 w-4" />
            <span>فحص الأشعة التشخيصي التكيفي · X-Ray Diagnostic</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            اكتشف خريطة مهاراتك في الـ 16 مهارة والـ 8 أساسيات التراكمية
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            ده مش امتحان للدرجات — ده فحص ذكي بيساعدك تعرف بالظبط إيه اللي متقنه وإيه اللي محتاج نقوّيه سوا. لو وقفت في سؤال، النظام بينزل أوتوماتيك يسألك سؤال تأسيسي صغير (<span className="font-mono-num">P1–P8</span>) عشان نعرف السبب الجذري الحقيقي!
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="text-lg font-bold tracking-normal text-slate-900">
                <span dir="ltr" className="inline-block font-mono-num">16–20</span> سؤال
              </div>
              <div className="mt-1 text-xs text-slate-600">تغطية شاملة لوحدات المنهج الأربعة (Units 1–4)</div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="text-lg font-bold tracking-normal text-slate-900">
                <span dir="ltr" className="inline-block font-mono-num">8</span> تصنيفات (Error Taxonomy)
              </div>
              <div className="mt-1 text-xs text-slate-600">تصنيف دقيق لنوع الخطأ وسرعة الاستجابة</div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="text-lg font-bold tracking-normal text-slate-900">مسار إنقاذ فوري</div>
              <div className="mt-1 text-xs text-slate-600">توليد خطة مختبرات مخصصة لك فوراً (Rescue Labs)</div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={startDiagnostic}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800 cursor-pointer"
            >
              <Target className="h-4 w-4" />
              <span>{profile.diagnosticCompleted ? 'إعادة الفحص التشخيصي' : 'ابدأ الفحص التشخيصي الآن'}</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="text-xs text-slate-500">
              المدة المتوقعة: 5 إلى 8 دقائق · بدون أي ضغط
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const firstRescue = summaryStats.rescueSkillIds[0] || 'U4.S2';
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-xl border border-emerald-200 bg-white p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>تم الفحص التشخيصي بنجاح!</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold text-slate-900">
                عاش يا بطل! خريطتك الشخصية جاهزة دلوقتي
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                جاوبت صح على <strong className="font-mono-num text-slate-900">{summaryStats.rightCount}</strong> من <strong className="font-mono-num text-slate-900">{summaryStats.skillResults.length}</strong> مهارة رئيسية. كل مهارة محتاجة تقوية جهزنا لها مختبر بصري مخصوص!
              </p>
            </div>
            <button
              type="button"
              onClick={startDiagnostic}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>إعادة الفحص</span>
            </button>
          </div>

          {/* Prerequisite Gaps Found */}
          {summaryStats.gapPrereqs.length > 0 && (
            <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                <Layers className="h-4 w-4" />
                <span>أساسيات تأسيسية سريعة هنقوّيها في 60 ثانية:</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {summaryStats.gapPrereqs.map((pid) => {
                  const pr = getPrereqById(pid);
                  return (
                    <span
                      key={pid}
                      className="rounded border border-amber-300 bg-white px-2.5 py-1 text-xs font-bold text-amber-900"
                    >
                      {pr.id}: {pr.titleAr}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Error Categories Breakdown */}
          {Object.keys(summaryStats.errorCounts).length > 0 && (
            <div className="mt-5">
              <h2 className="text-sm font-bold text-slate-900">أكثر نقاط التركيز اللي اكتشفناها:</h2>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {(Object.entries(summaryStats.errorCounts) as [ErrorCategory, number][]).map(([cat, count]) => (
                  <div key={cat} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="text-xs font-bold text-slate-800">{ERROR_CATEGORY_LABELS[cat].ar}</div>
                    <div className="font-mono-num mt-1 text-lg font-extrabold text-slate-900">{count}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rescue Skills Launch List */}
          <div className="mt-6">
            <h2 className="text-sm font-bold text-slate-900">
              مهارات بنقوّيها سوا 💪 (رتبناها لك بالأولوية):
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {summaryStats.rescueSkillIds.map((sid) => {
                const sk = getSkillById(sid);
                return (
                  <div
                    key={sid}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="font-mono-num text-[11px] font-bold text-sky-700">{sk.id}</div>
                      <div className="text-sm font-bold leading-snug text-slate-900">{sk.titleAr}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onLaunchRescueLab(sid)}
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      <span>قوّيها الآن</span>
                    </button>
                  </div>
                );
              })}
              {summaryStats.rescueSkillIds.length === 0 && (
                <div className="col-span-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-800">
                  أداء مذهل! جاوبت على كل الأسئلة التشخيصية صح — انطلق مباشرة لبنك النماذج الثمانية!
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onLaunchRescueLab(firstRescue)}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-3 text-sm font-bold text-white hover:bg-sky-700 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>ابدأ أول مهمة إنقاذ مخصصة الآن</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Running Phase
  const q = current.question;
  const skill = getSkillById(current.skillId);
  const progressPct = Math.round(((index + 1) / queue.length) * 100);
  const chosenOption = selectedOpt ? q.options?.find((o) => o.id === selectedOpt) : null;
  const isCorrect = selectedOpt !== null && selectedOpt === q.correctOptionId;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Progress Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900">
              سؤال <span dir="ltr" className="inline-block font-mono-num">{index + 1}</span> من <span dir="ltr" className="inline-block font-mono-num">{queue.length}</span>
            </span>
            <span className="text-slate-300">|</span>
            {current.kind === 'prereq' ? (
              <span className="font-bold text-amber-800">
                فحص أساس تأسيسي ({current.prereqId})
              </span>
            ) : (
              <span className="font-semibold text-sky-700">
                {skill.id} · {skill.titleAr}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 font-mono-num font-semibold text-slate-600">
            <Clock className="h-3.5 w-3.5" />
            <span>{elapsedSec}s</span>
            {elapsedSec > 60 && <span className="text-amber-600 font-sans text-[11px]">(خذ وقتك بهدوء)</span>}
          </div>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full bg-sky-600 transition-all duration-300" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* Prerequisite Drop-Down Banner */}
      {current.kind === 'prereq' && current.reasonAr && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs font-semibold text-amber-900">
          💡 <MathText text={current.reasonAr} />
        </div>
      )}

      {/* Question Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500">
            اختر الإجابة الصحيحة (يمكنك الضغط على أي مصطلح إنجليزي مسطّر لمعرفة معناه)
          </span>
          <button
            type="button"
            onClick={() => {
              const nextShow = !showTranslation;
              setShowTranslation(nextShow);
              if (nextShow) {
                voiceEngine.speak(q.egyptianQuestionBreakdown, {
                  offlineOnlyMode: profile.offlineOnlyMode,
                });
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              showTranslation
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Volume2 className={`h-3.5 w-3.5 ${showTranslation ? 'text-white' : 'text-sky-600'}`} />
            <span>{showTranslation ? 'إخفاء الترجمة بالمصري' : 'ترجمة السؤال بالمصري'}</span>
          </button>
        </div>

        <div
          dir="ltr"
          className="exam-prompt-ltr rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-left text-base font-medium leading-8 text-slate-900"
        >
          <GlossaryHighlightedStem
            text={q.promptEn}
            offlineOnlyMode={profile.offlineOnlyMode}
            className="text-base font-medium leading-8 text-slate-900"
          />
        </div>

        {/* Visible Egyptian Arabic Explanation Card directly beneath English stem */}
        {showTranslation && (
          <div className="rounded-lg border border-sky-200 bg-sky-50/80 p-4 space-y-2.5 text-right" dir="rtl">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-sky-900">
                ترجمة وتبسيط السؤال بالمصري (Bilingual Breakdown):
              </div>
              <button
                type="button"
                onClick={() =>
                  voiceEngine.speak(q.egyptianQuestionBreakdown, {
                    offlineOnlyMode: profile.offlineOnlyMode,
                  })
                }
                className="inline-flex items-center gap-1 rounded border border-sky-300 bg-white px-2 py-0.5 text-[11px] font-bold text-sky-800 hover:bg-sky-50 cursor-pointer"
              >
                <Volume2 className="h-3 w-3" />
                <span>اسمع تاني</span>
              </button>
            </div>
            <div className="text-sm leading-7 text-slate-800">
              <MathText text={q.egyptianQuestionBreakdown} />
            </div>
            {(() => {
              const matchedTerms = findMatchingGlossaryTerms(q.promptEn).slice(0, 5);
              if (matchedTerms.length === 0) return null;
              return (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {matchedTerms.map((term) => (
                    <span
                      key={term.term}
                      className="inline-flex items-center gap-1 rounded border border-sky-200 bg-white px-2 py-0.5 text-[11px] text-slate-800"
                    >
                      <strong dir="ltr" className="inline-block font-mono text-sky-900">
                        {term.term}
                      </strong>
                      <span>=</span>
                      <MathText text={term.meaningAr} inline />
                    </span>
                  ))}
                </div>
              );
            })()}
            {q.hints[0] && (
              <div className="rounded border border-sky-200/80 bg-white/80 px-3 py-2 text-xs leading-6 text-slate-700">
                <strong className="text-sky-800">فكرة البداية (First Step): </strong>
                <MathText text={q.hints[0]} />
              </div>
            )}
          </div>
        )}

        {q.diagram && (
          <div className="flex justify-center">
            <ExamDiagramRenderer spec={q.diagram} />
          </div>
        )}

        {/* 2x2 Exam Option Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" dir="ltr">
          {q.options?.map((opt) => {
            const picked = selectedOpt === opt.id;
            const right = opt.id === q.correctOptionId;
            let cls = 'border-slate-200 bg-white hover:border-sky-500 hover:bg-sky-50/30';
            if (selectedOpt) {
              if (right) cls = 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500';
              else if (picked) cls = 'border-rose-400 bg-rose-50';
              else cls = 'border-slate-200 bg-slate-50/50 opacity-70';
            }
            return (
              <button
                key={opt.id}
                type="button"
                disabled={selectedOpt !== null}
                onClick={() => handleSelectOption(opt.id)}
                className={`flex items-center gap-3 rounded-lg border p-3.5 text-left transition cursor-pointer disabled:cursor-default ${cls}`}
              >
                <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-800">
                  {opt.id}
                </span>
                <div className="text-base text-slate-900">
                  <MathInline latex={opt.latex} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Feedback & Next */}
        {selectedOpt && (
          <div
            className={`rounded-lg border p-4 space-y-3 ${
              isCorrect ? 'border-emerald-200 bg-emerald-50/60' : 'border-sky-200 bg-sky-50/60'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-slate-900">
                {isCorrect ? 'ممتاز يا بطل! إجابة صحيحة ✓' : 'معلومة مهمة سجلناها عشان نقوّيها سوا 💪'}
              </div>
              {!isCorrect && chosenOption?.diagnosticErrorType && (
                <span className="rounded border border-sky-300 bg-white px-2.5 py-0.5 text-xs font-bold text-sky-800">
                  نقطة التركيز: {ERROR_CATEGORY_LABELS[chosenOption.diagnosticErrorType].ar}
                </span>
              )}
            </div>
            <div className="text-xs leading-6 text-slate-700">
              <MathText
                text={
                  isCorrect
                    ? q.solutionSteps[q.solutionSteps.length - 1]?.egyptianAudio ||
                      q.egyptianQuestionBreakdown
                    : chosenOption?.wrongExplanationAr || q.examTrapAr
                }
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                <span>{index + 1 >= queue.length ? 'عرض نتيجة الفحص وخطة الإنقاذ' : 'السؤال التالي'}</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
