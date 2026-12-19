import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import { ErrorCategory, LabId, PrereqId, Question, RescuePlan, SkillId, StudentProfile } from '../../types/math';
import { PREREQUISITES, SKILLS, getPrereqById, getSkillById } from '../../data/knowledgeGraph';
import { getQuestionsBySkill } from '../../data/models';
import { generatePrereqDrill, generateTwinForSkill } from '../../engine/variantGenerator';
import { requestMorphRescuePlan } from '../../services/aiTutorClient';
import { voiceEngine } from '../../services/voiceEngine';
import { MathBlock, MathInline, MathText } from '../MathText';
import { GlossaryHighlightedStem } from '../GlossaryHighlightedStem';
import { PowerDecoderLab, AlgebraTilesFactorLab, RationalDomainShieldLab, ParabolaVertexLab } from './Unit12Labs';
import { SimilarityRadarLab, DilationCanvasLab, TrigRightTriangleLab, SlopeCompassLab } from './Unit3Labs';
import { StatsDispersionLab } from './Unit4Lab';

interface LabsHubProps {
  profile: StudentProfile;
  initialSkillId: SkillId;
  onAttempt: (input: {
    questionId: string;
    skillId: SkillId;
    correct: boolean;
    usedHint: boolean;
    timeSpentSec: number;
    errorCategory?: ErrorCategory;
    prereqId?: PrereqId;
  }) => void;
  onPrereqAttempt: (prereqId: PrereqId, correct: boolean) => void;
  onSaveRescuePlan: (plan: RescuePlan) => void;
}

const LAB_CATALOG: { id: LabId; titleEn: string; titleAr: string; unitLabel: string }[] = [
  { id: 'PowerDecoderLab', titleEn: 'Power Decoder Lab', titleAr: 'فك شفرة القوى والأسس', unitLabel: 'Unit 1' },
  { id: 'AlgebraTilesFactorLab', titleEn: 'Algebra Tiles Lab', titleAr: 'بلاطات التحليل الجبري', unitLabel: 'Unit 2' },
  { id: 'RationalDomainShieldLab', titleEn: 'Rational Domain Shield', titleAr: 'درع المجال والكسور', unitLabel: 'Unit 2' },
  { id: 'ParabolaVertexLab', titleEn: 'Parabola Vertex Lab', titleAr: 'الدالة التربيعية والرأس', unitLabel: 'Unit 2' },
  { id: 'SimilarityRadarLab', titleEn: 'Similarity Radar Lab', titleAr: 'رادار تشابه المثلثات', unitLabel: 'Unit 3' },
  { id: 'DilationCanvasLab', titleEn: 'Dilation Canvas Lab', titleAr: 'التمدد في المستوى الإحداثي', unitLabel: 'Unit 3' },
  { id: 'TrigRightTriangleLab', titleEn: 'Trig Right-Triangle Lab', titleAr: 'المثلث القائم والنسب المثلثية', unitLabel: 'Unit 3' },
  { id: 'SlopeCompassLab', titleEn: 'Slope Compass Lab', titleAr: 'بوصلة الميل ومعادلة المستقيم', unitLabel: 'Unit 3' },
  { id: 'StatsDispersionLab', titleEn: 'Stats Dispersion Lab', titleAr: 'المدى والانحراف المعياري', unitLabel: 'Unit 4' },
];

export const RenderLabComponent: React.FC<{ labId: LabId }> = ({ labId }) => {
  switch (labId) {
    case 'PowerDecoderLab':
      return <PowerDecoderLab />;
    case 'AlgebraTilesFactorLab':
      return <AlgebraTilesFactorLab />;
    case 'RationalDomainShieldLab':
      return <RationalDomainShieldLab />;
    case 'ParabolaVertexLab':
      return <ParabolaVertexLab />;
    case 'SimilarityRadarLab':
      return <SimilarityRadarLab />;
    case 'DilationCanvasLab':
      return <DilationCanvasLab />;
    case 'TrigRightTriangleLab':
      return <TrigRightTriangleLab />;
    case 'SlopeCompassLab':
      return <SlopeCompassLab />;
    case 'StatsDispersionLab':
      return <StatsDispersionLab />;
  }
};

