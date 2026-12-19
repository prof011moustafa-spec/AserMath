import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  FileCheck2,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  Loader2,
  PenTool,
  ShieldCheck,
  Sparkles,
  Timer,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  ErrorCategory,
  ExamAttempt,
  Question,
  QuestionType,
  SkillId,
  StudentProfile,
  UnitId,
} from '../../types/math';
import {
  ERROR_CATEGORY_LABELS,
  SKILLS,
  UNITS,
  getSkillById,
} from '../../data/knowledgeGraph';
import { ALL_MODELS, ALL_QUESTIONS, getModelByNumber } from '../../data/models';
import { ExplainResponse, requestQuestionCoaching } from '../../services/aiTutorClient';
import { voiceEngine } from '../../services/voiceEngine';
import { MathBlock, MathInline, MathText } from '../MathText';
import { GlossaryHighlightedStem } from '../GlossaryHighlightedStem';
import { ExamDiagramRenderer } from '../diagrams/ExamDiagramRenderer';
import { WorkingSpace } from '../WorkingSpace';

interface ModelsBankViewProps {
  profile: StudentProfile;
  initialModelNumber?: number;
  initialMode?: 'learn' | 'practice' | 'exam';
  onRecordAttempt: (input: {
    questionId: string;
    skillId: SkillId;
    correct: boolean;
    usedHint: boolean;
    timeSpentSec: number;
    errorCategory?: ErrorCategory;
  }) => void;
  onExamComplete: (attempt: ExamAttempt) => void;
  onLaunchRescueLab: (skillId: SkillId) => void;
}

type BankMode = 'learn' | 'practice' | 'exam';

