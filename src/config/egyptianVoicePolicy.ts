/**
 * ============================================================================
 * STRICT EGYPTIAN CAIRO VOICE POLICY — NON-NEGOTIABLE ARCHITECTURAL CONTRACT
 * ============================================================================
 *
 * MANDATORY RULES FOR ALL CURRENT AND FUTURE MODIFICATIONS:
 * 1. DIALECT LOCK: All spoken audio in this application MUST be authentic
 *    Cairo Egyptian Colloquial Arabic (العامية المصرية القاهرية — ar-EG).
 *    NEVER allow Gulf (Khaleeji), Levantine (Shami), Maghrebi/Moroccan,
 *    stiff news-anchor Modern Standard Arabic (Fusha), or foreign-accented
 *    Arabic speech.
 * 2. PRIMARY MODEL LOCK: Always use `gemini-3.8-flash-tts` (Voice Design model)
 *    on `v1beta` as the PRIMARY TTS engine with `language: "ar-EG"` and the
 *    strict Cairo Egyptian phonetic style prompt below.
 *    NEVER revert the primary model to `gemini-3.8-flash-lite-tts` alone
 *    (which has a 10 req/day free-tier cap that causes timeouts and forces
 *    fallback to robotic browser voices) and NEVER use `Puck` without strict
 *    Cairo Egyptian Voice Design direction.
 * 3. PHONETIC FIDELITY: The TTS prompt MUST explicitly enforce hard Egyptian
 *    ج (/g/ as in "go"), natural Cairo intonation, warm Egyptian math teacher
 *    delivery, and clear Egyptian language-school pronunciation of embedded
 *    English math terms (Domain, Vertex, Slope, Factorization, etc.).
 * 4. TEXT HYGIENE: Always strip tatweel (ـ U+0640), emojis, and raw LaTeX
 *    commands before sending text to TTS so the speech model NEVER drifts
 *    into a foreign or robotic accent.
 * 5. SAFE BROWSER FALLBACK: When offline or when API audio is unavailable,
 *    browser SpeechSynthesis MUST strictly prefer genuine `ar-EG` Egyptian
 *    voices (Shakir, Salma, Hoda, ar-EG / Egypt). NEVER fall back to an
 *    English or non-Arabic voice to read Arabic text.
 * ============================================================================
 */

export type EgyptianVoicePersonaId = 'teacher_male' | 'teacher_female';

export interface EgyptianVoicePersona {
  id: EgyptianVoicePersonaId;
  labelAr: string;
  shortLabelAr: string;
  geminiVoice: 'Charon' | 'Kore';
  styleDirective: string;
}

export const EGYPTIAN_VOICE_POLICY = Object.freeze({
  LANGUAGE_CODE: 'ar-EG' as const,
  PRIMARY_TTS_MODEL: 'gemini-3.8-flash-tts' as const,
  SECONDARY_TTS_MODEL: 'gemini-3.8-flash-lite-tts' as const,
  DEFAULT_PERSONA: 'teacher_male' as EgyptianVoicePersonaId,
  FORBIDDEN_ACCENTS: [
    'Modern Standard Arabic (Fusha) news-anchor tone',
    'Gulf / Khaleeji / Saudi accent',
    'Levantine / Syrian / Lebanese accent',
    'Maghrebi / Moroccan / Tunisian accent',
    'Foreign or American-accented Arabic',
  ] as const,
});

const SHARED_CAIRO_PHONETIC_RULES = [
  'SPEAK STRICTLY IN AUTHENTIC NATIVE EGYPTIAN ARABIC FROM CAIRO (العامية المصرية القاهرية الأصيلة — ar-EG).',
  'PHONETIC RULES (MANDATORY):',
  '- Pronounce the Arabic letter ج strictly as a hard Egyptian /g/ (as in "go" and "gamal"), NEVER /dʒ/ or /ʒ/.',
  '- Use authentic Cairo Egyptian colloquial pronunciation, warm natural rhythm, and friendly everyday Egyptian intonation (مثل مدرس رياضيات مصري في القاهرة بيشرح لطالب تالتة إعدادي).',
  '- NEVER sound like Gulf (Khaleeji), Levantine (Shami), Moroccan/Maghrebi, stiff news-anchor Modern Standard Arabic (Fusha), or a foreigner reading Arabic.',
  '- Pronounce embedded English math terms (e.g., Domain, Simplest Form, Vertex, Slope, Factorization, Standard Deviation, Parallel, Perpendicular, Sine, Cosine, Tangent) clearly and naturally the way an Egyptian Language School (مدارس اللغات) math teacher pronounces them inside Egyptian Arabic speech.',
  '- Keep pacing clear, encouraging, calm, and articulate for a Grade 9 student.',
].join(' ');

