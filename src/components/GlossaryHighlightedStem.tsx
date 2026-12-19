import React, { useMemo } from 'react';
import { BookOpen } from 'lucide-react';
import { MathText } from './MathText';
import { findMatchingGlossaryTerms } from '../data/bilingualGlossary';

interface GlossaryHighlightedStemProps {
  text: string;
  offlineOnlyMode?: boolean;
  className?: string;
  showHintTag?: boolean;
}

/**
 * Renders an English exam stem in strict LTR with KaTeX math parsing and
 * clickable dashed-underlined glossary chips (English term -> Egyptian Arabic popover).
 */
export const GlossaryHighlightedStem: React.FC<GlossaryHighlightedStemProps> = ({
  text,
  offlineOnlyMode = false,
  className = 'text-base md:text-lg font-medium text-slate-900',
  showHintTag = true,
}) => {
  const matchedCount = useMemo(() => findMatchingGlossaryTerms(text).length, [text]);

  return (
    <div className="space-y-1.5">
      <MathText
        text={text}
        dir="ltr"
        enableGlossary
        offlineOnlyMode={offlineOnlyMode}
        className={className}
      />
      {showHintTag && matchedCount > 0 && (
        <div className="flex items-center gap-1.5 text-[11px] text-sky-700" dir="rtl">
          <BookOpen className="h-3.5 w-3.5 shrink-0" />
          <span>
            اضغط على أي كلمة تحتها خط متقطع (<span dir="ltr" className="inline-block font-semibold">English Term</span>) لمعرفة معناها بالمصري فوراً.
          </span>
        </div>
      )}
    </div>
  );
};
