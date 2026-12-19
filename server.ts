import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import {
  EGYPTIAN_VOICE_POLICY,
  resolveEgyptianPersona,
  sanitizeForEgyptianTTS,
} from "./src/config/egyptianVoicePolicy.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "2mb" }));

const apiKey = process.env.GEMINI_API_KEY;

const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

const audioAi = apiKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

function requireAi(res: express.Response): GoogleGenAI | null {
  if (!ai) {
    res.status(503).json({
      error: "GEMINI_API_KEY is not configured on the server.",
      offlineFallbackRecommended: true,
    });
    return null;
  }
  return ai;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${ms}ms`));
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

// 1. Explain a question in friendly Cairo Egyptian Arabic keeping English math terms intact
app.post("/api/tutor/explain", async (req, res) => {
  const client = requireAi(res);
  if (!client) return;

  const {
    questionPrompt,
    verifiedAnswer,
    skillTitle,
    studentAttempt,
    studentError,
    errorType,
    mode,
  } = req.body ?? {};
  if (!questionPrompt || typeof questionPrompt !== "string") {
    return res.status(400).json({ error: "questionPrompt is required." });
  }

  try {
    const attemptContext = studentAttempt || studentError || "";
    const interaction = await withTimeout(
      client.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: `You are a warm, encouraging young Egyptian math tutor (Cairo Egyptian colloquial Arabic ar-EG) teaching a Grade 9 (Prep 3 Language Schools, Egypt) student.
CRITICAL RULES:
1. Speak 100% natural, everyday Cairo Egyptian colloquial Arabic ("بص يا بطل", "ركز معايا في الحتة دي", "عشان", "دلوقتي", "يعني", "مبيساويش", "الموضوع أبسط مما تتخيل"). NEVER robotic Fusha, Gulf, Levantine, or Maghrebi Arabic!
2. STRICT BILINGUAL RULE: NEVER write any mathematical term in Arabic alone. ALWAYS display the exact original English exam term prominently alongside its simple Egyptian Arabic meaning (e.g. "Domain (المجال)", "Simplest form (أبسط صورة)", "Vertex (رأس المنحنى)", "Slope (الميل)", "Standard deviation (الانحراف المعياري)") and wrap all math formulas in $...$.
3. NEVER use the word "ضعيف" (weak). Always be encouraging.
4. For spokenScript: write pure spoken Cairo Egyptian Arabic without tatweel (ـ), without emojis, and without raw LaTeX backslashes, keeping English math terms spelled clearly so the Egyptian TTS reads them smoothly.
5. Explain WHAT the question is asking and HOW to solve it step-by-step without contradicting the verified answer. Keep response concise and return valid JSON matching the schema.`,
        input: `Question: ${questionPrompt}
${verifiedAnswer ? `Verified official final answer: ${verifiedAnswer}` : ""}
Skill: ${skillTitle || "Prep 3 Math"}
Mode: ${mode || "breakdown"}
${attemptContext ? `Student attempt / context: ${attemptContext}` : ""}
${errorType ? `Detected error category: ${errorType}` : ""}
Return a concise Cairo Egyptian Arabic coaching breakdown, 2-4 key English math terms with short Egyptian Arabic meanings, one concrete step-by-step hint, a brief encouraging note, and a clean spoken script (no raw LaTeX backslashes).`,
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              egyptianSummary: {
                type: "string",
                description:
                  "Friendly Cairo Egyptian Arabic explanation of what the question asks and the main idea, with inline math wrapped in $...$.",
              },
              keyTermTranslations: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    term: { type: "string" },
                    meaningAr: { type: "string" },
                  },
                  required: ["term", "meaningAr"],
                },
              },
              stepByStepHint: {
                type: "string",
                description: "Concrete next-step hint and exam trap reminder.",
              },
              encouragement: {
                type: "string",
                description: "Short motivating Cairo Egyptian Arabic encouragement sentence.",
              },
              spokenScript: {
                type: "string",
                description:
                  "Natural Cairo Egyptian Arabic script ready for TTS with English math terms pronounced cleanly and no raw LaTeX.",
              },
            },
            required: [
              "egyptianSummary",
              "keyTermTranslations",
              "stepByStepHint",
              "encouragement",
              "spokenScript",
            ],
          },
        },
        store: false,
      }),
      9500,
      "explain"
    );

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return res.status(502).json({ error: "Empty response from Gemini." });
    }
    res.json(JSON.parse(raw));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to generate explanation.";
    res.status(504).json({ error: message, fallbackRecommended: true });
  }
});

// 2. Dynamic App Morphing: Synthesize a personalized Rescue Mission plan
app.post("/api/tutor/morph-rescue", async (req, res) => {
  const client = requireAi(res);
  if (!client) return;

  const { skillId, skillTitle, prereqId, prereqTitle, weakPrereqs, recentErrors, studentLevel } =
    req.body ?? {};
  if (!skillId || typeof skillId !== "string") {
    return res.status(400).json({ error: "skillId is required." });
  }

  try {
    const interaction = await withTimeout(
      client.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: `You are an elite Egyptian Prep 3 Math remedial curriculum designer.
Design a hyper-targeted 3-step Rescue Mission in warm Cairo Egyptian Arabic.
STRICT BILINGUAL RULE: NEVER write any mathematical term in Arabic alone — ALWAYS anchor every concept with its exact English exam term + simple Egyptian Arabic meaning (e.g. "Factorization (التحليل)", "Domain (المجال)", "Perpendicular (عمودي)") and wrap math expressions inside $...$.
NEVER use the word "ضعيف" (weak). Use positive framing ("مهارة بنقوّيها", "مهمة إنقاذ سريعة").
Do NOT invent unchecked numerical answers; focus on conceptual diagnosis, micro-steps, visual intuition tied to the interactive lab, and the #1 exam trap.`,
        input: `Target Skill: ${skillId} — ${skillTitle || skillId}
Student Level: ${studentLevel || "rescue"}
Linked Root-Cause Prerequisites: ${JSON.stringify(
          weakPrereqs || (prereqId ? [`${prereqId}: ${prereqTitle || ""}`] : [])
        )}
Recent Student Errors: ${JSON.stringify(recentErrors || [])}
Return a structured JSON Rescue Plan with a motivating mission title, custom diagnosis of the exact mistake pattern, a 3-step bridge (Foundation -> Guided Twin -> Original Ministry Model), lab activity prompt, and a spoken Egyptian coaching intro.`,
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              missionTitle: { type: "string" },
              diagnosisNote: { type: "string" },
              labPrompt: { type: "string" },
              steps: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    phase: { type: "string" },
                    title: { type: "string" },
                    action: { type: "string" },
                  },
                  required: ["phase", "title", "action"],
                },
              },
              examTrap: { type: "string" },
              spokenIntro: { type: "string" },
            },
            required: ["missionTitle", "diagnosisNote", "labPrompt", "steps", "examTrap", "spokenIntro"],
          },
        },
        store: false,
      }),
      9500,
      "morph-rescue"
    );

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return res.status(502).json({ error: "Empty response from Gemini." });
    }
    res.json(JSON.parse(raw));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to synthesize rescue plan.";
    res.status(504).json({ error: message, fallbackRecommended: true });
  }
});