export const ModelsBankView: React.FC<ModelsBankViewProps> = ({
  profile,
  initialModelNumber = 1,
  initialMode = 'learn',
  onRecordAttempt,
  onExamComplete,
  onLaunchRescueLab,
}) => {
  const [mode, setMode] = useState<BankMode>(initialMode);

  // Filter state for Learn & Practice
  const [modelFilter, setModelFilter] = useState<number | 'all'>(initialModelNumber);
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>('all');
  const [skillFilter, setSkillFilter] = useState<SkillId | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<QuestionType | 'all'>('all');
  const [guaranteedOnly, setGuaranteedOnly] = useState(false);

  // Active question index inside filtered list
  const [qIdx, setQIdx] = useState(0);

  // Per-question interactive state (Learn / Practice)
  const [selectedMcq, setSelectedMcq] = useState<'a' | 'b' | 'c' | 'd' | null>(null);
  const [writtenDraft, setWrittenDraft] = useState('');
  const [writtenRevealed, setWrittenRevealed] = useState(false);
  const [writtenSelfCheck, setWrittenSelfCheck] = useState<'right' | 'wrong' | null>(null);
  const [hintLevel, setHintLevel] = useState(0); // 0..5
  const [revealedStepCount, setRevealedStepCount] = useState(0);
  const [stepChecks, setStepChecks] = useState<Record<number, number>>({});
  const [showWorkingPad, setShowWorkingPad] = useState(false);
  const [qStartedAt, setQStartedAt] = useState<number>(Date.now());

  // AI Egyptian Explanation state
  const [aiExplain, setAiExplain] = useState<ExplainResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Timed Exam Mode state (full 17 questions / 30 marks)
  const [examModelNum, setExamModelNum] = useState<number>(initialModelNumber);
  const [examStage, setExamStage] = useState<'setup' | 'active' | 'grading' | 'report'>('setup');
  const [examSecondsLeft, setExamSecondsLeft] = useState(90 * 60); // 90 min official exam
  const [examStartedAt, setExamStartedAt] = useState<number>(Date.now());
  const [examMcqAnswers, setExamMcqAnswers] = useState<Record<string, 'a' | 'b' | 'c' | 'd'>>({});
  const [examWrittenNotes, setExamWrittenNotes] = useState<Record<string, string>>({});
  const [examWrittenScores, setExamWrittenScores] = useState<Record<string, number>>({});
  const [completedAttempt, setCompletedAttempt] = useState<ExamAttempt | null>(null);

  useEffect(() => {
    setModelFilter(initialModelNumber);
    setExamModelNum(initialModelNumber);
  }, [initialModelNumber]);

  const filteredQuestions = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => {
      if (modelFilter !== 'all' && q.modelNumber !== modelFilter) return false;
      if (unitFilter !== 'all' && q.unitId !== unitFilter) return false;
      if (skillFilter !== 'all' && q.skillId !== skillFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (guaranteedOnly && !q.isGuaranteedWritten) return false;
      return true;
    });
  }, [modelFilter, unitFilter, skillFilter, typeFilter, guaranteedOnly]);

  const safeIdx = Math.min(qIdx, Math.max(0, filteredQuestions.length - 1));
  const currentQ: Question | undefined = filteredQuestions[safeIdx];

  const resetQuestionUi = () => {
    setSelectedMcq(null);
    setWrittenDraft('');
    setWrittenRevealed(false);
    setWrittenSelfCheck(null);
    setHintLevel(0);
    setRevealedStepCount(0);
    setStepChecks({});
    setAiExplain(null);
    setQStartedAt(Date.now());
  };

  const goToQuestion = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= filteredQuestions.length) return;
    setQIdx(nextIndex);
    resetQuestionUi();
  };

  // Exam countdown timer
  useEffect(() => {
    if (mode !== 'exam' || examStage !== 'active') return;
    const id = window.setInterval(() => {
      setExamSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, examStage]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleMcqSelect = (optId: 'a' | 'b' | 'c' | 'd') => {
    if (!currentQ || selectedMcq) return;
    setSelectedMcq(optId);
    const chosen = currentQ.options?.find((o) => o.id === optId);
    const correct = optId === currentQ.correctOptionId;
    const elapsed = Math.max(3, Math.round((Date.now() - qStartedAt) / 1000));
    onRecordAttempt({
      questionId: currentQ.id,
      skillId: currentQ.skillId,
      correct,
      usedHint: hintLevel > 0,
      timeSpentSec: elapsed,
      errorCategory: correct ? undefined : chosen?.diagnosticErrorType || 'Conceptual',
    });
    if (correct) {
      voiceEngine.speak('الله ينور يا بطل! إجابة صح 100%.', {
        offlineOnlyMode: profile.offlineOnlyMode,
      });
    } else {
      voiceEngine.speak(
        chosen?.wrongExplanationAr || currentQ.examTrapAr,
        { offlineOnlyMode: profile.offlineOnlyMode }
      );
    }
  };

  const handleWrittenSelfMark = (outcome: 'right' | 'wrong') => {
    if (!currentQ || writtenSelfCheck) return;
    setWrittenSelfCheck(outcome);
    const elapsed = Math.max(5, Math.round((Date.now() - qStartedAt) / 1000));
    onRecordAttempt({
      questionId: currentQ.id,
      skillId: currentQ.skillId,
      correct: outcome === 'right',
      usedHint: hintLevel > 0 || revealedStepCount > 0,
      timeSpentSec: elapsed,
      errorCategory: outcome === 'right' ? undefined : 'Procedural',
    });
  };

  const handleExplainQuestion = async () => {
    if (!currentQ) return;
    setAiLoading(true);
    try {
      const chosen = selectedMcq ? currentQ.options?.find((o) => o.id === selectedMcq) : undefined;
      const resp = await requestQuestionCoaching(currentQ, {
        studentAttempt: chosen ? chosen.latex : writtenDraft || undefined,
        errorType: chosen?.diagnosticErrorType,
        mode: 'breakdown',
        offlineOnlyMode: profile.offlineOnlyMode,
      });
      setAiExplain(resp);
      voiceEngine.speak(resp.spokenScript || resp.egyptianSummary, {
        offlineOnlyMode: profile.offlineOnlyMode,
      });
    } catch {
      setAiExplain({
        source: 'deterministic',
        egyptianSummary: currentQ.egyptianQuestionBreakdown,
        keyTermTranslations: [],
        stepByStepHint: currentQ.hints[0] || currentQ.examTrapAr,
        encouragement: 'كمّل يا بطل — راجع الخطوة الأولى وابدأ بالهدوء وهتقفل السؤال ده!',
        spokenScript: currentQ.egyptianQuestionBreakdown,
      });
    } finally {
      setAiLoading(false);
    }
  };

  // Start Full Timed Exam
  const activeExamModel = useMemo(() => getModelByNumber(examModelNum), [examModelNum]);

  const startTimedExam = () => {
    setExamMcqAnswers({});
    setExamWrittenNotes({});
    const defaultWritten: Record<string, number> = {};
    for (const q of activeExamModel.questions) {
      if (q.type !== 'mcq') defaultWritten[q.id] = q.marks;
    }
    setExamWrittenScores(defaultWritten);
    setExamSecondsLeft(90 * 60);
    setExamStartedAt(Date.now());
    setCompletedAttempt(null);
    setExamStage('active');
    voiceEngine.stop();
  };

  const finishExamGrading = () => {
    let totalScore = 0;
    const wrongIds: string[] = [];
    const errorCounts: Partial<Record<ErrorCategory, number>> = {};

    for (const q of activeExamModel.questions) {
      if (q.type === 'mcq') {
        const picked = examMcqAnswers[q.id];
        if (picked === q.correctOptionId) {
          totalScore += q.marks;
        } else {
          wrongIds.push(q.id);
          const opt = q.options?.find((o) => o.id === picked);
          const errCat: ErrorCategory = opt?.diagnosticErrorType || 'Conceptual';
          errorCounts[errCat] = (errorCounts[errCat] || 0) + 1;
          onRecordAttempt({
            questionId: q.id,
            skillId: q.skillId,
            correct: false,
            usedHint: false,
            timeSpentSec: 45,
            errorCategory: errCat,
          });
        }
      } else {
        const earned = Math.max(0, Math.min(q.marks, examWrittenScores[q.id] ?? 0));
        totalScore += earned;
        if (earned < q.marks) {
          wrongIds.push(q.id);
          errorCounts.Procedural = (errorCounts.Procedural || 0) + 1;
          onRecordAttempt({
            questionId: q.id,
            skillId: q.skillId,
            correct: false,
            usedHint: false,
            timeSpentSec: 90,
            errorCategory: 'Procedural',
          });
        } else {
          onRecordAttempt({
            questionId: q.id,
            skillId: q.skillId,
            correct: true,
            usedHint: false,
            timeSpentSec: 80,
          });
        }
      }
    }

    const durationSec = Math.max(30, Math.round((Date.now() - examStartedAt) / 1000));
    const attempt: ExamAttempt = {
      id: `EXAM-${Date.now()}`,
      modelNumber: activeExamModel.modelNumber,
      completedAt: new Date().toISOString(),
      score: totalScore,
      totalMarks: activeExamModel.totalMarks,
      durationSec,
      wrongQuestionIds: wrongIds,
      errorCounts,
    };
    setCompletedAttempt(attempt);
    onExamComplete(attempt);
    setExamStage('report');
    voiceEngine.speak(
      `ألف مبروك إنك خلصت النموذج رقم ${activeExamModel.modelNumber}! درجتك هي ${totalScore} من 30. تعال نشوف الأسئلة اللي محتاجة تقوية عشان المرة الجاية تقفلها 30 من 30!`,
      { offlineOnlyMode: profile.offlineOnlyMode }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            بنك النماذج الاسترشادية الثمانية الرسمية (136 سؤال · الوزارة 2026/2027)
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            نص إنجليزي مطابق 100% لورقة الامتحان · معادلات KaTeX مضبوطة LTR · رسوم هندسية تفاعلية · حلول مراجعة رياضياً
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 shrink-0">
          {(
            [
              { id: 'learn', label: 'وضع التعلم' },
              { id: 'practice', label: 'تدريب حر' },
              { id: 'exam', label: 'امتحان بزمن (30 درجة)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                if (tab.id !== 'exam') resetQuestionUi();
              }}
              className={`rounded-md px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                mode === tab.id
                  ? 'bg-slate-900 !text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================= EXAM MODE ================= */}
      {mode === 'exam' && (
        <div className="space-y-6">
          {examStage === 'setup' && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">اختر النموذج الرسمي لبدء محاكاة الامتحان الكامل</h2>
                <p className="mt-1 text-xs text-slate-600">
                  17 سؤال (9 اختياري + 3 قصير + 5 مقالي) · 30 درجة · مؤقت 90 دقيقة · بدون تلميحات أثناء الحل · مسودة تفاعلية (Working Space) تحت كل سؤال مقالي
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {ALL_MODELS.map((m) => {
                  const selected = examModelNum === m.modelNumber;
                  const best = profile.examAttempts
                    .filter((e) => e.modelNumber === m.modelNumber)
                    .reduce((acc, e) => Math.max(acc, e.score), -1);
                  return (
                    <button
                      key={m.modelNumber}
                      type="button"
                      onClick={() => setExamModelNum(m.modelNumber)}
                      className={`rounded-xl border p-4 text-right transition cursor-pointer ${
                        selected
                          ? 'border-slate-900 bg-slate-900 !text-white'
                          : 'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-sm font-bold ${selected ? '!text-white' : 'text-slate-900'}`}>{m.titleAr}</span>
                        <span className={`text-xs font-semibold ${selected ? 'text-slate-200' : 'text-slate-500'}`}>
                          30 درجة (<span dir="ltr" className="inline-block font-mono-num">30 Marks</span>)
                        </span>
                      </div>
                      <div className={`mt-1 text-[11px] ${selected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {m.broadcastDate}
                      </div>
                      {best >= 0 && (
                        <div className={`mt-2 text-xs font-bold ${selected ? 'text-emerald-300' : 'text-emerald-700'}`}>
                          أعلى درجة: <span dir="ltr" className="inline-block font-mono-num">{best}/30</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={startTimedExam}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Timer className="h-4 w-4" />
                  <span>ابدأ {activeExamModel.titleAr} الآن (90 دقيقة)</span>
                </button>
              </div>
            </div>
          )}

          {examStage === 'active' && (
            <div className="space-y-5">
              {/* Sticky Exam Control Bar */}
              <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-300 bg-slate-900 px-5 py-3.5 text-white shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold">{activeExamModel.titleAr}</span>
                  <span className="text-xs text-slate-400">|</span>
                  <span className="text-xs text-slate-300">
                    تم حل <span dir="ltr" className="inline-block font-mono-num">{Object.keys(examMcqAnswers).length}/9</span> اختياري (MCQ)
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 font-mono-num text-base font-bold text-amber-300">
                    <Clock className="h-4 w-4" />
                    <span>{formatTimer(examSecondsLeft)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExamStage('grading')}
                    className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    تسليم ورقة الامتحان والتصحيح ←
                  </button>
                </div>
              </div>

              {/* All 17 Exam Questions */}
              {activeExamModel.questions.map((q) => (
                <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-xs font-bold text-white">
                        {q.questionNumber}
                      </span>
                      <span className="text-xs font-semibold text-slate-500" dir="ltr">
                        {q.sectionTitle}
                      </span>
                    </div>
                    <span className="font-mono-num text-xs font-bold text-slate-700">
                      {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
                    </span>
                  </div>

                  <div className="exam-prompt-ltr text-base font-medium leading-8 text-slate-900">
                    <MathText text={q.promptEn} dir="ltr" />
                  </div>
                  {q.displayMathLatex && <MathBlock latex={q.displayMathLatex} />}
                  {q.diagram && (
                    <div className="flex justify-center">
                      <ExamDiagramRenderer spec={q.diagram} />
                    </div>
                  )}

                  {q.type === 'mcq' && q.options ? (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" dir="ltr">
                      {q.options.map((opt) => {
                        const chosen = examMcqAnswers[q.id] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setExamMcqAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                            }
                            className={`flex items-center gap-3 rounded-lg border p-3 text-left transition cursor-pointer ${
                              chosen
                                ? 'border-slate-900 bg-slate-900 !text-white'
                                : 'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-slate-400'
                            }`}
                          >
                            <span
                              className={`font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs font-bold ${
                                chosen ? 'bg-white text-slate-900' : 'bg-white text-slate-700 border border-slate-200'
                              }`}
                            >
                              {opt.id}
                            </span>
                            <MathInline latex={opt.latex} />
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <textarea
                        rows={3}
                        dir="ltr"
                        value={examWrittenNotes[q.id] || ''}
                        onChange={(e) =>
                          setExamWrittenNotes((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Write your final answer or steps here..."
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                      />
                      <WorkingSpace height={210} title={`Working space — Q${q.questionNumber}`} />
                    </div>
                  )}
                </div>
              ))}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setExamStage('grading')}
                  className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  إنهاء الامتحان والانتقال للتصحيح ←
                </button>
              </div>
            </div>
          )}

          {examStage === 'grading' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-5">
                <h2 className="text-lg font-bold text-slate-900">
                  تصحيح الأسئلة المقالية (Q10–Q17) بناءً على نموذج الإجابة الرسمي
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  الأسئلة الاختيارية (Q1–Q9) تم تصحيحها تلقائياً! قارن حلك في الأسئلة المقالية بالحل الرسمي واختار الدرجة المستحقة بأمانة عشان تقرير الأخطاء يكون دقيق 100%.
                </p>
              </div>

              {activeExamModel.questions
                .filter((q) => q.type !== 'mcq')
                .map((q) => (
                  <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        <span dir="ltr" className="inline-block font-mono-num">Q{q.questionNumber}</span> ({q.marks} {q.marks === 1 ? 'Mark · درجة' : 'Marks · درجات'}) — {getSkillById(q.skillId).titleAr}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-slate-500 ml-1">درجتك:</span>
                        {Array.from({ length: q.marks + 1 }, (_, scoreVal) => (
                          <button
                            key={scoreVal}
                            type="button"
                            onClick={() =>
                              setExamWrittenScores((prev) => ({ ...prev, [q.id]: scoreVal }))
                            }
                            className={`font-mono-num h-8 w-8 rounded-md border text-xs font-bold cursor-pointer ${
                              examWrittenScores[q.id] === scoreVal
                                ? 'border-slate-900 bg-slate-900 !text-white'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {scoreVal}
                          </button>
                        ))}
                      </div>
                    </div>

                    {examWrittenNotes[q.id] && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                        <div className="font-bold text-slate-600 mb-1">إجابتك المكتوبة:</div>
                        <div dir="ltr" className="font-mono text-slate-900 whitespace-pre-wrap">
                          {examWrittenNotes[q.id]}
                        </div>
                      </div>
                    )}

                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                      <div className="text-xs font-bold text-emerald-800">نموذج الإجابة الرسمي المراجع رياضياً:</div>
                      {q.solutionSteps.map((st, idx) => (
                        <div key={idx} className="text-xs text-slate-800">
                          <span className="font-bold">{idx + 1}. <MathText text={st.labelAr} inline />: </span>
                          <MathInline latex={st.mathLatex} />
                        </div>
                      ))}
                      {q.diagram && (q.diagram.kind === 'parabola_graph' || q.diagram.kind === 'dilation_grid') && (
                        <div className="pt-2 flex flex-col items-center gap-1.5">
                          <div className="text-[11px] font-bold text-emerald-800">الرسم البياني النموذجي للمقارنة:</div>
                          <ExamDiagramRenderer spec={q.diagram} revealSolution />
                        </div>
                      )}
                      <div className="pt-2 border-t border-emerald-200 text-xs font-bold text-emerald-900">
                        الإجابة النهائية: <MathInline latex={q.finalAnswerLatex} />
                      </div>
                    </div>
                  </div>
                ))}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={finishExamGrading}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800 cursor-pointer"
                >
                  <FileCheck2 className="h-4 w-4" />
                  <span>اعتماد النتيجة وعرض تقرير الأخطاء الجذري</span>
                </button>
              </div>
            </div>
          )}

          {examStage === 'report' && completedAttempt && (
            <div className="rounded-xl border border-slate-200 bg-white p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <span className="text-xs font-bold text-emerald-700">تقرير ما بعد الامتحان · {activeExamModel.titleAr}</span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-mono-num text-5xl font-extrabold text-slate-900">
                      {completedAttempt.score}
                    </span>
                    <span className="font-mono-num text-xl font-semibold text-slate-400">
                      / {completedAttempt.totalMarks}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setExamStage('setup')}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    اختر نموذجاً آخر
                  </button>
                  <button
                    type="button"
                    onClick={startTimedExam}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    إعادة نفس النموذج
                  </button>
                </div>
              </div>

              {completedAttempt.wrongQuestionIds.length === 0 ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-sm font-bold text-emerald-800">
                  🎉 الدرجة النهائية 30/30! أداء أسطوري يا بطل! انتقل للنموذج اللي بعده لتأكيد الامتياز.
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    الأسئلة اللي محتاجة مراجعة سريعة ({completedAttempt.wrongQuestionIds.length} سؤال) مع مختبر الإنقاذ المباشر:
                  </h3>
                  <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {completedAttempt.wrongQuestionIds.map((qid) => {
                      const q = activeExamModel.questions.find((item) => item.id === qid);
                      if (!q) return null;
                      const sk = getSkillById(q.skillId);
                      return (
                        <div key={qid} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                              <span className="font-mono-num rounded bg-slate-100 px-2 py-0.5">Q{q.questionNumber}</span>
                              <span>{sk.titleAr}</span>
                              <span className="text-slate-500">
                                (<span dir="ltr" className="inline-block font-mono-num">{q.marks}</span> {q.marks === 1 ? 'Mark · درجة' : 'Marks · درجات'})
                              </span>
                            </div>
                            <div className="text-xs text-slate-600">
                              الإجابة الصحيحة: <MathInline latex={q.finalAnswerLatex} />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onLaunchRescueLab(q.skillId)}
                            className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
                          >
                            <FlaskConical className="h-3.5 w-3.5" />
                            <span>عالجها في المختبر</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================= LEARN / PRACTICE MODE ================= */}
      {mode !== 'exam' && (
        <>
          {/* Filter Bar */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-500">النموذج الرسمي</label>
                <select
                  value={modelFilter}
                  onChange={(e) => {
                    setModelFilter(e.target.value === 'all' ? 'all' : Number(e.target.value));
                    setQIdx(0);
                    resetQuestionUi();
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  <option value="all">كل النماذج الثمانية (136 سؤال)</option>
                  {ALL_MODELS.map((m) => (
                    <option key={m.modelNumber} value={m.modelNumber}>
                      {m.titleAr} (17 سؤال)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-500">الوحدة (Unit)</label>
                <select
                  value={unitFilter}
                  onChange={(e) => {
                    setUnitFilter(e.target.value as UnitId | 'all');
                    setSkillFilter('all');
                    setQIdx(0);
                    resetQuestionUi();
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  <option value="all">كل الوحدات (U1–U4)</option>
                  {Object.values(UNITS).map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.titleAr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-500">المهارة (Skill)</label>
                <select
                  value={skillFilter}
                  onChange={(e) => {
                    setSkillFilter(e.target.value as SkillId | 'all');
                    setQIdx(0);
                    resetQuestionUi();
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  <option value="all">كل المهارات (16)</option>
                  {SKILLS.filter((s) => unitFilter === 'all' || s.unitId === unitFilter).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} · {s.titleAr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-500">نوع السؤال</label>
                <select
                  value={typeFilter}
                  onChange={(e) => {
                    setTypeFilter(e.target.value as QuestionType | 'all');
                    setQIdx(0);
                    resetQuestionUi();
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  <option value="all">الكل (اختياري + مقالي)</option>
                  <option value="mcq">اختياري Q1–Q9 (1 درجة)</option>
                  <option value="short">مقالي قصير Q10–Q12 (2 درجة)</option>
                  <option value="extended">مقالي ممتد Q13–Q17 (3 درجات)</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => {
                    setGuaranteedOnly((v) => !v);
                    setQIdx(0);
                    resetQuestionUi();
                  }}
                  className={`w-full rounded-lg border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                    guaranteedOnly
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {guaranteedOnly ? '✓ المقالي المضمون فقط (15د)' : 'فلتر المقالي المضمون (15د)'}
                </button>
              </div>
            </div>

            {/* Quick question number jump strip */}
            {filteredQuestions.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
                <span className="text-[11px] font-semibold text-slate-500 ml-1">
                  عدد النتائج: <strong className="font-mono-num text-slate-900">{filteredQuestions.length}</strong>
                </span>
                {filteredQuestions.slice(0, 34).map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goToQuestion(idx)}
                    className={`font-mono-num h-7 min-w-[2.2rem] rounded border px-1.5 text-[11px] font-bold transition cursor-pointer ${
                      idx === safeIdx
                        ? 'border-slate-900 bg-slate-900 !text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {modelFilter === 'all' ? `M${q.modelNumber}.${q.questionNumber}` : `Q${q.questionNumber}`}
                  </button>
                ))}
                {filteredQuestions.length > 34 && (
                  <span className="text-[11px] text-slate-400">
                    +{filteredQuestions.length - 34} سؤال (استخدم أزرار السابق/التالي)
                  </span>
                )}
              </div>
            )}
          </div>

          {!currentQ ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              لا توجد أسئلة تطابق هذا الفلتر — جرّب اختيار «الكل» لإظهار كل الأسئلة.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Main Question Sheet */}
              <div className="lg:col-span-8 space-y-5">
                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
                  {/* Question Meta Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num rounded-md bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                        Model {currentQ.modelNumber} · Q{currentQ.questionNumber}
                      </span>
                      <span className="font-mono-num text-xs font-bold text-slate-600">
                        {currentQ.marks} {currentQ.marks === 1 ? 'Mark' : 'Marks'}
                      </span>
                      <span className="text-xs font-semibold text-sky-700">
                        {currentQ.skillId} · {getSkillById(currentQ.skillId).titleAr}
                      </span>
                      {currentQ.isGuaranteedWritten && (
                        <span className="text-xs font-bold text-emerald-700">· مضمون في الامتحان</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-700">
                      <ShieldCheck className="h-4 w-4" />
                      <span>{currentQ.verifiedByMathEngine ? 'مراجع رياضياً ✓' : 'مقترح'}</span>
                    </div>
                  </div>

                  {/* Page 42 Review Flag Notice */}
                  {currentQ.reviewFlag && (
                    <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-xs leading-6 text-amber-900">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <div>
                        <strong className="font-bold">ملاحظة مراجعة (ص 42 من الكراسة الرسمية): </strong>
                        <MathText text={currentQ.reviewFlag} inline />
                      </div>
                    </div>
                  )}

                  {/* Official Section Title + Verbatim English Prompt */}
                  <div className="space-y-3">
                    <div dir="ltr" className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      {currentQ.sectionTitle}
                    </div>
                    <div className="exam-prompt-ltr rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-base font-medium leading-8 text-slate-900">
                      <GlossaryHighlightedStem
                        text={currentQ.promptEn}
                        offlineOnlyMode={profile.offlineOnlyMode}
                        className="text-base font-medium leading-8 text-slate-900"
                      />
                    </div>
                    {currentQ.displayMathLatex && <MathBlock latex={currentQ.displayMathLatex} />}
                    {currentQ.diagram && (
                      <div className="flex justify-center pt-1">
                        <ExamDiagramRenderer
                          spec={currentQ.diagram}
                          revealSolution={revealedStepCount > 0 || writtenRevealed || Boolean(selectedMcq)}
                        />
                      </div>
                    )}
                  </div>

                  {/* Interactive Answer Area: MCQ vs Written */}
                  {currentQ.type === 'mcq' && currentQ.options ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" dir="ltr">
                        {currentQ.options.map((opt) => {
                          const picked = selectedMcq === opt.id;
                          const right = opt.id === currentQ.correctOptionId;
                          let cls = 'border-slate-200 bg-white hover:border-sky-500';
                          if (selectedMcq) {
                            if (right) cls = 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500';
                            else if (picked) cls = 'border-rose-400 bg-rose-50';
                          }
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleMcqSelect(opt.id)}
                              className={`flex items-center gap-3 rounded-lg border p-3.5 text-left transition cursor-pointer ${cls}`}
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

                      {selectedMcq && (
                        <div
                          className={`rounded-lg border p-4 text-xs leading-6 ${
                            selectedMcq === currentQ.correctOptionId
                              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                              : 'border-rose-200 bg-rose-50/70 text-rose-950'
                          }`}
                        >
                          {selectedMcq === currentQ.correctOptionId ? (
                            <div className="flex items-start gap-2 font-bold text-emerald-800">
                              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                              <span>
                                إجابة صحيحة!{' '}
                                <MathText
                                  text={currentQ.solutionSteps[currentQ.solutionSteps.length - 1]?.egyptianAudio || ''}
                                  inline
                                />
                              </span>
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              <div className="flex items-start gap-2 font-bold text-rose-800">
                                <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                <MathText
                                  text={
                                    currentQ.options.find((o) => o.id === selectedMcq)?.wrongExplanationAr ||
                                    'اختيار قريب — راجع الخطوات وفخ الامتحان تحت!'
                                  }
                                  inline
                                />
                              </div>
                              <div>
                                الإجابة الصحيحة هي الاختيار{' '}
                                <strong className="font-mono-num uppercase">{currentQ.correctOptionId}</strong>:{' '}
                                <MathInline latex={currentQ.finalAnswerLatex} />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Written Question (Q10–Q17) */
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-bold text-slate-700">
                          اكتب خطواتك أو استخدم المسودة اليدوية (Working Space):
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowWorkingPad((v) => !v)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <PenTool className="h-3.5 w-3.5" />
                          <span>{showWorkingPad ? 'إخفاء مسودة الرسم' : 'افتح مسودة الرسم اليدوي'}</span>
                        </button>
                      </div>

                      <textarea
                        rows={3}
                        dir="ltr"
                        value={writtenDraft}
                        onChange={(e) => setWrittenDraft(e.target.value)}
                        placeholder="Type your steps or final answer before revealing the official solution..."
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                      />

                      {showWorkingPad && <WorkingSpace height={240} />}

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setWrittenRevealed(true);
                            setRevealedStepCount(currentQ.solutionSteps.length);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>إظهار الحل النموذجي والمقارنة</span>
                        </button>

                        {writtenRevealed && !writtenSelfCheck && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-600">قيّم حلك:</span>
                            <button
                              type="button"
                              onClick={() => handleWrittenSelfMark('right')}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                            >
                              حلّيتها صح ✓
                            </button>
                            <button
                              type="button"
                              onClick={() => handleWrittenSelfMark('wrong')}
                              className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
                            >
                              محتاج أتدرّب عليها تاني
                            </button>
                          </div>
                        )}
                        {writtenSelfCheck && (
                          <span className="text-xs font-bold text-emerald-700">
                            ✓ تم تسجيل محاولتك في ملف التقدم
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Step-by-Step Interactive Solution Drawer */}
                  <div className="border-t border-slate-100 pt-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        خطوات الحل النموذجي التفاعلية ({revealedStepCount}/{currentQ.solutionSteps.length})
                      </h3>
                      <div className="flex items-center gap-2">
                        {revealedStepCount < currentQ.solutionSteps.length && (
                          <button
                            type="button"
                            onClick={() => setRevealedStepCount((c) => c + 1)}
                            className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100 cursor-pointer"
                          >
                            + اكشف الخطوة التالية
                          </button>
                        )}
                        {revealedStepCount < currentQ.solutionSteps.length ? (
                          <button
                            type="button"
                            onClick={() => setRevealedStepCount(currentQ.solutionSteps.length)}
                            className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
                          >
                            كشف الكل
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setRevealedStepCount(0)}
                            className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
                          >
                            إخفاء
                          </button>
                        )}
                      </div>
                    </div>

                    {revealedStepCount > 0 && (
                      <div className="space-y-3">
                        {currentQ.solutionSteps.slice(0, revealedStepCount).map((st, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">
                                الخطوة {idx + 1}: <MathText text={st.labelAr} inline />
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  voiceEngine.speak(st.egyptianAudio, {
                                    offlineOnlyMode: profile.offlineOnlyMode,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-sky-700 hover:bg-sky-50 cursor-pointer shrink-0"
                              >
                                <Volume2 className="h-3 w-3" />
                                <span>اسمع الشرح</span>
                              </button>
                            </div>
                            <MathBlock latex={st.mathLatex} />
                            <MathText text={st.egyptianAudio} className="text-xs leading-6 text-slate-700" />

                            {st.interactiveCheck && (
                              <div className="mt-2 rounded-md border border-sky-200 bg-white p-3">
                                <div className="text-xs font-bold text-sky-900">
                                  تحقق سريع: <MathText text={st.interactiveCheck.promptAr} inline />
                                </div>
                                <div className="mt-2 flex flex-wrap gap-2">
                                  {st.interactiveCheck.choices.map((ch, cIdx) => {
                                    const picked = stepChecks[idx] === cIdx;
                                    const right = cIdx === st.interactiveCheck!.correctIndex;
                                    return (
                                      <button
                                        key={cIdx}
                                        type="button"
                                        onClick={() => setStepChecks((prev) => ({ ...prev, [idx]: cIdx }))}
                                        className={`rounded border px-3 py-1 text-xs font-bold cursor-pointer ${
                                          picked
                                            ? right
                                              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                                              : 'border-rose-400 bg-rose-50 text-rose-800'
                                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-400'
                                        }`}
                                      >
                                        <MathText text={ch} inline />
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                        {currentQ.diagram && (currentQ.diagram.kind === 'parabola_graph' || currentQ.diagram.kind === 'dilation_grid') && (
                          <div className="rounded-lg border border-sky-200 bg-sky-50/40 p-4 space-y-2.5">
                            <div className="text-xs font-bold text-sky-900">
                              الرسم البياني النموذجي (قارنه برسمك في المسودة):
                            </div>
                            <div className="flex justify-center">
                              <ExamDiagramRenderer spec={currentQ.diagram} revealSolution />
                            </div>
                          </div>
                        )}
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm font-bold text-emerald-950">
                          الإجابة النهائية المراجعة: <MathInline latex={currentQ.finalAnswerLatex} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Prev / Next Navigation */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      disabled={safeIdx === 0}
                      onClick={() => goToQuestion(safeIdx - 1)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                      <span>السؤال السابق</span>
                    </button>
                    <span className="font-mono-num text-xs font-semibold text-slate-500">
                      {safeIdx + 1} / {filteredQuestions.length}
                    </span>
                    <button
                      type="button"
                      disabled={safeIdx >= filteredQuestions.length - 1}
                      onClick={() => goToQuestion(safeIdx + 1)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                    >
                      <span>السؤال التالي</span>
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Companion Sidebar: Egyptian AI Coach + 5-Tier Hints + Lab Link */}
              <div className="lg:col-span-4 space-y-4">
                {/* Explain the Question in Egyptian Arabic */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Sparkles className="h-4 w-4 text-sky-600" />
                      <span>اشرحلي السؤال بالمصري</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        voiceEngine.speak(currentQ.egyptianQuestionBreakdown, {
                          offlineOnlyMode: profile.offlineOnlyMode,
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>صوت مصري</span>
                    </button>
                  </div>

                  <MathText
                    text={currentQ.egyptianQuestionBreakdown}
                    className="text-xs leading-6 text-slate-700"
                  />

                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleExplainQuestion}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>المعلم بيجهز شرح مبسط...</span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Explain the Question (اشرحلي أعمق بالذكاء الاصطناعي)</span>
                      </>
                    )}
                  </button>

                  {aiExplain && (
                    <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-3.5 space-y-2 text-xs leading-6 text-slate-800">
                      <div className="font-bold text-sky-900">
                        {aiExplain.source === 'ai' ? '✨ شرح المعلم الذكي:' : '📘 الشرح الفوري المضمون:'}
                      </div>
                      <MathText text={aiExplain.egyptianSummary} />
                      {aiExplain.stepByStepHint && (
                        <div className="rounded border border-sky-200/80 bg-white/80 p-2 text-slate-700">
                          <span className="font-bold text-sky-900">مفتاح الحل: </span>
                          <MathText text={aiExplain.stepByStepHint} inline />
                        </div>
                      )}
                      {aiExplain.keyTermTranslations.length > 0 && (
                        <div className="space-y-1 pt-1 border-t border-sky-200">
                          {aiExplain.keyTermTranslations.map((t, i) => (
                            <div key={i}>
                              <strong dir="ltr" className="inline-block font-mono text-slate-900">
                                {t.term}
                              </strong>
                              : <MathText text={t.meaningAr} inline />
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="font-semibold text-emerald-800">
                        <MathText text={aiExplain.encouragement} inline />
                      </div>
                    </div>
                  )}
                </div>

                {/* 5-Tier Progressive Hints */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                      <span>تلميحات متدرجة ({hintLevel}/5)</span>
                    </div>
                    {hintLevel < 5 && (
                      <button
                        type="button"
                        onClick={() => setHintLevel((h) => Math.min(5, h + 1))}
                        className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
                      >
                        + تلميح {hintLevel + 1}
                      </button>
                    )}
                  </div>
                  {hintLevel === 0 ? (
                    <p className="text-xs text-slate-500">
                      حاول تفكر فيها الأول، ولو احتجت زقّة صغيرة اضغط «+ تلميح 1» بدون ما نحرق الحل!
                    </p>
                  ) : (
                    <ol className="space-y-2 text-xs leading-6 text-slate-700">
                      {currentQ.hints.slice(0, hintLevel).map((h, i) => (
                        <li key={i} className="rounded-md bg-amber-50/70 p-2.5 border border-amber-100">
                          <span className="font-bold text-amber-900">تلميح {i + 1}: </span>
                          <MathText text={h} inline />
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                {/* Exam Trap & Rescue Lab CTA */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-rose-700">
                    <HelpCircle className="h-4 w-4" />
                    <span>فخ الامتحان اللي لازم تتفاداه:</span>
                  </div>
                  <MathText text={currentQ.examTrapAr} className="text-xs leading-6 text-slate-700" />
                  <button
                    type="button"
                    onClick={() => onLaunchRescueLab(currentQ.skillId)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-900 bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span>افتح مختبر مهارة {currentQ.skillId}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
