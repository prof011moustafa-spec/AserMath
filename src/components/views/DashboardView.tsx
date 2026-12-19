import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  FlaskConical,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Volume2,
  Zap,
} from 'lucide-react';
import { AppView, ErrorCategory, MasteryStatus, Question, SkillId, StudentProfile } from '../../types/math';
import {
  FOUR_WEEK_STUDY_PLAN,
  GUARANTEED_WRITTEN_SKILLS,
  SKILLS,
  UNITS,
  getSkillById,
} from '../../data/knowledgeGraph';
import {
  computeExpectedScoreOutOf30,
  getDueSpacedRepSkills,
  getPriorityRescueSkills,
} from '../../engine/studentStore';
import { generateTwinForSkill } from '../../engine/variantGenerator';
import { voiceEngine } from '../../services/voiceEngine';
import { MathInline, MathText } from '../MathText';
import { GlossaryHighlightedStem } from '../GlossaryHighlightedStem';

interface DashboardViewProps {
  profile: StudentProfile;
  onNavigate: (view: AppView) => void;
  onLaunchRescueLab: (skillId: SkillId) => void;
  onLaunchModelExam: (modelNumber: number) => void;
  onRecordAttempt: (input: {
    questionId: string;
    skillId: SkillId;
    correct: boolean;
    usedHint: boolean;
    timeSpentSec: number;
    errorCategory?: ErrorCategory;
  }) => void;
}

const BADGE_META: Record<string, { titleAr: string; descAr: string }> = {
  first_mastery: { titleAr: 'أول مهارة متقنة', descAr: 'قفّلت أول مهارة بـ 3 حلول مستقلة' },
  five_skills_mastered: { titleAr: 'نجم الـ 5 مهارات', descAr: 'أتقنت 5 مهارات أساسية في المنهج' },
  guaranteed_15_shield: { titleAr: 'درع الـ 15 درجة المضمونة', descAr: 'أتقنت الأسئلة المقالية الـ 5 المضمونة' },
  first_mock_exam: { titleAr: 'خاض البروفة الكاملة', descAr: 'أكملت أول نموذج استرشادي كامل' },
  excellence_28_plus: { titleAr: 'طريق الامتياز (+28/30)', descAr: 'حققت 28 درجة فأكثر في محاكاة الامتحان' },
  perfect_30_30: { titleAr: 'الدرجة النهائية 30/30', descAr: 'أداء مثالي كامل بدون أي خطأ' },
};

