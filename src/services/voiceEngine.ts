import {
  EGYPTIAN_VOICE_POLICY,
  EgyptianVoicePersonaId,
  resolveEgyptianPersona,
  sanitizeForEgyptianTTS,
  selectBestEgyptianBrowserVoice,
} from '../config/egyptianVoicePolicy';

export type PlaybackRate = 0.85 | 1 | 1.15;

export interface VoiceState {
  isPlaying: boolean;
  isLoading: boolean;
  isMuted: boolean;
  rate: PlaybackRate;
  persona: EgyptianVoicePersonaId;
  subtitle: string;
  source: 'egyptian-ai' | 'browser-eg' | 'browser-ar' | 'idle';
  fallbackNotice: string;
  lastText: string;
}

type Listener = (state: VoiceState) => void;

const PERSONA_STORAGE_KEY = 'prep3_egyptian_voice_persona_v1';

function loadSavedPersona(): EgyptianVoicePersonaId {
  if (typeof window === 'undefined') return EGYPTIAN_VOICE_POLICY.DEFAULT_PERSONA;
  try {
    const saved = window.localStorage.getItem(PERSONA_STORAGE_KEY);
    return resolveEgyptianPersona(saved).id;
  } catch {
    return EGYPTIAN_VOICE_POLICY.DEFAULT_PERSONA;
  }
}