export const LabsHub: React.FC<LabsHubProps> = ({
  profile,
  initialSkillId,
  onAttempt,
  onPrereqAttempt,
  onSaveRescuePlan,
}) => {
  const [selectedSkillId, setSelectedSkillId] = useState<SkillId>(initialSkillId);
  const [activeTab, setActiveTab] = useState<'studio' | 'all_labs'>('studio');
  const [standaloneLab, setStandaloneLab] = useState<LabId>('PowerDecoderLab');

  // 6-Step Adaptive Mastery Loop state
  const [loopStep, setLoopStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [morphLoading, setMorphLoading] = useState(false);
  const [morphError, setMorphError] = useState<string | null>(null);
  const [fadingChoice, setFadingChoice] = useState<string | null>(null);
  const [guidedHintLevel, setGuidedHintLevel] = useState(0);
  const [twinQ, setTwinQ] = useState<Question>(() => generateTwinForSkill(initialSkillId));
  const [twinSelected, setTwinSelected] = useState<'a' | 'b' | 'c' | 'd' | null>(null);
  const [twinStartedAt, setTwinStartedAt] = useState<number>(() => Date.now());
  const [independentCount, setIndependentCount] = useState(0);
  const [prereqDrill, setPrereqDrill] = useState<Question | null>(null);
  const [prereqSelected, setPrereqSelected] = useState<'a' | 'b' | 'c' | 'd' | null>(null);

  const skill = getSkillById(selectedSkillId);
  const progress = profile.skillProgress[selectedSkillId];
  const rescuePlan = profile.activeRescuePlans[selectedSkillId];
  const sampleExamQ = useMemo(() => getQuestionsBySkill(selectedSkillId)[0], [selectedSkillId]);

  const handleSelectSkill = (id: SkillId) => {
    setSelectedSkillId(id);
    setLoopStep(1);
    setFadingChoice(null);
    setGuidedHintLevel(0);
    setTwinQ(generateTwinForSkill(id));
    setTwinSelected(null);
    setTwinStartedAt(Date.now());
    setIndependentCount(0);
    setPrereqDrill(null);
    setPrereqSelected(null);
  };

  const handleMorphTutor = async () => {
    setMorphLoading(true);
    setMorphError(null);
    try {
      const plan = await requestMorphRescuePlan(profile, selectedSkillId);
      onSaveRescuePlan(plan);
      voiceEngine.speak(plan.spokenIntro, { offlineOnlyMode: profile.offlineOnlyMode });
    } catch {
      setMorphError('تعذّر تحديث خطة الإنقاذ الآن، جرّب مرة تانية.');
    } finally {
      setMorphLoading(false);
    }
  };

  const handleTwinSubmit = (optId: 'a' | 'b' | 'c' | 'd', isIndependentPhase: boolean) => {
    if (twinSelected) return;
    setTwinSelected(optId);
    const opt = twinQ.options?.find((o) => o.id === optId);
    const correct = optId === twinQ.correctOptionId;
    const elapsed = Math.max(2, Math.round((Date.now() - twinStartedAt) / 1000));

    onAttempt({
      questionId: twinQ.id,
      skillId: selectedSkillId,
      correct,
      usedHint: !isIndependentPhase && guidedHintLevel > 0,
      timeSpentSec: elapsed,
      errorCategory: correct ? undefined : opt?.diagnosticErrorType || 'Conceptual',
      prereqId: correct ? undefined : (opt?.suspectedGapId as PrereqId | undefined),
    });

    if (correct) {
      voiceEngine.speak('عاش يا بطل! إجابة صحيحة 100% ومظبوطة.', {
        offlineOnlyMode: profile.offlineOnlyMode,
      });
      if (isIndependentPhase) {
        setIndependentCount((c) => c + 1);
      }
    } else if (opt?.wrongExplanationAr) {
      voiceEngine.speak(opt.wrongExplanationAr, {
        offlineOnlyMode: profile.offlineOnlyMode,
      });
    }
  };

  const loadNextTwin = () => {
    setTwinQ(generateTwinForSkill(selectedSkillId));
    setTwinSelected(null);
    setGuidedHintLevel(0);
    setTwinStartedAt(Date.now());
  };

  const launchPrereqRescue = (pid: PrereqId) => {
    setPrereqDrill(generatePrereqDrill(pid));
    setPrereqSelected(null);
  };

  const stepLabels = [
    { num: 1 as const, label: '1. Visual Lab · التجربة' },
    { num: 2 as const, label: '2. Worked Example · مثال' },
    { num: 3 as const, label: '3. Complete Step · أكمل' },
    { num: 4 as const, label: '4. Guided Solve · موجّه' },
    { num: 5 as const, label: '5. 3 Independent · مستقل' },
    { num: 6 as const, label: '6. Exam Trap · فخ الامتحان' },
  ];

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900">استوديو الإنقاذ والمختبرات التفاعلية</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            حلقة إتقان من 6 خطوات + 9 مختبرات بصرية + محرك توليد مسائل توأمية محسوب رياضياً 100%
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              activeTab === 'studio' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            استوديو الإنقاذ (6 خطوات)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('all_labs')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              activeTab === 'all_labs' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            كل المختبرات (9)
          </button>
        </div>
      </div>

      {activeTab === 'all_labs' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {LAB_CATALOG.map((lab) => (
              <button
                key={lab.id}
                type="button"
                onClick={() => setStandaloneLab(lab.id)}
                className={`p-3 rounded-xl border text-right cursor-pointer transition-colors ${
                  standaloneLab === lab.id
                    ? 'bg-slate-900 !text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
                }`}
              >
                <div className={`text-[11px] font-mono ${standaloneLab === lab.id ? 'text-sky-300' : 'text-slate-500'}`}>
                  {lab.unitLabel}
                </div>
                <div dir="ltr" className={`text-xs font-bold mt-0.5 text-left ${standaloneLab === lab.id ? '!text-white' : 'text-slate-900'}`}>
                  {lab.titleEn}
                </div>
                <div className={`text-[11px] mt-0.5 ${standaloneLab === lab.id ? 'text-slate-200' : 'text-slate-600'}`}>
                  {lab.titleAr}
                </div>
              </button>
            ))}
          </div>
          <RenderLabComponent labId={standaloneLab} />
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar: Skill Picker */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">اختر المهارة لتقويتها</h3>
              <span className="text-xs text-slate-500">16 مهارة</span>
            </div>
            <div className="space-y-1.5 max-h-[540px] overflow-y-auto pl-1">
              {SKILLS.map((s) => {
                const st = profile.skillProgress[s.id].status;
                const isSelected = s.id === selectedSkillId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectSkill(s.id)}
                    className={`w-full text-right p-2.5 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-sky-50 border-sky-400'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">{s.id}</span>
                      <span
                        className={`text-[11px] font-semibold ${
                          st === 'mastered'
                            ? 'text-emerald-700'
                            : st === 'fragile'
                              ? 'text-amber-700'
                              : st === 'rescue'
                                ? 'text-sky-700'
                                : 'text-slate-400'
                        }`}
                      >
                        {st === 'mastered'
                          ? 'متقنة ✓'
                          : st === 'fragile'
                            ? 'بنثبّتها'
                            : st === 'rescue'
                              ? 'مهمة إنقاذ 🚀'
                              : 'جديدة'}
                      </span>
                    </div>
                    <div dir="ltr" className="text-[11px] font-bold text-slate-800 mt-1 text-left leading-snug">{s.titleEn}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5 leading-snug">{s.titleAr}</div>
                    {s.isGuaranteedExamQ && (
                      <div className="text-[11px] text-emerald-700 font-medium mt-0.5">★ Guaranteed Written Q (3 Marks · سؤال مقالي مضمون)</div>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main 6-Step Adaptive Rescue Studio */}
          <div className="lg:col-span-8 space-y-5">
            {/* Skill Header + Morph My Tutor */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                    <span>{skill.id}</span>
                    <span>·</span>
                    <span dir="ltr">{skill.titleEn}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{skill.titleAr}</h3>
                  <p className="text-xs text-slate-600 mt-1">
                    تقدم الإتقان المستقل: <strong className="text-emerald-700 font-mono">{progress.unhintedCorrectStreak}/3</strong> حلول بدون تلميح
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleMorphTutor}
                  disabled={morphLoading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <Wand2 className="w-4 h-4 text-sky-400" />
                  {morphLoading ? 'جاري تخصيص خطة الإنقاذ...' : 'خصّص المدرس ليا (Morph My Tutor)'}
                </button>
              </div>

              {morphError && <p className="mt-2 text-xs text-rose-600">{morphError}</p>}

              {rescuePlan && (
                <div className="mt-4 p-4 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-sky-950 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-sky-600" />
                      {rescuePlan.missionTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => voiceEngine.speak(rescuePlan.spokenIntro, { offlineOnlyMode: profile.offlineOnlyMode })}
                      className="text-xs font-semibold text-sky-700 hover:text-sky-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      اسمع المقدمة
                    </button>
                  </div>
                  <div className="text-xs text-slate-700 leading-relaxed">
                    <MathText text={rescuePlan.diagnosisNote} />
                  </div>
                  <div className="grid sm:grid-cols-3 gap-2 pt-1">
                    {rescuePlan.steps.map((st, i) => (
                      <div key={i} className="bg-white p-2.5 rounded-lg border border-sky-100 text-xs">
                        <div className="font-bold text-sky-800">{st.phase}</div>
                        <div className="text-slate-700 mt-0.5">
                          <MathText text={st.action} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prerequisite Fallback Banner if 3 consecutive failures */}
              {progress.prereqFallbackTriggered && (
                <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="text-sm font-bold text-amber-950">مهمة تسخين سريعة (60 ثانية) لتقوية الأساس!</div>
                      <p className="text-xs text-amber-900 mt-1">
                        قبل ما نكمل، خلينا نسخن المهارة التأسيسية المرتبطة بالدرس ده عشان الحل يبقى أسهل بكتير:
                      </p>
                      <div className="flex flex-wrap gap-2 mt-2.5">
                        {skill.prereqIds.map((pid) => {
                          const pInfo = getPrereqById(pid);
                          return (
                            <button
                              key={pid}
                              type="button"
                              onClick={() => launchPrereqRescue(pid)}
                              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                            >
                              تدريب سريع: {pid} · {pInfo.titleAr}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Prereq Micro-Drill Drawer */}
              {prereqDrill && (
                <div className="mt-4 p-4 rounded-xl bg-white border-2 border-amber-300 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-800">{prereqDrill.sectionTitle}</span>
                    <button
                      type="button"
                      onClick={() => setPrereqDrill(null)}
                      className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      إغلاق
                    </button>
                  </div>
                  <MathText text={prereqDrill.promptEn} dir="ltr" className="font-semibold text-slate-900" />
                  <div dir="ltr" className="grid sm:grid-cols-2 gap-2">
                    {prereqDrill.options?.map((o) => {
                      const picked = prereqSelected === o.id;
                      const isCorrect = o.id === prereqDrill.correctOptionId;
                      return (
                        <button
                          key={o.id}
                          type="button"
                          disabled={Boolean(prereqSelected)}
                          onClick={() => {
                            setPrereqSelected(o.id);
                            onPrereqAttempt(prereqDrill.prereqIds[0], isCorrect);
                          }}
                          className={`p-2.5 rounded-xl border text-left flex items-center gap-2 cursor-pointer ${
                            prereqSelected
                              ? isCorrect
                                ? 'bg-emerald-50 border-emerald-500'
                                : picked
                                  ? 'bg-rose-50 border-rose-400'
                                  : 'bg-slate-50 border-slate-200 opacity-60'
                              : 'bg-white border-slate-200 hover:border-sky-400'
                          }`}
                        >
                          <span className="w-6 h-6 rounded bg-slate-100 font-mono text-xs font-bold inline-flex items-center justify-center">
                            {o.id}
                          </span>
                          <MathInline latex={o.latex} />
                        </button>
                      );
                    })}
                  </div>
                  {prereqSelected && (
                    <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg">
                      <MathText text={prereqDrill.egyptianQuestionBreakdown} />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 6-Step Progress Bar */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {stepLabels.map((s) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setLoopStep(s.num)}
                  className={`px-2 py-2 rounded-xl text-[11px] font-bold border text-center cursor-pointer transition-colors ${
                    loopStep === s.num
                      ? 'bg-slate-900 !text-white border-slate-900'
                      : loopStep > s.num
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Step 1: Visual Hook + Lab */}
            {loopStep === 1 && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-sky-800 mb-1">الخطوة 1 · افهم الفكرة بعينك قبل القوانين</div>
                    <MathText text={skill.hookAr} className="text-sm text-slate-800 font-medium leading-relaxed" />
                    <div className="mt-2">
                      <MathInline latex={skill.keyFormulaLatex} className="text-sm font-bold text-sky-900" />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => voiceEngine.speak(skill.hookAr, { offlineOnlyMode: profile.offlineOnlyMode })}
                    className="p-2 rounded-lg bg-white border border-sky-200 text-sky-700 hover:bg-sky-100 cursor-pointer shrink-0"
                    title="اسمع الشرح"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <RenderLabComponent labId={skill.labId} />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setLoopStep(2)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    فهمت التجربة! انتقل للمثال المحلول
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Worked Example from Official Models */}
            {loopStep === 2 && sampleExamQ && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-700">
                    الخطوة 2 · مثال رسمي محلول ({sampleExamQ.id})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      voiceEngine.speak(sampleExamQ.egyptianQuestionBreakdown, {
                        offlineOnlyMode: profile.offlineOnlyMode,
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-900 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    اسمع الشرح بالمصري
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <GlossaryHighlightedStem text={sampleExamQ.promptEn} offlineOnlyMode={profile.offlineOnlyMode} className="font-semibold text-slate-900" />
                </div>

                <div className="text-sm text-slate-700 leading-relaxed">
                  <MathText text={sampleExamQ.egyptianQuestionBreakdown} />
                </div>

                <div className="space-y-3">
                  {sampleExamQ.solutionSteps.map((st, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-white border border-slate-200">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-slate-800">
                          {idx + 1}. <MathText text={st.labelAr} inline />
                        </span>
                        <button
                          type="button"
                          onClick={() => voiceEngine.speak(st.egyptianAudio, { offlineOnlyMode: profile.offlineOnlyMode })}
                          className="text-xs text-sky-700 hover:text-sky-900 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          صوت
                        </button>
                      </div>
                      <MathBlock latex={st.mathLatex} />
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setLoopStep(3)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    جاهز أكمل خطوة بنفسي
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Fading (Complete the missing final step) */}
            {loopStep === 3 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="text-xs font-bold text-sky-700">الخطوة 3 · التدريب المتدرج (أكمل الخطوة الأخيرة)</div>
                <p className="text-sm text-slate-700">
                  شوف التلميح الأول والتاني جاهزين — اختار الناتج الصحيح لإكمال الحل:
                </p>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <GlossaryHighlightedStem text={twinQ.promptEn} offlineOnlyMode={profile.offlineOnlyMode} className="font-semibold text-slate-900" />
                  <div className="text-xs text-sky-800 pt-2 border-t border-slate-200 space-y-1">
                    <p>• خطوة جاهزة 1: <MathText text={twinQ.hints[0]} inline /></p>
                    <p>• خطوة جاهزة 2: <MathText text={twinQ.hints[1]} inline /></p>
                  </div>
                </div>
                <div dir="ltr" className="grid sm:grid-cols-2 gap-2.5">
                  {twinQ.options?.map((o) => {
                    const isCorrect = o.id === twinQ.correctOptionId;
                    const picked = fadingChoice === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setFadingChoice(o.id)}
                        className={`p-3 rounded-xl border text-left flex items-center gap-3 cursor-pointer ${
                          fadingChoice
                            ? isCorrect
                              ? 'bg-emerald-50 border-emerald-500'
                              : picked
                                ? 'bg-rose-50 border-rose-400'
                                : 'bg-white border-slate-200 opacity-60'
                            : 'bg-white border-slate-200 hover:border-sky-400'
                        }`}
                      >
                        <span className="w-7 h-7 rounded-lg bg-slate-100 font-mono text-xs font-bold inline-flex items-center justify-center">
                          {o.id}
                        </span>
                        <MathInline latex={o.latex} />
                      </button>
                    );
                  })}
                </div>
                {fadingChoice && (
                  <div className="flex items-center justify-between pt-2">
                    <span className={`text-xs font-bold ${fadingChoice === twinQ.correctOptionId ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {fadingChoice === twinQ.correctOptionId
                        ? 'ممتاز! كده مسكت تسلسل الخطوات ✓'
                        : 'قريب! راجع القانون وجرب الخطوة الجاية.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        loadNextTwin();
                        setLoopStep(4);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                    >
                      انتقل للحل الموجّه
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Step 4 & Step 5: Guided Solve (with 5-tier hints) & 3 Independent Twins */}
            {(loopStep === 4 || loopStep === 5) && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-sky-700">
                    {loopStep === 4
                      ? 'الخطوة 4 · حل موجّه (مع سُلّم 5 تلميحات تدريجية)'
                      : `الخطوة 5 · تحدي الإتقان المستقل (${independentCount}/3 بدون تلميح)`}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700">✓ تم التحقق بمحرك الرياضيات الحتمي</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <GlossaryHighlightedStem text={twinQ.promptEn} offlineOnlyMode={profile.offlineOnlyMode} className="font-semibold text-slate-900" />
                </div>

                {loopStep === 4 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setGuidedHintLevel((h) => Math.min(5, h + 1))}
                        disabled={guidedHintLevel >= 5}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-900 cursor-pointer disabled:opacity-40"
                      >
                        <HelpCircle className="w-4 h-4" />
                        اطلب تلميح ({guidedHintLevel}/5)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          voiceEngine.speak(twinQ.egyptianQuestionBreakdown, {
                            offlineOnlyMode: profile.offlineOnlyMode,
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        اشرحلي السؤال بالمصري
                      </button>
                    </div>
                    {guidedHintLevel > 0 && (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5 text-xs text-amber-950">
                        {twinQ.hints.slice(0, guidedHintLevel).map((h, i) => (
                          <div key={i} className="flex gap-2">
                            <span className="font-bold">تلميح {i + 1}:</span>
                            <MathText text={h} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div dir="ltr" className="grid sm:grid-cols-2 gap-2.5">
                  {twinQ.options?.map((o) => {
                    const isCorrect = o.id === twinQ.correctOptionId;
                    const picked = twinSelected === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        disabled={Boolean(twinSelected)}
                        onClick={() => handleTwinSubmit(o.id, loopStep === 5)}
                        className={`p-3 rounded-xl border text-left flex items-center gap-3 cursor-pointer ${
                          twinSelected
                            ? isCorrect
                              ? 'bg-emerald-50 border-emerald-500'
                              : picked
                                ? 'bg-rose-50 border-rose-400'
                                : 'bg-white border-slate-200 opacity-55'
                            : 'bg-white border-slate-200 hover:border-sky-400'
                        }`}
                      >
                        <span className="w-7 h-7 rounded-lg bg-slate-100 font-mono text-xs font-bold inline-flex items-center justify-center">
                          {o.id}
                        </span>
                        <MathInline latex={o.latex} />
                      </button>
                    );
                  })}
                </div>

                {twinSelected && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="text-sm font-bold text-slate-900">
                      {twinSelected === twinQ.correctOptionId ? 'إجابة ممتازة يا بطل ✓' : 'خلينا نشوف الفكرة الصح:'}
                    </div>
                    <MathBlock latex={twinQ.solutionSteps[0].mathLatex} />
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <button
                        type="button"
                        onClick={loadNextTwin}
                        className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                      >
                        مسألة توأمية جديدة بأرقام طازة
                      </button>
                      {loopStep === 4 ? (
                        <button
                          type="button"
                          onClick={() => {
                            loadNextTwin();
                            setLoopStep(5);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                        >
                          جاهز لتحدي الـ 3 مسائل المستقلة
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                      ) : independentCount >= 3 ? (
                        <button
                          type="button"
                          onClick={() => setLoopStep(6)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                        >
                          أكملت الـ 3 مسائل! انتقل لفخ الامتحان
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 6: Exam Trap & Mastery Summary */}
            {loopStep === 6 && (
              <div className="bg-white rounded-2xl border border-emerald-200 p-6 space-y-4">
                <div className="flex items-center gap-2 text-emerald-700 font-bold">
                  <FlaskConical className="w-5 h-5" />
                  الخطوة 6 · تنبيه فخ الامتحان وتثبيت الإتقان
                </div>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-xs font-bold text-amber-900 mb-1">أشهر فخ في امتحانات الوزارة للدرس ده:</div>
                  <MathText text={skill.examTrapAr} className="text-sm text-amber-950 font-medium leading-relaxed" />
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-600 mb-2">القانون الذهبي للمراجعة السريعة:</div>
                  <MathBlock latex={skill.keyFormulaLatex} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      voiceEngine.speak(
                        `مبروك يا بطل! خليك دايماً فاكر فخ الامتحان: ${skill.examTrapAr}`,
                        { offlineOnlyMode: profile.offlineOnlyMode }
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-50 text-sky-800 border border-sky-200 text-xs font-bold cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    اسمع خلاصة الامتحان
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      loadNextTwin();
                      setLoopStep(1);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                  >
                    إعادة التدريب على مهارة أخرى
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