function statusLabelStudent(status: MasteryStatus): { text: string; tone: string } {
  switch (status) {
    case 'mastered':
      return { text: 'متقنة تماماً ✓', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    case 'fragile':
      return { text: 'قيد التثبيت ↗', tone: 'text-amber-800 bg-amber-50 border-amber-200' };
    case 'rescue':
      return { text: 'بنقوّيها سوا 💪', tone: 'text-sky-800 bg-sky-50 border-sky-200' };
    default:
      return { text: 'جاهزة للاستكشاف', tone: 'text-slate-600 bg-slate-50 border-slate-200' };
  }
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  onNavigate,
  onLaunchRescueLab,
  onLaunchModelExam,
  onRecordAttempt,
}) => {
  const expectedScore = useMemo(() => computeExpectedScoreOutOf30(profile), [profile]);
  const prioritySkills = useMemo(() => getPriorityRescueSkills(profile), [profile]);
  const dueRepSkills = useMemo(() => getDueSpacedRepSkills(profile), [profile]);

  const masteredCount = useMemo(
    () => SKILLS.filter((s) => profile.skillProgress[s.id].status === 'mastered').length,
    [profile]
  );

  const guaranteedMasteredCount = useMemo(
    () => GUARANTEED_WRITTEN_SKILLS.filter((g) => profile.skillProgress[g.skillId].status === 'mastered').length,
    [profile]
  );

  const totalAttempts = useMemo(
    () => Object.values(profile.skillProgress).reduce((acc, s) => acc + s.totalAttempts, 0),
    [profile]
  );
  const isUntestedBaseline = !profile.diagnosticCompleted && totalAttempts === 0;

  // Quick Flash-Check inline modal/panel state
  const [flashSkillId, setFlashSkillId] = useState<SkillId | null>(null);
  const [flashQuestion, setFlashQuestion] = useState<Question | null>(null);
  const [flashSelected, setFlashSelected] = useState<'a' | 'b' | 'c' | 'd' | null>(null);
  const [flashStartedAt, setFlashStartedAt] = useState<number>(Date.now());

  // 15-Min Focus Sprint queue preview
  const sprintSkill = prioritySkills[0] || 'U4.S2';

  const startFlashCheck = (skillId: SkillId) => {
    const twin = generateTwinForSkill(skillId);
    setFlashSkillId(skillId);
    setFlashQuestion(twin);
    setFlashSelected(null);
    setFlashStartedAt(Date.now());
  };

  const handleFlashPick = (optId: 'a' | 'b' | 'c' | 'd') => {
    if (!flashQuestion || !flashSkillId || flashSelected) return;
    setFlashSelected(optId);
    const chosen = flashQuestion.options?.find((o) => o.id === optId);
    const correct = optId === flashQuestion.correctOptionId;
    const elapsed = Math.max(3, Math.round((Date.now() - flashStartedAt) / 1000));
    onRecordAttempt({
      questionId: flashQuestion.id,
      skillId: flashSkillId,
      correct,
      usedHint: false,
      timeSpentSec: elapsed,
      errorCategory: correct ? undefined : chosen?.diagnosticErrorType || 'Procedural',
    });
    if (correct) {
      voiceEngine.speak('عاش يا بطل! ذاكرتك شغالة تمام والمهارة لسه ثابتة في دماغك!', {
        offlineOnlyMode: profile.offlineOnlyMode,
      });
    } else {
      voiceEngine.speak(
        chosen?.wrongExplanationAr || 'قريبة جداً! افتح المختبر التفاعلي دقيقة واحدة نثبّت الفكرة دي تاني.',
        { offlineOnlyMode: profile.offlineOnlyMode }
      );
    }
  };

  const scorePct = Math.min(100, Math.round((expectedScore / 30) * 100));

  return (
    <div className="space-y-8">
      {/* Top Diagnostic Banner (if not yet completed) */}
      {!profile.diagnosticCompleted && (
        <section className="rounded-xl border border-sky-200 bg-white p-6 shadow-xs">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
                <Sparkles className="h-4 w-4" />
                <span>الخطوة الأولى الذكية نحو 30/30</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">
                أهلاً بك يا بطل في «طريقك للامتياز» — رياضيات تالتة إعدادي لغات
              </h1>
              <p className="text-sm leading-7 text-slate-600">
                قبل ما تضيع وقت في مذاكرة عشوائية، اعمل <strong className="text-slate-900">فحص الأشعة التشخيصي السريع (X-Ray Diagnostic)</strong> في 5 دقائق. هنكتشف بدقة إيه المهارات اللي جاهز فيها، وإيه الجذور التأسيسية اللي لو صلحناها هترفع درجتك فوراً في الـ 8 نماذج الرسمية.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('diagnostic')}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 cursor-pointer"
              >
                <Target className="h-4 w-4" />
                <span>ابدأ الفحص التشخيصي الآن</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  voiceEngine.speak(
                    'أهلاً يا بطل! طريقك للثلاثين من ثلاثين في الماث بيبدأ بخطوة ذكية: اعمل الفحص التشخيصي السريع أو ابدأ بمهمة الإنقاذ لمدة ربع ساعة بس النهارده!',
                    { offlineOnlyMode: profile.offlineOnlyMode }
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
              >
                <Volume2 className="h-4 w-4 text-sky-600" />
                <span>اسمع الترحيب بالمصري</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Hero Row: Excellence Meter (30/30) + 15-Min Focus Sprint */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Excellence Meter */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">مقياس الامتياز المتوقع في الامتحان النهائي</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono-num text-5xl font-extrabold tracking-tight text-slate-900">
                  {expectedScore}
                </span>
                <span className="font-mono-num text-xl font-semibold text-slate-400">/ 30</span>
                <span className={`mr-2 text-sm font-semibold ${isUntestedBaseline ? 'text-slate-500' : 'text-emerald-700'}`}>
                  ({scorePct}% جاهزية)
                </span>
              </div>
              {isUntestedBaseline && (
                <button
                  type="button"
                  onClick={() => onNavigate('diagnostic')}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-800 hover:underline cursor-pointer"
                >
                  <span>ابدأ الفحص التشخيصي لتحديد درجتك المتوقعة</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-4 text-center">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2">
                <div className="font-mono-num text-lg font-bold text-slate-900">{masteredCount}/16</div>
                <div className="text-[11px] font-medium text-slate-500">مهارة متقنة</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2">
                <div className="font-mono-num text-lg font-bold text-emerald-700">{guaranteedMasteredCount * 3}/15</div>
                <div className="text-[11px] font-medium text-slate-500">درجات المقالي</div>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-5">
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                style={{ width: `${scorePct}%` }}
              />
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>توزيع الامتحان الرسمي: 9 اختياري (9 درجات) · 3 قصير (6 درجات) · 5 مقالي (15 درجة)</span>
              <span className="font-semibold text-slate-800">الهدف: 30 / 30</span>
            </div>
          </div>

          {/* Unit mini progress strip */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(['U1', 'U2', 'U3', 'U4'] as const).map((uid) => {
              const unit = UNITS[uid];
              const unitSkills = SKILLS.filter((s) => s.unitId === uid);
              const done = unitSkills.filter((s) => profile.skillProgress[s.id].status === 'mastered').length;
              return (
                <div key={uid} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs font-bold text-slate-700">{uid}</span>
                    <span className="font-mono-num text-xs font-semibold text-slate-500">
                      {done}/{unitSkills.length}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold leading-5 text-slate-800" title={unit.titleAr}>
                    {unit.titleAr}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 15-Minute Daily Focus Sprint */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-900 p-6 text-white">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                <Clock className="h-4 w-4" />
                <span>جلسة التركيز اليومية · 15 دقيقة</span>
              </span>
              <span className="text-xs text-slate-400">
                سلسلة <span dir="ltr" className="inline-block font-mono-num">{profile.streakDays}</span> يوم 🔥
              </span>
            </div>
            <h2 className="text-xl font-bold leading-snug">
              مهمة النهارده: {getSkillById(sprintSkill).titleAr}
            </h2>
            <MathText
              text={getSkillById(sprintSkill).hookAr}
              className="text-sm leading-6 text-slate-200"
            />
            <div className="rounded-lg border border-slate-700/80 bg-slate-800/80 p-3 text-xs text-slate-200">
              <div className="font-semibold text-amber-300">خطة الـ 15 دقيقة:</div>
              <div className="mt-1 space-y-1">
                <div>1. تجربة بصرية في المختبر (3 دقائق)</div>
                <div>2. حل 3 مسائل توأمية بأرقام جديدة (7 دقائق)</div>
                <div>3. تطبيق مباشر على سؤال من النماذج الرسمية (5 دقائق)</div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onLaunchRescueLab(sprintSkill)}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-sky-400 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>ابدأ سبرنت الـ 15 دقيقة</span>
            </button>
            <button
              type="button"
              onClick={() => onLaunchModelExam(1)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-100 transition hover:bg-slate-700 cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>امتحان تجريبي</span>
            </button>
          </div>
        </div>
      </section>

      {/* Guaranteed 5 Written Questions (15 / 30 Marks) */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              <span>نصف درجة الامتحان مضمونة في جيبك!</span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              الأسئلة المقالية الـ 5 المضمونة في كل نموذج (15 درجة من 30)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('bank')}
            className="text-xs font-bold text-sky-700 hover:text-sky-800 cursor-pointer"
          >
            استعرض كل الأسئلة المقالية في النماذج ←
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-5">
          {GUARANTEED_WRITTEN_SKILLS.map((item) => {
            const prog = profile.skillProgress[item.skillId];
            const badge = statusLabelStudent(prog.status);
            return (
              <div
                key={item.skillId}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/50 p-4 transition hover:border-slate-300 hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-xs font-bold text-slate-500">{item.skillId}</span>
                    <span className="text-xs font-bold text-emerald-700">
                      <span dir="ltr" className="inline-block font-mono-num">{item.marks} Marks</span> ({item.marks} درجات)
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold leading-snug text-slate-900">{item.titleAr}</h3>
                  <MathText text={item.tipAr} className="mt-1.5 text-xs leading-5 text-slate-600" />
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={`rounded border px-2 py-0.5 font-semibold ${badge.tone}`}>
                      {badge.text}
                    </span>
                    <span className="text-slate-500">
                      <span dir="ltr" className="inline-block font-mono-num">{item.modelsCount}/8</span> نماذج
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchRescueLab(item.skillId)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-900 hover:text-white cursor-pointer"
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span>تدرّب في المختبر</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Rescue Missions + Spaced Repetition Flash-Checks */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Active Rescue Missions (Positive Framing) */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">مهارات بنقوّيها سوا 💪 (مهام الإنقاذ السريعة)</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                اختر أي مهارة لتدخل في خطة إنقاذ مرئية بـ 6 خطوات + معلم ذكي بيتكيّف مع طريقتك
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tree')}
              className="text-xs font-bold text-sky-700 hover:underline cursor-pointer shrink-0"
            >
              خريطة المنهج الكاملة
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {prioritySkills.map((sid) => {
              const sk = getSkillById(sid);
              const prog = profile.skillProgress[sid];
              const badge = statusLabelStudent(prog.status);
              return (
                <div
                  key={sid}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num text-xs font-bold text-slate-500">{sk.id}</span>
                      <span className="text-sm font-bold text-slate-900">{sk.titleAr}</span>
                      <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${badge.tone}`}>
                        {badge.text}
                      </span>
                    </div>
                    <MathText text={sk.examTrapAr} className="mt-1 text-xs text-slate-500" />
                  </div>

                  <button
                    type="button"
                    onClick={() => onLaunchRescueLab(sid)}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-800 cursor-pointer"
                  >
                    <Zap className="h-3.5 w-3.5 text-amber-400" />
                    <span>مهمة إنقاذ 🚀</span>
                  </button>
                </div>
              );
            })}
            {prioritySkills.length === 0 && (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
                <p className="mt-2 text-sm font-bold text-slate-900">
                  عاش يا بطل! أتقنت كل مهارات المنهج الـ 16 — جاهز تقفّل الـ 8 نماذج 30/30!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Spaced Repetition Flash-Checks & Badges */}
        <div className="lg:col-span-5 space-y-6">
          {/* Spaced Repetition */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-sky-600" />
                <h2 className="text-base font-bold text-slate-900">فحص تثبيت الذاكرة (Flash-Checks)</h2>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                <span dir="ltr" className="inline-block font-mono-num">1 · 3 · 7</span> أيام
              </span>
            </div>

            {flashQuestion && flashSkillId ? (
              <div className="mt-4 space-y-3 rounded-lg border border-sky-200 bg-sky-50/40 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-sky-800">
                    سؤال سريع · {getSkillById(flashSkillId).titleAr}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setFlashSkillId(null);
                      setFlashQuestion(null);
                    }}
                    className="text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    إغلاق
                  </button>
                </div>
                <div className="exam-prompt-ltr rounded-md bg-white p-3 text-sm font-medium text-slate-900 border border-slate-200">
                  <GlossaryHighlightedStem
                    text={flashQuestion.promptEn}
                    offlineOnlyMode={profile.offlineOnlyMode}
                    className="text-sm font-medium leading-7 text-slate-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2" dir="ltr">
                  {flashQuestion.options?.map((opt) => {
                    const isPicked = flashSelected === opt.id;
                    const isRight = opt.id === flashQuestion.correctOptionId;
                    let cls = 'border-slate-200 bg-white hover:border-sky-400';
                    if (flashSelected) {
                      if (isRight) cls = 'border-emerald-500 bg-emerald-50';
                      else if (isPicked) cls = 'border-rose-400 bg-rose-50';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleFlashPick(opt.id)}
                        className={`flex items-center gap-2 rounded-lg border p-2.5 text-left text-sm transition cursor-pointer ${cls}`}
                      >
                        <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-100 text-xs font-bold text-slate-700">
                          {opt.id}
                        </span>
                        <MathInline latex={opt.latex} />
                      </button>
                    );
                  })}
                </div>
                {flashSelected && (
                  <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                    <span
                      className={
                        flashSelected === flashQuestion.correctOptionId
                          ? 'font-bold text-emerald-700'
                          : 'font-bold text-amber-800'
                      }
                    >
                      {flashSelected === flashQuestion.correctOptionId
                        ? 'ممتاز! تم تحديث موعد المراجعة القادمة ✓'
                        : 'قريبة! يفضل مراجعة المختبر دقيقة واحدة.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => startFlashCheck(flashSkillId)}
                      className="font-bold text-sky-700 hover:underline cursor-pointer"
                    >
                      سؤال آخر ↻
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                {dueRepSkills.length > 0 ? (
                  dueRepSkills.slice(0, 3).map((sid) => (
                    <div
                      key={sid}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold leading-snug text-slate-900">
                          {getSkillById(sid).titleAr}
                        </div>
                        <div className="text-[11px] text-slate-500">جاهزة لتثبيت الذاكرة بسؤال واحد سريع</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => startFlashCheck(sid)}
                        className="shrink-0 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
                      >
                        اختبر الآن
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-6 text-slate-600">
                    لا توجد مراجعات متأخرة الآن! يمكنك تجربة فحص سريع فوري لأي مهارة مضمونة لتنشيط الذاكرة:
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(['U1.S1', 'U2.S4', 'U3.S4', 'U4.S1'] as SkillId[]).map((sid) => (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => startFlashCheck(sid)}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-sky-400 hover:text-sky-700 cursor-pointer"
                        >
                          سؤال سريع {sid}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Gamification: XP, Streak, Badges */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-600" />
                <h2 className="text-base font-bold text-slate-900">إنجازاتك وشارات الامتياز</h2>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold">
                <span className="font-mono-num text-amber-700">{profile.xp} XP</span>
                <span className="inline-flex items-center gap-1 text-orange-600">
                  <Flame className="h-3.5 w-3.5" />
                  <span dir="ltr" className="inline-block font-mono-num">{profile.streakDays}</span> يوم
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {Object.entries(BADGE_META).map(([key, meta]) => {
                const earned = profile.completedBadges.includes(key);
                return (
                  <div
                    key={key}
                    className={`rounded-lg border p-2.5 text-xs ${
                      earned
                        ? 'border-amber-200 bg-amber-50/70 text-slate-900'
                        : 'border-slate-200 bg-slate-50/60 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{meta.titleAr}</span>
                      {earned && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />}
                    </div>
                    <p className="mt-1 text-[11px] leading-4">{meta.descAr}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4-Week Study Plan */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-700" />
            <h2 className="text-lg font-bold text-slate-900">خطة الـ 4 أسابيع المنظمة للوصول إلى 30/30</h2>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <TrendingUp className="h-3.5 w-3.5" />
            تغطي النماذج الاسترشادية الثمانية كاملة (136 سؤال)
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {FOUR_WEEK_STUDY_PLAN.map((wk) => {
            const masteredInWeek = wk.focusSkills.filter(
              (sid) => profile.skillProgress[sid].status === 'mastered'
            ).length;
            const pct = Math.round((masteredInWeek / wk.focusSkills.length) * 100);
            return (
              <div
                key={wk.week}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/50 p-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-num font-bold text-sky-700">WEEK {wk.week}</span>
                    <span className="font-mono-num font-semibold text-slate-500">{pct}%</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold leading-snug text-slate-900">{wk.titleAr}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600">{wk.goalAr}</p>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full bg-sky-600" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    {wk.targetModels.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onLaunchModelExam(m)}
                        className="flex-1 rounded border border-slate-200 bg-white py-1.5 text-xs font-bold text-slate-700 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white cursor-pointer"
                      >
                        نموذج {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