// 3. Parent Dashboard Root-Cause Narrative Insights
app.post("/api/tutor/parent-insights", async (req, res) => {
  const client = requireAi(res);
  if (!client) return;

  const { profileSummary, expectedScore, weakSkills, prereqGaps, errorBreakdown, totalMinutes } =
    req.body ?? {};

  const metricsPayload = profileSummary || {
    expectedScore: expectedScore ?? 0,
    weakSkills: weakSkills || [],
    prereqGaps: prereqGaps || [],
    errorBreakdown: errorBreakdown || {},
    totalMinutes: totalMinutes || 0,
  };

  try {
    const interaction = await withTimeout(
      client.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: `You are a senior Egyptian Grade 9 Math academic advisor writing a clear, empathetic, actionable weekly root-cause report for a parent in clear Arabic.
STRICT BILINGUAL RULE: ALWAYS keep every mathematical term in its exact English exam form alongside its Arabic explanation (e.g. "Domain (المجال)", "Factorization (التحليل)", "Standard Deviation (الانحراف المعياري)") and wrap formulas inside $...$.
Connect surface errors to root-cause prerequisite gaps and give a practical 7-day home-support action plan.`,
        input: `Student metrics JSON:
${JSON.stringify(metricsPayload)}
Generate a concise structured JSON parent report matching the exact schema.`,
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              executiveSummaryAr: { type: "string" },
              rootCausesAr: {
                type: "array",
                items: { type: "string" },
              },
              actionPlan7Days: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    day: { type: "string" },
                    taskAr: { type: "string" },
                  },
                  required: ["day", "taskAr"],
                },
              },
              encouragementNoteAr: { type: "string" },
            },
            required: [
              "executiveSummaryAr",
              "rootCausesAr",
              "actionPlan7Days",
              "encouragementNoteAr",
            ],
          },
        },
        store: false,
      }),
      9500,
      "parent-insights"
    );

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return res.status(502).json({ error: "Empty response from Gemini." });
    }
    res.json(JSON.parse(raw));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to generate parent insights.";
    res.status(504).json({ error: message, fallbackRecommended: true });
  }
});

