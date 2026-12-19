import { Question, RescuePlan, SkillId, StudentProfile } from '../types/math';
import { getSkillById } from '../data/knowledgeGraph';
import { findMatchingGlossaryTerms } from '../data/bilingualGlossary';
import {
  DeterministicParentInsights,
  buildDeterministicParentInsights,
  buildDeterministicRescuePlan,
  computeExpectedScoreOutOf30,
} from '../engine/studentStore';

export interface ExplainResponse {
  egyptianSummary: string;
  keyTermTranslations: { term: string; meaningAr: string }[];
  stepByStepHint: string;
  encouragement: string;
  spokenScript: string;
  source: 'ai' | 'deterministic';
}

const API_TIMEOUT_MS = 10000;

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = API_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function buildDeterministicCoaching(question: Question): ExplainResponse {
  const skill = getSkillById(question.skillId);
  const matchedTerms = findMatchingGlossaryTerms(question.promptEn)
    .slice(0, 5)
    .map((entry) => ({
      term: entry.term,
      meaningAr: entry.meaningAr,
    }));

  const firstStep = question.solutionSteps[0];
  const stepHintParts = [
    question.hints[0],
    firstStep ? `أول خطوة (Step 1): ${firstStep.labelAr}` : '',
    question.examTrapAr ? `فخ الامتحان (Exam Trap): ${question.examTrapAr}` : '',
  ].filter(Boolean);

  const egyptianSummary = `${question.egyptianQuestionBreakdown} — (Skill: ${skill.titleEn} · ${skill.titleAr}).`;
  const stepByStepHint = stepHintParts.join(' — ');
  const spokenScript = `${question.egyptianQuestionBreakdown}. ${question.hints[0] || ''}`.trim();

  return {
    egyptianSummary,
    keyTermTranslations: matchedTerms,
    stepByStepHint,
    encouragement: 'عاش يا بطل! ركز خطوة بخطوة وخد بالك من فخ الامتحان وهتحلها في ثواني.',
    spokenScript,
    source: 'deterministic',
  };
}

export async function requestQuestionCoaching(
  question: Question,
  opts: {
    studentAttempt?: string;
    errorType?: string;
    mode?: 'breakdown' | 'hint' | 'deep';
    offlineOnlyMode: boolean;
  }
): Promise<ExplainResponse> {
  const fallback = buildDeterministicCoaching(question);
  if (opts.offlineOnlyMode) {
    return fallback;
  }

  const skill = getSkillById(question.skillId);

  try {
    const resp = await fetchWithTimeout('/api/tutor/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionPrompt: question.promptEn,
        verifiedAnswer: question.finalAnswerLatex,
        skillTitle: `${skill.titleEn} (${skill.titleAr})`,
        studentAttempt: opts.studentAttempt,
        errorType: opts.errorType,
        mode: opts.mode || 'breakdown',
      }),
    });
    if (!resp.ok) throw new Error('API request failed');
    const data = (await resp.json()) as Partial<Omit<ExplainResponse, 'source'>>;
    return {
      egyptianSummary: data.egyptianSummary || fallback.egyptianSummary,
      keyTermTranslations:
        Array.isArray(data.keyTermTranslations) && data.keyTermTranslations.length > 0
          ? data.keyTermTranslations
          : fallback.keyTermTranslations,
      stepByStepHint: data.stepByStepHint || fallback.stepByStepHint,
      encouragement: data.encouragement || fallback.encouragement,
      spokenScript: data.spokenScript || data.egyptianSummary || fallback.spokenScript,
      source: 'ai',
    };
  } catch {
    return fallback;
  }
}

export async function requestMorphRescuePlan(
  profile: StudentProfile,
  skillId: SkillId
): Promise<RescuePlan> {
  const skill = getSkillById(skillId);
  if (profile.offlineOnlyMode) {
    return buildDeterministicRescuePlan(profile, skillId);
  }

  const weakPrereqs = skill.prereqIds.filter((id) => profile.prereqProgress[id].status === 'rescue');
  const recentErrors = profile.errorLog
    .filter((e) => e.skillId === skillId)
    .slice(0, 5)
    .map((e) => e.errorCategory);

  try {
    const resp = await fetchWithTimeout('/api/tutor/morph-rescue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        skillId,
        skillTitle: `${skill.titleEn} (${skill.titleAr})`,
        weakPrereqs,
        recentErrors,
        studentLevel: profile.skillProgress[skillId].status,
      }),
    });
    if (!resp.ok) throw new Error('Morph API failed');
    const data = (await resp.json()) as {
      missionTitle: string;
      diagnosisNote: string;
      labPrompt: string;
      steps: { phase: string; title: string; action: string }[];
      examTrap: string;
      spokenIntro: string;
    };
    return {
      skillId,
      ...data,
      generatedAt: new Date().toISOString(),
      source: 'ai',
    };
  } catch {
    return buildDeterministicRescuePlan(profile, skillId);
  }
}

export async function requestParentAiInsights(
  profile: StudentProfile
): Promise<DeterministicParentInsights & { source: 'ai' | 'deterministic' }> {
  const det = buildDeterministicParentInsights(profile);
  if (profile.offlineOnlyMode) {
    return { ...det, source: 'deterministic' };
  }

  try {
    const summaryPayload = {
      expectedScore: computeExpectedScoreOutOf30(profile),
      practiceMinutes: profile.totalPracticeMinutes,
      skills: Object.values(profile.skillProgress).map((s) => ({
        id: s.skillId,
        status: s.status,
        attempts: s.totalAttempts,
        avgTimeSec: s.avgTimeSec,
      })),
      prereqs: Object.values(profile.prereqProgress),
      errorCounts: profile.errorLog.reduce<Record<string, number>>((acc, e) => {
        acc[e.errorCategory] = (acc[e.errorCategory] || 0) + 1;
        return acc;
      }, {}),
      examScores: profile.examAttempts.slice(0, 6).map((e) => ({ model: e.modelNumber, score: e.score })),
    };

    const resp = await fetchWithTimeout('/api/tutor/parent-insights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileSummary: summaryPayload }),
    });
    if (!resp.ok) throw new Error('Parent AI failed');
    const data = (await resp.json()) as {
      executiveSummaryAr?: string;
      rootCausesAr?: string[];
      actionPlan7Days?: { day: string; taskAr: string }[];
      encouragementNoteAr?: string;
    };
    return {
      ...det,
      executiveSummaryAr: data.executiveSummaryAr || det.executiveSummaryAr,
      rootCausesAr: data.rootCausesAr?.length ? data.rootCausesAr : det.rootCausesAr,
      actionPlan7Days: data.actionPlan7Days?.length ? data.actionPlan7Days : det.actionPlan7Days,
      encouragementNoteAr: data.encouragementNoteAr || det.encouragementNoteAr,
      source: 'ai',
    };
  } catch {
    return { ...det, source: 'deterministic' };
  }
}