export const EGYPTIAN_VOICE_PERSONAS: Record<EgyptianVoicePersonaId, EgyptianVoicePersona> = {
  teacher_male: {
    id: 'teacher_male',
    labelAr: 'أستاذ مصري (القاهرة)',
    shortLabelAr: 'أستاذ مصري',
    geminiVoice: 'Charon',
    styleDirective: `Warm, confident, encouraging young male Egyptian math teacher from Cairo. ${SHARED_CAIRO_PHONETIC_RULES}`,
  },
  teacher_female: {
    id: 'teacher_female',
    labelAr: 'مس مصرية (القاهرة)',
    shortLabelAr: 'مس مصرية',
    geminiVoice: 'Kore',
    styleDirective: `Warm, friendly, encouraging young female Egyptian math teacher from Cairo. ${SHARED_CAIRO_PHONETIC_RULES}`,
  },
};

export function resolveEgyptianPersona(personaId?: unknown): EgyptianVoicePersona {
  if (personaId === 'teacher_female') {
    return EGYPTIAN_VOICE_PERSONAS.teacher_female;
  }
  return EGYPTIAN_VOICE_PERSONAS.teacher_male;
}

/**
 * Preferred browser SpeechSynthesis voice matchers in strict descending order.
 * Only genuine Egyptian Arabic voices are top priority; non-Arabic voices are
 * strictly rejected for Arabic utterances.
 */
export const EGYPTIAN_BROWSER_VOICE_PRIORITY = [
  /microsoft\s+shakir/i,
  /microsoft\s+salma/i,
  /microsoft\s+hoda/i,
  /egypt/i,
  /ar[-_]eg/i,
  /مصر/,
] as const;

export function selectBestEgyptianBrowserVoice(
  voices: SpeechSynthesisVoice[],
  personaId: EgyptianVoicePersonaId = 'teacher_male'
): { voice: SpeechSynthesisVoice | null; isEgyptian: boolean } {
  if (!voices.length) return { voice: null, isEgyptian: false };

  const arabicVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ar'));
  if (!arabicVoices.length) {
    return { voice: null, isEgyptian: false };
  }

  // 1. Exact ar-EG voices first, preferring gender hint when available
  const egyptianVoices = arabicVoices.filter((v) => {
    const haystack = `${v.name} ${v.lang}`;
    return EGYPTIAN_BROWSER_VOICE_PRIORITY.some((pattern) => pattern.test(haystack));
  });

  if (egyptianVoices.length > 0) {
    const genderRegex =
      personaId === 'teacher_female' ? /salma|hoda|female|أنثى/i : /shakir|male|ذكر/i;
    const preferredGender = egyptianVoices.find((v) => genderRegex.test(v.name));
    return { voice: preferredGender || egyptianVoices[0], isEgyptian: true };
  }

  // 2. Fallback to another Arabic voice ONLY (never English/foreign voice)
  const genericAr =
    arabicVoices.find((v) => /google/i.test(v.name)) ||
    arabicVoices[0] ||
    null;
  return { voice: genericAr, isEgyptian: false };
}

/**
 * Clean text specifically so Cairo Egyptian TTS never drifts accents due to
 * tatweel (ـ), emojis, or stray punctuation/symbols.
 */
export function sanitizeForEgyptianTTS(text: string): string {
  return text
    // Strip Arabic tatweel (U+0640) — e.g. "الـ Domain" -> "ال Domain" (tatweel breaks TTS accent!)
    .replace(/\u0640+/g, ' ')
    // Strip emojis & decorative symbols
    .replace(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}✓✔✗✘★☆•●▪▸►◄→←↑↓↔⇒⟹]/gu,
      ' '
    )
    // Replace em-dash / en-dash / pipe with gentle Arabic comma pause
    .replace(/[—–|]/g, '، ')
    // Normalize common math symbols into natural Egyptian speech
    .replace(/\s*≠\s*/g, ' مبيساويش ')
    .replace(/\s*≤\s*/g, ' أصغر من أو يساوي ')
    .replace(/\s*≥\s*/g, ' أكبر من أو يساوي ')
    .replace(/\s*≈\s*/g, ' تقريباً ')
    .replace(/\s*±\s*/g, ' موجب أو سالب ')
    .replace(/\s*×\s*/g, ' في ')
    .replace(/\s*÷\s*/g, ' على ')
    .replace(/\s*=\s*/g, ' بيساوي ')
    .replace(/°/g, ' درجة ')
    .replace(/∞/g, ' ما لا نهاية ')
    .replace(/∅/g, ' فاي ')
    .replace(/ℝ/g, ' R ')
    .replace(/\s*،\s*،+/g, '، ')
    .replace(/\s+/g, ' ')
    .trim();
}
