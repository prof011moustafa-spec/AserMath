import {
  ErrorCategory,
  ExamAttempt,
  MasteryStatus,
  PrereqId,
  PrereqProgress,
  RescuePlan,
  SkillId,
  SkillProgress,
  StudentProfile,
} from '../types/math';
import {
  ERROR_CATEGORY_LABELS,
  GUARANTEED_WRITTEN_SKILLS,
  PREREQUISITES,
  SKILLS,
  getPrereqById,
  getSkillById,
} from '../data/knowledgeGraph';

const STORAGE_KEY = 'prep3_math_adaptive_tutor_profile_v1';

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function createDefaultProfile(name = 'بطل الشهادة الإعدادية'): StudentProfile {
  const skillProgress = {} as Record<SkillId, SkillProgress>;
  for (const s of SKILLS) {
    skillProgress[s.id] = {
      skillId: s.id,
      status: 'untested',
      unhintedCorrectStreak: 0,
      consecutiveFailures: 0,
      totalAttempts: 0,
      totalCorrect: 0,
      avgTimeSec: 0,
      reviewIntervalDays: 0,
      prereqFallbackTriggered: false,
    };
  }

  const prereqProgress = {} as Record<PrereqId, PrereqProgress>;
  for (const p of PREREQUISITES) {
    prereqProgress[p.id] = {
      prereqId: p.id,
      status: 'untested',
      attempts: 0,
      correct: 0,
    };
  }

  return {
    name,
    xp: 0,
    streakDays: 1,
    lastActiveDate: todayStr(),
    totalPracticeMinutes: 0,
    diagnosticCompleted: false,
    offlineOnlyMode: false,
    skillProgress,
    prereqProgress,
    errorLog: [],
    examAttempts: [],
    activeRescuePlans: {},
    completedBadges: [],
  };
}

export function loadProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    const base = createDefaultProfile(parsed.name || 'بطل الشهادة الإعدادية');
    const merged: StudentProfile = {
      ...base,
      ...parsed,
      skillProgress: { ...base.skillProgress, ...(parsed.skillProgress || {}) },
      prereqProgress: { ...base.prereqProgress, ...(parsed.prereqProgress || {}) },
      errorLog: Array.isArray(parsed.errorLog) ? parsed.errorLog : [],
      examAttempts: Array.isArray(parsed.examAttempts) ? parsed.examAttempts : [],
      activeRescuePlans: parsed.activeRescuePlans || {},
      completedBadges: Array.isArray(parsed.completedBadges) ? parsed.completedBadges : [],
    };
    // Update streak if new day
    const today = todayStr();
    if (merged.lastActiveDate !== today) {
      const prev = new Date(merged.lastActiveDate);
      const curr = new Date(today);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 3600 * 24));
      if (diffDays === 1) {
        merged.streakDays = (merged.streakDays || 0) + 1;
      } else if (diffDays > 1) {
        merged.streakDays = 1;
      }
      merged.lastActiveDate = today;
    }
    return merged;
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore quota issues
  }
}

export function exportProfileJson(profile: StudentProfile): string {
  return JSON.stringify(profile, null, 2);
}

export function importProfileJson(jsonStr: string): StudentProfile | null {
  try {
    const parsed = JSON.parse(jsonStr) as Partial<StudentProfile>;
    if (!parsed || typeof parsed !== 'object' || !parsed.skillProgress) return null;
    const base = createDefaultProfile(parsed.name || 'بطل الشهادة الإعدادية');
    const merged: StudentProfile = {
      ...base,
      ...parsed,
      skillProgress: { ...base.skillProgress, ...parsed.skillProgress },
      prereqProgress: { ...base.prereqProgress, ...(parsed.prereqProgress || {}) },
      errorLog: Array.isArray(parsed.errorLog) ? parsed.errorLog : [],
      examAttempts: Array.isArray(parsed.examAttempts) ? parsed.examAttempts : [],
    };
    saveProfile(merged);
    return merged;
  } catch {
    return null;
  }
}

export interface AttemptInput {
  questionId: string;
  skillId: SkillId;
  correct: boolean;
  usedHint: boolean;
  timeSpentSec: number;
  errorCategory?: ErrorCategory;
  prereqId?: PrereqId;
  noteAr?: string;
}

