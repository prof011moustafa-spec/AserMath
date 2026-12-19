import React, { useEffect, useMemo, useState } from 'react';
import katex from 'katex';
import { Volume2, X } from 'lucide-react';
import { BilingualGlossaryEntry, GLOSSARY_MATCHERS } from '../data/bilingualGlossary';
import { voiceEngine } from '../services/voiceEngine';

interface MathInlineProps {
  latex: string;
  className?: string;
}

export const MathInline: React.FC<MathInlineProps> = ({ latex, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: false,
        throwOnError: false,
        trust: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <span
      dir="ltr"
      className={`math-ltr inline-block align-baseline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface MathBlockProps {
  latex: string;
  className?: string;
}

export const MathBlock: React.FC<MathBlockProps> = ({ latex, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: true,
        throwOnError: false,
        trust: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <div
      dir="ltr"
      className={`math-block-ltr ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

// Build longest-first matcher regex from canonical bilingualGlossary.ts (terms + aliases)
const GLOSSARY_LOOKUP = new Map<string, BilingualGlossaryEntry>();
for (const m of GLOSSARY_MATCHERS) {
  GLOSSARY_LOOKUP.set(m.phrase.toLowerCase(), m.entry);
}

const GLOSSARY_REGEX = new RegExp(
  `(?<![a-zA-Z])(${GLOSSARY_MATCHERS.map((g) => g.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![a-zA-Z])`,
  'gi'
);

interface MathTextProps {
  text: string;
  dir?: 'rtl' | 'ltr';
  enableGlossary?: boolean;
  offlineOnlyMode?: boolean;
  inline?: boolean;
  className?: string;
}

type Segment =
  | { kind: 'text'; value: string }
  | { kind: 'inline-math'; value: string }
  | { kind: 'block-math'; value: string };

function tokenizeMath(input: string): Segment[] {
  const segments: Segment[] = [];
  const regex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$]+?\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: 'text', value: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('$$') || token.startsWith('\\[')) {
      segments.push({ kind: 'block-math', value: token.slice(2, -2).trim() });
    } else if (token.startsWith('\\(')) {
      segments.push({ kind: 'inline-math', value: token.slice(2, -2).trim() });
    } else {
      segments.push({ kind: 'inline-math', value: token.slice(1, -1).trim() });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < input.length) {
    segments.push({ kind: 'text', value: input.slice(lastIndex) });
  }
  return segments;
}

export const MathText: React.FC<MathTextProps> = ({
  text,
  dir = 'rtl',
  enableGlossary = false,
  offlineOnlyMode = false,
  inline = false,
  className = '',
}) => {
  const [activeTerm, setActiveTerm] = useState<BilingualGlossaryEntry | null>(null);
  const segments = useMemo(() => tokenizeMath(text || ''), [text]);

  useEffect(() => {
    setActiveTerm(null);
  }, [text]);

  const renderTextWithGlossary = (chunk: string, keyPrefix: string) => {
    if (!enableGlossary) {
      if (inline) return chunk.replace(/\n+/g, ' ');
      return chunk.split('\n').map((line, i, arr) => (
        <React.Fragment key={`${keyPrefix}-${i}`}>
          {line}
          {i < arr.length - 1 && <br />}
        </React.Fragment>
      ));
    }

    const parts: React.ReactNode[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    GLOSSARY_REGEX.lastIndex = 0;

    while ((m = GLOSSARY_REGEX.exec(chunk)) !== null) {
      if (m.index > last) {
        parts.push(<React.Fragment key={`${keyPrefix}-t-${last}`}>{chunk.slice(last, m.index)}</React.Fragment>);
      }
      const matched = m[0];
      const entry = GLOSSARY_LOOKUP.get(matched.toLowerCase());
      if (entry) {
        const isSelected = activeTerm?.term === entry.term;
        parts.push(
          <button
            key={`${keyPrefix}-g-${m.index}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveTerm((prev) => (prev?.term === entry.term ? null : entry));
            }}
            title="اضغط لمعرفة المعنى بالمصري (Tap for Egyptian Arabic meaning)"
            className={`inline border-b-2 border-dashed px-1 rounded-sm transition-colors cursor-pointer font-semibold ${
              isSelected
                ? 'border-sky-800 bg-sky-100 text-sky-950'
                : 'border-sky-600 bg-sky-50/70 text-sky-900 hover:bg-sky-100'
            }`}
          >
            {matched}
          </button>
        );
      } else {
        parts.push(matched);
      }
      last = GLOSSARY_REGEX.lastIndex;
    }

    if (last < chunk.length) {
      parts.push(<React.Fragment key={`${keyPrefix}-end`}>{chunk.slice(last)}</React.Fragment>);
    }

    return parts;
  };

  if (inline) {
    return (
      <span
        dir={dir}
        className={`${dir === 'ltr' ? 'exam-prompt-ltr text-left' : ''} ${className}`}
      >
        {segments.map((seg, idx) => {
          if (seg.kind === 'block-math' || seg.kind === 'inline-math') {
            return <MathInline key={idx} latex={seg.value} />;
          }
          return <React.Fragment key={idx}>{renderTextWithGlossary(seg.value, `s-${idx}`)}</React.Fragment>;
        })}
      </span>
    );
  }

  return (
    <div
      dir={dir}
      className={`relative leading-relaxed ${dir === 'ltr' ? 'exam-prompt-ltr text-left' : ''} ${className}`}
    >
      {segments.map((seg, idx) => {
        if (seg.kind === 'block-math') {
          return <MathBlock key={idx} latex={seg.value} />;
        }
        if (seg.kind === 'inline-math') {
          return <MathInline key={idx} latex={seg.value} />;
        }
        return <React.Fragment key={idx}>{renderTextWithGlossary(seg.value, `s-${idx}`)}</React.Fragment>;
      })}

      {activeTerm && (
        <div
          dir="rtl"
          role="dialog"
          aria-label={`تعريف ${activeTerm.term}`}
          className="relative z-50 mt-3 rounded-xl border-2 border-sky-500 bg-white p-4 text-right text-sm text-slate-900 shadow-2xl"
        >
          <div className="mb-2 flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                dir="ltr"
                className="inline-block rounded-md bg-sky-700 px-2.5 py-0.5 text-xs font-bold !text-white"
              >
                {activeTerm.term}
              </span>
              <span className="text-slate-300">·</span>
              <span className="font-bold text-slate-900">
                <MathText text={activeTerm.meaningAr} inline />
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTerm(null)}
              className="rounded-md border border-slate-200 bg-slate-50 p-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mb-2.5 text-xs leading-6 text-slate-700">
            <MathText text={activeTerm.egyptianExample} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            {activeTerm.formulaLatex ? (
              <div dir="ltr" className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-left">
                <MathInline latex={activeTerm.formulaLatex} />
              </div>
            ) : (
              <span className="text-[11px] font-semibold text-slate-400">Exam Key Phrase · مصطلح امتحاني مهم</span>
            )}
            <button
              type="button"
              onClick={() =>
                voiceEngine.speak(
                  `مصطلح ${activeTerm.term} معناه ${activeTerm.meaningAr}. ${activeTerm.egyptianExample}`,
                  { offlineOnlyMode }
                )
              }
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-800 hover:bg-sky-100 cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>اسمع بالمصري</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