// Convert LaTeX / math expressions into clear, natural Cairo Egyptian Arabic + English math terms
export function normalizeMathForSpeech(text: string): string {
  const mathNormalized = text
    .replace(/\$\$/g, ' ')
    .replace(/\$/g, ' ')
    .replace(/\\\(|\\\)|\\\[|\\\]/g, ' ')
    .replace(/`/g, '')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 على $2')
    .replace(/\\sqrt\{([^}]+)\}/g, 'الجذر التربيعي لـ $1')
    .replace(/\\mathbb\{R\}/g, 'R')
    .replace(/\\setminus/g, ' ما عدا ')
    .replace(/\\emptyset|\\varnothing/g, ' فاي ')
    .replace(/\\triangle/g, ' triangle ')
    .replace(/\\sim/g, ' يشابه ')
    .replace(/\\parallel/g, ' يوازي ')
    .replace(/\\perp/g, ' عمودي على ')
    .replace(/\\angle/g, ' زاوية ')
    .replace(/\\overline\{([^}]+)\}/g, '$1')
    .replace(/\\overleftrightarrow\{([^}]+)\}/g, 'الخط $1')
    .replace(/\\implies|\\Rightarrow/g, ' يبقى ')
    .replace(/\\times|\\cdot/g, ' في ')
    .replace(/\\div/g, ' على ')
    .replace(/\\neq/g, ' مبيساويش ')
    .replace(/\\le|\\leq/g, ' أصغر من أو يساوي ')
    .replace(/\\ge|\\geq/g, ' أكبر من أو يساوي ')
    .replace(/\\cup/g, ' union ')
    .replace(/\\cap/g, ' intersection ')
    .replace(/\\notin/g, ' مش موجود في ')
    .replace(/\\in/g, ' بينتمي لـ ')
    .replace(/\\pm/g, ' موجب أو سالب ')
    .replace(/\\infty/g, ' ما لا نهاية ')
    .replace(/\\approx/g, ' تقريباً ')
    .replace(/\\theta/g, ' ثيتا ')
    .replace(/\\sigma/g, ' سيجما ')
    .replace(/\\bar\{x\}/g, ' x bar ')
    .replace(/\\sin/g, ' sin ')
    .replace(/\\cos/g, ' cos ')
    .replace(/\\tan/g, ' tan ')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\^\\circ/g, ' درجة ')
    .replace(/\^2/g, ' تربيع ')
    .replace(/\^3/g, ' تكعيب ')
    .replace(/\^\{([^}]+)\}/g, ' أس $1 ')
    .replace(/\^([0-9a-zA-Z]+)/g, ' أس $1 ')
    .replace(/\\{|\\}/g, ' ')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, ' ')
    .replace(/\s-\s/g, ' ناقص ');

  // Always run strict Egyptian TTS sanitizer (removes tatweel ـ, emojis, stray symbols)
  return sanitizeForEgyptianTTS(mathNormalized);
}

class VoiceEngine {
  private listeners = new Set<Listener>();
  private audioCache = new Map<string, string>();
  private currentAudio: HTMLAudioElement | null = null;
  private activeAbort: AbortController | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private state: VoiceState = {
    isPlaying: false,
    isLoading: false,
    isMuted: false,
    rate: 1,
    persona: loadSavedPersona(),
    subtitle: '',
    source: 'idle',
    fallbackNotice: '',
    lastText: '',
  };

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        try {
          this.cachedVoices = window.speechSynthesis.getVoices() || [];
        } catch {
          this.cachedVoices = [];
        }
      };
      loadVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    }
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn({ ...this.state });
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(partial: Partial<VoiceState>) {
    this.state = { ...this.state, ...partial };
    const snap = { ...this.state };
    this.listeners.forEach((fn) => fn(snap));
  }

  getState(): VoiceState {
    return { ...this.state };
  }

  setRate(rate: PlaybackRate) {
    this.emit({ rate });
    if (this.currentAudio) {
      this.currentAudio.playbackRate = rate;
    }
  }

  setPersona(persona: EgyptianVoicePersonaId) {
    const resolved = resolveEgyptianPersona(persona).id;
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(PERSONA_STORAGE_KEY, resolved);
      }
    } catch {
      // ignore storage errors
    }
    this.emit({ persona: resolved });
  }

  togglePersona(offlineOnlyMode = false) {
    const next: EgyptianVoicePersonaId =
      this.state.persona === 'teacher_male' ? 'teacher_female' : 'teacher_male';
    this.setPersona(next);
    if (this.state.isPlaying && this.state.lastText) {
      void this.speak(this.state.lastText, { offlineOnlyMode });
    }
  }

  toggleMute() {
    const nextMuted = !this.state.isMuted;
    if (nextMuted) {
      this.stop(true);
    }
    this.emit({ isMuted: nextMuted });
  }

  stop(keepSubtitle = false) {
    if (this.activeAbort) {
      this.activeAbort.abort();
      this.activeAbort = null;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    this.emit({
      isPlaying: false,
      isLoading: false,
      source: 'idle',
      fallbackNotice: keepSubtitle ? this.state.fallbackNotice : '',
      subtitle: keepSubtitle ? this.state.subtitle : '',
    });
  }

  async replay(offlineOnlyMode = false) {
    if (this.state.lastText) {
      await this.speak(this.state.lastText, { offlineOnlyMode });
    }
  }

  async speak(rawText: string, opts?: { offlineOnlyMode?: boolean }) {
    const cleaned = normalizeMathForSpeech(rawText);
    if (!cleaned) return;

    this.stop(false);
    this.emit({ subtitle: rawText, lastText: rawText, fallbackNotice: '' });

    if (this.state.isMuted) {
      return;
    }

    if (opts?.offlineOnlyMode) {
      this.speakWithBrowser(cleaned);
      return;
    }

    const cacheKey = `${this.state.persona}::${cleaned}`;
    const cachedUrl = this.audioCache.get(cacheKey);
    if (cachedUrl) {
      this.playAudioUrl(cachedUrl);
      return;
    }

    this.emit({ isLoading: true });
    const controller = new AbortController();
    this.activeAbort = controller;
    const timer = setTimeout(() => controller.abort(), 15500);
    try {
      const resp = await fetch('/api/tutor/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleaned, persona: this.state.persona }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        throw new Error('Egyptian TTS unavailable');
      }

      const data = (await resp.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) {
        throw new Error('Empty audio');
      }

      const mime = data.mimeType || 'audio/wav';
      const dataUrl = `data:${mime};base64,${data.audioBase64}`;
      this.audioCache.set(cacheKey, dataUrl);
      if (this.activeAbort === controller) {
        this.activeAbort = null;
      }
      this.playAudioUrl(dataUrl);
    } catch {
      if (controller.signal.aborted && this.activeAbort !== controller) {
        // Superseded by another speak() or stop() call
        return;
      }
      this.activeAbort = null;
      this.emit({ isLoading: false });
      this.speakWithBrowser(cleaned);
    } finally {
      clearTimeout(timer);
    }
  }

  private playAudioUrl(url: string) {
    try {
      const audio = new Audio(url);
      audio.playbackRate = this.state.rate;
      this.currentAudio = audio;
      audio.onplay = () => {
        this.emit({
          isLoading: false,
          isPlaying: true,
          source: 'egyptian-ai',
          fallbackNotice: '',
        });
      };
      audio.onended = () => {
        this.emit({ isPlaying: false, source: 'idle' });
      };
      audio.onerror = () => {
        this.emit({ isLoading: false, isPlaying: false, source: 'idle' });
      };
      void audio.play().catch(() => {
        this.emit({ isLoading: false, isPlaying: false, source: 'idle' });
      });
    } catch {
      this.emit({ isLoading: false, isPlaying: false, source: 'idle' });
    }
  }

  private speakWithBrowser(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.emit({
        isPlaying: false,
        isLoading: false,
        source: 'idle',
        fallbackNotice: 'النص معروض هنا — الصوت المصري يحتاج اتصالاً بالإنترنت.',
      });
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const voices = this.cachedVoices.length
        ? this.cachedVoices
        : window.speechSynthesis.getVoices();
      const { voice, isEgyptian } = selectBestEgyptianBrowserVoice(voices, this.state.persona);

      // STRICT EGYPTIAN POLICY: NEVER let an English/non-Arabic browser voice read Arabic text!
      if (!voice) {
        this.emit({
          isPlaying: false,
          isLoading: false,
          source: 'idle',
          fallbackNotice:
            'جهازك مفيهوش صوت عربي مصري محلي — شغّل الإنترنت عشان تسمع المعلم باللهجة المصرية القاهرية.',
        });
        return;
      }

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = EGYPTIAN_VOICE_POLICY.LANGUAGE_CODE;
      utter.rate = this.state.rate;
      utter.voice = voice;

      utter.onstart = () => {
        this.emit({
          isLoading: false,
          isPlaying: true,
          source: isEgyptian ? 'browser-eg' : 'browser-ar',
          fallbackNotice: isEgyptian
            ? ''
            : 'صوت المتصفح الاحتياطي (مفيش صوت مصري محلي على الجهاز)',
        });
      };
      utter.onend = () => {
        this.emit({ isPlaying: false, source: 'idle' });
      };
      utter.onerror = () => {
        this.emit({ isPlaying: false, isLoading: false, source: 'idle' });
      };
      window.speechSynthesis.speak(utter);
    } catch {
      this.emit({ isPlaying: false, isLoading: false, source: 'idle' });
    }
  }
}

export const voiceEngine = new VoiceEngine();