export function recordSkillAttempt(profile: StudentProfile, input: AttemptInput): StudentProfile {
  const prev = profile.skillProgress[input.skillId];
  const totalAttempts = prev.totalAttempts + 1;
  const totalCorrect = prev.totalCorrect + (input.correct ? 1 : 0);
  const avgTimeSec = Math.round((prev.avgTimeSec * prev.totalAttempts + input.timeSpentSec) / totalAttempts);

  let unhintedCorrectStreak = prev.unhintedCorrectStreak;
  let consecutiveFailures = prev.consecutiveFailures;
  let status: MasteryStatus = prev.status;
  let prereqFallbackTriggered = prev.prereqFallbackTriggered;
  let reviewIntervalDays = prev.reviewIntervalDays;
  let nextReviewAt = prev.nextReviewAt;

  if (input.correct) {
    consecutiveFailures = 0;
    if (!input.usedHint) {
      unhintedCorrectStreak += 1;
    }
    // Strict Mastery = 3 independent unhinted solves; hesitation (>95s) keeps as fragile until faster
    if (unhintedCorrectStreak >= 3 && avgTimeSec <= 95) {
      status = 'mastered';
      prereqFallbackTriggered = false;
      if (reviewIntervalDays === 0) reviewIntervalDays = 1;
      else if (reviewIntervalDays === 1) reviewIntervalDays = 3;
      else reviewIntervalDays = 7;
      nextReviewAt = addDaysIso(reviewIntervalDays);
    } else {
      status = 'fragile';
      reviewIntervalDays = 1;
      nextReviewAt = addDaysIso(1);
    }
  } else {
    unhintedCorrectStreak = 0;
    consecutiveFailures += 1;
    status = 'rescue';
    reviewIntervalDays = 1;
    nextReviewAt = addDaysIso(1);
    if (consecutiveFailures >= 3) {
      prereqFallbackTriggered = true;
    }
  }

  const updatedSkill: SkillProgress = {
    ...prev,
    status,
    unhintedCorrectStreak,
    consecutiveFailures,
    totalAttempts,
    totalCorrect,
    avgTimeSec,
    lastPracticedAt: new Date().toISOString(),
    nextReviewAt,
    reviewIntervalDays,
    prereqFallbackTriggered,
  };

  const errorLog = [...profile.errorLog];
  if (!input.correct && input.errorCategory) {
    errorLog.unshift({
      id: `ERR-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      questionId: input.questionId,
      skillId: input.skillId,
      prereqId: input.prereqId,
      errorCategory: input.errorCategory,
      timeSpentSec: input.timeSpentSec,
      noteAr: input.noteAr,
    });
  }

  // Update badges
  const badges = new Set(profile.completedBadges);
  const newSkillMap = { ...profile.skillProgress, [input.skillId]: updatedSkill };
  const masteredCount = Object.values(newSkillMap).filter((s) => s.status === 'mastered').length;
  if (masteredCount >= 1) badges.add('first_mastery');
  if (masteredCount >= 5) badges.add('five_skills_mastered');
  if (GUARANTEED_WRITTEN_SKILLS.every((g) => newSkillMap[g.skillId].status === 'mastered')) {
    badges.add('guaranteed_15_shield');
  }

  const xpGain = input.correct ? (input.usedHint ? 15 : 30) : 5;
  const minutesGain = Math.max(0.25, input.timeSpentSec / 60);

  const next: StudentProfile = {
    ...profile,
    xp: profile.xp + xpGain,
    totalPracticeMinutes: Math.round((profile.totalPracticeMinutes + minutesGain) * 10) / 10,
    skillProgress: newSkillMap,
    errorLog: errorLog.slice(0, 250),
    completedBadges: Array.from(badges),
  };
  saveProfile(next);
  return next;
}

export function recordPrereqAttempt(
  profile: StudentProfile,
  prereqId: PrereqId,
  correct: boolean
): StudentProfile {
  const prev = profile.prereqProgress[prereqId];
  const attempts = prev.attempts + 1;
  const correctTotal = prev.correct + (correct ? 1 : 0);
  const ratio = correctTotal / attempts;
  const status: MasteryStatus = correct && ratio >= 0.75 ? 'mastered' : correct ? 'fragile' : 'rescue';

  const next: StudentProfile = {
    ...profile,
    xp: profile.xp + (correct ? 20 : 5),
    prereqProgress: {
      ...profile.prereqProgress,
      [prereqId]: {
        prereqId,
        status,
        attempts,
        correct: correctTotal,
      },
    },
  };
  saveProfile(next);
  return next;
}

export function recordExamAttempt(profile: StudentProfile, attempt: ExamAttempt): StudentProfile {
  const badges = new Set(profile.completedBadges);
  badges.add('first_mock_exam');
  if (attempt.score >= 28) badges.add('excellence_28_plus');
  if (attempt.score === 30) badges.add('perfect_30_30');

  const next: StudentProfile = {
    ...profile,
    xp: profile.xp + attempt.score * 5,
    totalPracticeMinutes: Math.round((profile.totalPracticeMinutes + attempt.durationSec / 60) * 10) / 10,
    examAttempts: [attempt, ...profile.examAttempts].slice(0, 40),
    completedBadges: Array.from(badges),
  };
  saveProfile(next);
  return next;
}

export function saveRescuePlan(profile: StudentProfile, plan: RescuePlan): StudentProfile {
  const next: StudentProfile = {
    ...profile,
    activeRescuePlans: {
      ...profile.activeRescuePlans,
      [plan.skillId]: plan,
    },
  };
  saveProfile(next);
  return next;
}

export function computeExpectedScoreOutOf30(profile: StudentProfile): number {
  let weighted = 0;
  let totalWeight = 0;
  for (const s of SKILLS) {
    const p = profile.skillProgress[s.id];
    const w = s.isGuaranteedExamQ ? 3 : 1.3;
    totalWeight += w;
    if (p.status === 'mastered') weighted += w * 1.0;
    else if (p.status === 'fragile') weighted += w * 0.65;
    else if (p.status === 'rescue') weighted += w * 0.25;
    else weighted += 0; // baseline untested starts at 0 until diagnostic/practice
  }
  const skillEstimate = (weighted / totalWeight) * 30;
  if (profile.examAttempts.length > 0) {
    const recentAvg =
      profile.examAttempts.slice(0, 3).reduce((acc, e) => acc + e.score, 0) /
      Math.min(3, profile.examAttempts.length);
    return Math.round((skillEstimate * 0.55 + recentAvg * 0.45) * 10) / 10;
  }
  return Math.round(skillEstimate * 10) / 10;
}

export function getDueSpacedRepSkills(profile: StudentProfile): SkillId[] {
  const now = Date.now();
  return SKILLS.filter((s) => {
    const p = profile.skillProgress[s.id];
    if (!p.nextReviewAt) return false;
    return new Date(p.nextReviewAt).getTime() <= now;
  }).map((s) => s.id);
}

export function getPriorityRescueSkills(profile: StudentProfile): SkillId[] {
  return [...SKILLS]
    .sort((a, b) => {
      const pa = profile.skillProgress[a.id];
      const pb = profile.skillProgress[b.id];
      const rank = (st: MasteryStatus, guaranteed?: boolean) => {
        if (st === 'rescue') return guaranteed ? 0 : 1;
        if (st === 'fragile') return guaranteed ? 2 : 3;
        if (st === 'untested') return guaranteed ? 4 : 5;
        return 6;
      };
      return rank(pa.status, a.isGuaranteedExamQ) - rank(pb.status, b.isGuaranteedExamQ);
    })
    .filter((s) => profile.skillProgress[s.id].status !== 'mastered')
    .slice(0, 5)
    .map((s) => s.id);
}

export interface DeterministicParentInsights {
  executiveSummaryAr: string;
  rootCausesAr: string[];
  topErrorCategory: ErrorCategory | null;
  actionPlan7Days: { day: string; taskAr: string }[];
  encouragementNoteAr: string;
}

export function buildDeterministicParentInsights(profile: StudentProfile): DeterministicParentInsights {
  const expectedScore = computeExpectedScoreOutOf30(profile);
  const rescueSkills = SKILLS.filter((s) => profile.skillProgress[s.id].status === 'rescue');
  const fragileSkills = SKILLS.filter((s) => profile.skillProgress[s.id].status === 'fragile');
  const masteredSkills = SKILLS.filter((s) => profile.skillProgress[s.id].status === 'mastered');
  const rescuePrereqs = PREREQUISITES.filter((p) => profile.prereqProgress[p.id].status === 'rescue');

  const errorCounts: Partial<Record<ErrorCategory, number>> = {};
  for (const e of profile.errorLog) {
    errorCounts[e.errorCategory] = (errorCounts[e.errorCategory] || 0) + 1;
  }
  const sortedErrors = Object.entries(errorCounts).sort((a, b) => b[1] - a[1]) as [ErrorCategory, number][];
  const topErrorCategory = sortedErrors[0]?.[0] || null;

  const rootCausesAr: string[] = [];
  if (rescuePrereqs.length > 0) {
    const names = rescuePrereqs.slice(0, 2).map((p) => `${p.id} (${p.titleAr})`).join(' و ');
    rootCausesAr.push(`السبب الجذري الأهم حالياً هو فجوة تأسيسية في ${names}؛ علاجها في المختبر التفاعلي سيرفع الأداء في أكثر من وحدة مباشرة.`);
  }
  if (topErrorCategory) {
    const lbl = ERROR_CATEGORY_LABELS[topErrorCategory];
    rootCausesAr.push(`أكثر نمط أخطاء متكرر هو «${lbl.ar}» (${sortedErrors[0][1]} مرة)، وده مجرد عادة حل قابلة للإصلاح السريع وليس نقصاً في القدرة الرياضية.`);
  }
  const slowFragile = fragileSkills.filter((s) => profile.skillProgress[s.id].avgTimeSec > 65);
  if (slowFragile.length > 0) {
    rootCausesAr.push(`يوجد تردد وبطء في «${slowFragile[0].titleAr}» (متوسط ${profile.skillProgress[slowFragile[0].id].avgTimeSec} ثانية للسؤال)، ما يعني أن الفهم يحتاج تثبيتاً بـ 3 مسائل توأمية متتالية.`);
  }
  if (rootCausesAr.length === 0) {
    rootCausesAr.push('ابدأ بجلسة الفحص التشخيصي الذكي (X-Ray Diagnostic) لاكتشاف أي جذور خفية بدقة قبل البدء في حل النماذج الثمانية.');
  }

  const focusList = [...rescueSkills, ...fragileSkills].slice(0, 4);
  const f0 = focusList[0] ? getSkillById(focusList[0].id).titleAr : 'Standard Deviation σ (جدول الانحراف المعياري · U4.S2)';
  const f1 = focusList[1] ? getSkillById(focusList[1].id).titleAr : 'Rational Simplification & Domain Shield (تبسيط الكسور الجبرية والمجال · U2.S5)';
  const f2 = focusList[2] ? getSkillById(focusList[2].id).titleAr : 'Similarity Proofs AA/SAS (برهان تشابه المثلثات · U3.S1)';
  const f3 = focusList[3] ? getSkillById(focusList[3].id).titleAr : 'Equation of a Straight Line y = mx + c (معادلة الخط المستقيم · U3.S5)';

  return {
    executiveSummaryAr: `التقدير المتوقع الحالي للطالب هو ${expectedScore} من 30 درجة. أتقن حتى الآن ${masteredSkills.length} من 16 مهارة، مع ${rescueSkills.length} مهارة في مسار الإنقاذ السريع (Rescue Track) و ${fragileSkills.length} مهارة قيد التثبيت.`,
    rootCausesAr,
    topErrorCategory,
    actionPlan7Days: [
      { day: 'اليوم 1', taskAr: `جلسة 15 دقيقة على «${f0}» داخل المختبر التفاعلي (Interactive Lab) + حل 3 مسائل توأمية مستقلة.` },
      { day: 'اليوم 2', taskAr: `تقوية «${f1}» مع التركيز على Domain Shield (درع المجال قبل الاختصار).` },
      { day: 'اليوم 3', taskAr: `مراجعة «${f2}» + حل أسئلة النموذج الأول في وضع التعلم (Learn Mode).` },
      { day: 'اليوم 4', taskAr: `تثبيت «${f3}» + فحص التكرار المتباعد (Flash-Check) لمهارات اليوم 1.` },
      { day: 'اليوم 5', taskAr: 'حل الأسئلة المقالية الـ 5 المضمونة (15 Marks) في النموذج الثاني والثالث.' },
      { day: 'اليوم 6', taskAr: 'محاكاة امتحان كامل (Timed Exam · 17 سؤال · 30 Marks) بزمن حقيقي على النموذج الرابع.' },
      { day: 'اليوم 7', taskAr: 'مراجعة تقرير الأخطاء (Error Taxonomy) مع ولي الأمر وإعادة المسائل التوأمية لأي مهارة غير متقنة.' },
    ],
    encouragementNoteAr:
      'التركيز على 15 دقيقة يومياً في المختبرات التفاعلية (Interactive Labs) والأسئلة المقالية الخمسة المضمونة يحوّل الرهبة من الماث إلى ثقة حقيقية وطريق مضمون نحو 30/30.',
  };
}

export function generateWeeklyMarkdownReport(profile: StudentProfile): string {
  const insights = buildDeterministicParentInsights(profile);
  const expected = computeExpectedScoreOutOf30(profile);
  const lines: string[] = [
    `# تقرير ولي الأمر الأسبوعي — طريقك للامتياز (Prep 3 Math)`,
    `**التاريخ:** ${todayStr()} | **الطالب:** ${profile.name}`,
    `**الدرجة المتوقعة:** ${expected} / 30 | **دقائق التدريب:** ${profile.totalPracticeMinutes} دقيقة | **نقاط الخبرة:** ${profile.xp} XP`,
    '',
    '## الملخص التنفيذي',
    insights.executiveSummaryAr,
    '',
    '## الأسباب الجذرية المكتشفة',
    ...insights.rootCausesAr.map((c) => `- ${c}`),
    '',
    '## حالة الـ 16 مهارة بالمنهج',
    ...SKILLS.map((s) => {
      const p = profile.skillProgress[s.id];
      return `- **${s.id} (${s.titleAr})**: ${p.status} · محاولات ${p.totalAttempts} · متوسط الزمن ${p.avgTimeSec}ث`;
    }),
    '',
    '## حالة الأساسيات التراكمية (P1–P8)',
    ...PREREQUISITES.map((pr) => {
      const p = profile.prereqProgress[pr.id];
      return `- **${pr.id} (${pr.titleAr})**: ${p.status} (${p.correct}/${p.attempts})`;
    }),
    '',
    '## خطة الإنقاذ لـ 7 أيام القادمة',
    ...insights.actionPlan7Days.map((d) => `- **${d.day}:** ${d.taskAr}`),
  ];
  return lines.join('\n');
}

export function buildDeterministicRescuePlan(profile: StudentProfile, skillId: SkillId): RescuePlan {
  const skill = getSkillById(skillId);
  const weakPrereqs = skill.prereqIds
    .filter((id) => profile.prereqProgress[id].status === 'rescue')
    .map((id) => getPrereqById(id));

  const prereqNote =
    weakPrereqs.length > 0
      ? `قبل ما نبدأ، لاحظنا إن مهارة التأسيس «${weakPrereqs[0].titleAr}» محتاجة تسخين سريع بـ 60 ثانية.`
      : `خلينا نحول «${skill.titleAr}» لمهارة مضمونة 100% بخطوات بصرية بسيطة.`;

  return {
    skillId,
    missionTitle: `Rescue Mission (مهمة إنقاذ): ${skill.titleAr}`,
    diagnosisNote: prereqNote,
    labPrompt: skill.hookAr,
    steps: [
      { phase: '1. Visual Lab (الفهم البصري)', title: 'جرب بإيدك في المختبر التفاعلي', action: skill.hookAr },
      { phase: '2. Worked Example (مثال محلول)', title: 'افهم خطوات القانون (Formula Steps)', action: 'اتبع القانون الأساسي خطوة بخطوة وتأكد من الإشارات والـ Domain.' },
      { phase: '3. Guided Twins (تدريب توأمي حر)', title: '3 مسائل مستقلة متتالية (Independent Mastery)', action: 'حل 3 مسائل بأرقام جديدة بدون تلميحات عشان تقفل الشارة الذهبية للمهارة!' },
    ],
    examTrap: skill.examTrapAr,
    spokenIntro: `أهلاً يا بطل! النهارده عندنا مهمة إنقاذ سريعة لمهارة ${skill.titleEn}. ${prereqNote}`,
    generatedAt: new Date().toISOString(),
    source: 'deterministic',
  };
}