// 4. STRICT CAIRO EGYPTIAN ARABIC TTS (ar-EG)
// Policy enforced via src/config/egyptianVoicePolicy.ts — NEVER change dialect or remove Cairo phonetic rules!
const ttsAudioCache = new Map<string, { audioBase64: string; mimeType: string }>();
const MAX_TTS_CACHE_ITEMS = 250;

function cacheTtsAudio(key: string, value: { audioBase64: string; mimeType: string }) {
  if (ttsAudioCache.size >= MAX_TTS_CACHE_ITEMS) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey) ttsAudioCache.delete(oldestKey);
  }
  ttsAudioCache.set(key, value);
}

app.post("/api/tutor/tts", async (req, res) => {
  if (!audioAi) {
    return res.status(503).json({
      error: "GEMINI_API_KEY is not configured.",
      fallbackToBrowserSpeech: true,
    });
  }

  const { text, persona: rawPersona } = req.body ?? {};
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "text is required." });
  }

  const persona = resolveEgyptianPersona(rawPersona);
  const cleanedText = sanitizeForEgyptianTTS(text).slice(0, 900);
  if (!cleanedText) {
    return res.status(400).json({ error: "text is empty after sanitization." });
  }

  const cacheKey = `${persona.id}::${cleanedText}`;
  const cached = ttsAudioCache.get(cacheKey);
  if (cached) {
    return res.json({
      audioBase64: cached.audioBase64,
      mimeType: cached.mimeType,
      dialect: EGYPTIAN_VOICE_POLICY.LANGUAGE_CODE,
      persona: persona.id,
      cached: true,
    });
  }

  const buildRequest = (model: string) => ({
    model,
    input: [
      {
        type: "text" as const,
        text: cleanedText,
        annotations: [
          {
            type: "speech_metadata" as const,
            style: persona.styleDirective,
          },
        ],
      },
    ],
    response_format: { type: "audio" as const },
    generation_config: {
      speech_config: [
        {
          language: EGYPTIAN_VOICE_POLICY.LANGUAGE_CODE,
          voice: persona.geminiVoice,
        },
      ],
    },
    store: false,
  });

  try {
    let interaction;
    try {
      // Primary: Flagship Voice Design model (gemini-3.8-flash-tts) for authentic Cairo Egyptian Arabic
      interaction = await withTimeout(
        audioAi.interactions.create(buildRequest(EGYPTIAN_VOICE_POLICY.PRIMARY_TTS_MODEL)),
        14000,
        "tts-egyptian-primary"
      );
    } catch (primaryErr) {
      // Secondary fallback only if primary fails with non-timeout error
      const primaryMsg = primaryErr instanceof Error ? primaryErr.message : "";
      if (primaryMsg.includes("timed out")) {
        throw primaryErr;
      }
      interaction = await withTimeout(
        audioAi.interactions.create(buildRequest(EGYPTIAN_VOICE_POLICY.SECONDARY_TTS_MODEL)),
        7000,
        "tts-egyptian-secondary"
      );
    }

    const audio = interaction.output_audio;
    if (!audio?.data) {
      return res.status(502).json({
        error: "No audio returned by Egyptian TTS.",
        fallbackToBrowserSpeech: true,
      });
    }

    const payload = {
      audioBase64: audio.data,
      mimeType: audio.mime_type || "audio/wav",
    };
    cacheTtsAudio(cacheKey, payload);

    res.json({
      ...payload,
      dialect: EGYPTIAN_VOICE_POLICY.LANGUAGE_CODE,
      persona: persona.id,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Egyptian TTS failed.";
    res.status(502).json({
      error: message,
      fallbackToBrowserSpeech: true,
    });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const distPath = path.resolve(__dirname, "dist");
  const isProd = process.env.NODE_ENV === "production" && fs.existsSync(distPath);

  if (isProd) {
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
