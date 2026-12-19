import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  GitBranch,
  Layers,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  MasteryStatus,
  PrereqId,
  SkillId,
  StudentProfile,
  UnitId,
} from '../../types/math';
import {
  ERROR_CATEGORY_LABELS,
  PREREQUISITES,
  SKILLS,
  UNITS,
  getPrereqById,
  getSkillById,
} from '../../data/knowledgeGraph';
import { ALL_MODELS, getQuestionsBySkill } from '../../data/models';
import { MathBlock, MathText } from '../MathText';

interface DependencyTreeViewProps {
  profile: StudentProfile;
  onLaunchRescueLab: (skillId: SkillId) => void;
  onOpenModelInBank: (modelNumber: number) => void;
}

function getStatusTone(status: MasteryStatus) {
  switch (status) {
    case 'mastered':
      return {
        chip: 'border-emerald-200 bg-emerald-50 text-emerald-800',
        dot: 'bg-emerald-600',
        label: 'متقنة ✓',
      };
    case 'fragile':
      return {
        chip: 'border-amber-200 bg-amber-50 text-amber-800',
        dot: 'bg-amber-500',
        label: 'قيد التثبيت ↗',
      };
    case 'rescue':
      return {
        chip: 'border-sky-200 bg-sky-50 text-sky-900',
        dot: 'bg-sky-600',
        label: 'بنقوّيها 💪',
      };
    default:
      return {
        chip: 'border-slate-200 bg-slate-50 text-slate-600',
        dot: 'bg-slate-400',
        label: 'غير مختبرة',
      };
  }
}

export const DependencyTreeView: React.FC<DependencyTreeViewProps> = ({
  profile,
  onLaunchRescueLab,
  onOpenModelInBank,
}) => {
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>('all');
  const [selectedSkillId, setSelectedSkillId] = useState<SkillId | null>('U2.S5');
  const [selectedPrereqId, setSelectedPrereqId] = useState<PrereqId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const visibleSkills = useMemo(
    () => SKILLS.filter((s) => unitFilter === 'all' || s.unitId === unitFilter),
    [unitFilter]
  );

  const activeSkill = selectedSkillId ? getSkillById(selectedSkillId) : null;
  const activePrereq = selectedPrereqId ? getPrereqById(selectedPrereqId) : null;

  // Highlighted dependencies
  const linkedPrereqIds = useMemo<Set<PrereqId>>(() => {
    if (activeSkill) return new Set(activeSkill.prereqIds);
    if (activePrereq) return new Set([activePrereq.id]);
    return new Set();
  }, [activeSkill, activePrereq]);

  const linkedSkillIds = useMemo<Set<SkillId>>(() => {
    if (activeSkill) return new Set([activeSkill.id]);
    if (activePrereq) {
      return new Set(SKILLS.filter((s) => s.prereqIds.includes(activePrereq.id)).map((s) => s.id));
    }
    return new Set();
  }, [activeSkill, activePrereq]);

  const linkedModelNumbers = useMemo<Set<number>>(() => {
    const nums = new Set<number>();
    linkedSkillIds.forEach((sid) => {
      getQuestionsBySkill(sid).forEach((q) => nums.add(q.modelNumber));
    });
    return nums;
  }, [linkedSkillIds]);

  const activeSkillQuestions = useMemo(
    () => (activeSkill ? getQuestionsBySkill(activeSkill.id) : []),
    [activeSkill]
  );

  const activeSkillErrors = useMemo(
    () =>
      activeSkill
        ? profile.errorLog.filter((e) => e.skillId === activeSkill.id).slice(0, 6)
        : [],
    [activeSkill, profile.errorLog]
  );

  const handleSelectSkill = (id: SkillId) => {
    setSelectedSkillId(id);
    setSelectedPrereqId(null);
    setDrawerOpen(true);
  };

  const handleSelectPrereq = (id: PrereqId) => {
    setSelectedPrereqId(id);
    setSelectedSkillId(null);
    setDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-sky-700">
            <GitBranch className="h-4 w-4" />
            <span>خريطة ترابط المنهج التفاعلية (Knowledge Dependency Graph)</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900">
            كيف ترتبط الأساسيات (P1–P8) بالـ 16 مهارة والـ 8 نماذج الرسمية؟
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            اضغط على أي مهارة أو أساس لتظليل السلسلة المرتبطة بها وفتح لوحة التفاصيل والمختبر المباشر
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'U1', 'U2', 'U3', 'U4'] as const).map((uid) => (
            <button
              key={uid}
              type="button"
              onClick={() => setUnitFilter(uid)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                unitFilter === uid
                  ? 'border-slate-900 bg-slate-900 !text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {uid === 'all' ? 'الكل' : uid}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Dependency Map */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Column 1: Foundation Prerequisites (P1-P8) */}
        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <Layers className="h-4 w-4 text-amber-600" />
              <span>1. الأساسيات التراكمية (P1–P8)</span>
            </div>
          </div>
          <div className="space-y-2">
            {PREREQUISITES.map((pr) => {
              const prog = profile.prereqProgress[pr.id];
              const tone = getStatusTone(prog.status);
              const isHighlighted = linkedPrereqIds.has(pr.id);
              const isSelected = selectedPrereqId === pr.id;
              return (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => handleSelectPrereq(pr.id)}
                  className={`w-full rounded-lg border p-3 text-right transition cursor-pointer ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 !text-white'
                      : isHighlighted
                        ? 'border-sky-400 bg-sky-50/70 text-slate-900 ring-1 ring-sky-300'
                        : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-xs font-bold">{pr.id}</span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                        isSelected ? 'border-slate-700 bg-slate-800 text-slate-200' : tone.chip
                      }`}
                    >
                      {tone.label}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-bold leading-snug">{pr.titleAr}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 2: 16 Prep 3 Skills */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <span className="text-xs font-bold text-slate-900">
              2. مهارات منهج تالتة إعدادي ({visibleSkills.length} مهارة)
            </span>
            <span className="text-[11px] text-slate-500">
              ★ = سؤال مقالي مضمون (3 درجات)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {visibleSkills.map((sk) => {
              const prog = profile.skillProgress[sk.id];
              const tone = getStatusTone(prog.status);
              const isHighlighted = linkedSkillIds.has(sk.id);
              const isSelected = selectedSkillId === sk.id;
              return (
                <button
                  key={sk.id}
                  type="button"
                  onClick={() => handleSelectSkill(sk.id)}
                  className={`rounded-lg border p-3.5 text-right transition cursor-pointer ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 !text-white'
                      : isHighlighted
                        ? 'border-sky-400 bg-sky-50/70 text-slate-900 ring-1 ring-sky-300'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-num text-xs font-bold">{sk.id}</span>
                      {sk.isGuaranteedExamQ && (
                        <span className={isSelected ? 'text-amber-300 text-xs' : 'text-emerald-600 text-xs'}>
                          ★
                        </span>
                      )}
                    </div>
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                        isSelected ? 'border-slate-700 bg-slate-800 text-slate-200' : tone.chip
                      }`}
                    >
                      {tone.label}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-bold leading-snug">{sk.titleAr}</div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] opacity-80">
                    <span>
                      تعتمد على: <span dir="ltr" className="inline-block font-mono-num">{sk.prereqIds.join(' + ')}</span>
                    </span>
                    <span>
                      <span dir="ltr" className="inline-block font-mono-num">{prog.unhintedCorrectStreak}/3</span> تثبيت
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 3: Official 8 Models */}
        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <BookOpen className="h-4 w-4 text-emerald-700" />
              <span>3. النماذج الرسمية (1–8)</span>
            </div>
          </div>

          <div className="space-y-2">
            {ALL_MODELS.map((m) => {
              const isLinked = linkedModelNumbers.has(m.modelNumber);
              const countInModel = activeSkill
                ? m.questions.filter((q) => q.skillId === activeSkill.id).length
                : 0;
              return (
                <button
                  key={m.modelNumber}
                  type="button"
                  onClick={() => onOpenModelInBank(m.modelNumber)}
                  className={`w-full rounded-lg border p-3 text-right transition cursor-pointer ${
                    isLinked
                      ? 'border-emerald-400 bg-emerald-50/70 text-slate-900'
                      : 'border-slate-200 bg-slate-50/50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{m.titleAr}</span>
                    {isLinked && (
                      <span className="text-[11px] font-bold text-emerald-800">
                        {countInModel > 0 ? (
                          <>
                            <span dir="ltr" className="inline-block font-mono-num">{countInModel}</span> سؤال
                          </>
                        ) : (
                          'مرتبط ✓'
                        )}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    17 سؤال · 30 درجة · اضغط للاستعراض
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Slide-Over Detail Drawer */}
      {drawerOpen && (activeSkill || activePrereq) && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]">
          <div className="relative h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="font-mono-num text-xs font-bold text-sky-700">
                  {activeSkill ? `${activeSkill.id} · ${UNITS[activeSkill.unitId].titleEn}` : activePrereq?.id}
                </span>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  {activeSkill ? activeSkill.titleAr : activePrereq?.titleAr}
                </h2>
                <p dir="ltr" className="text-xs text-slate-500">
                  {activeSkill ? activeSkill.titleEn : activePrereq?.titleEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeSkill && (
              <>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
                  <div className="text-xs font-bold text-slate-700">القانون الذهبي للمهارة:</div>
                  <MathBlock latex={activeSkill.keyFormulaLatex} />
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-900">الأساسيات المطلوبة قبلها:</div>
                  <div className="flex flex-wrap gap-2">
                    {activeSkill.prereqIds.map((pid) => {
                      const pr = getPrereqById(pid);
                      const tone = getStatusTone(profile.prereqProgress[pid].status);
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => handleSelectPrereq(pid)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${tone.chip}`}
                        >
                          {pr.id}: {pr.titleAr} ({tone.label})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-6 text-amber-950">
                  <strong className="font-bold">فخ الامتحان المتكرر: </strong>
                  <MathText text={activeSkill.examTrapAr} inline />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                    <span>الأسئلة الرسمية المرتبطة في الـ 8 نماذج ({activeSkillQuestions.length} سؤال)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeSkillQuestions.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setDrawerOpen(false);
                          onOpenModelInBank(q.modelNumber);
                        }}
                        className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800 hover:border-slate-900 cursor-pointer"
                      >
                        <span dir="ltr" className="inline-block font-mono-num">M{q.modelNumber}·Q{q.questionNumber}</span> ({q.marks}M)
                      </button>
                    ))}
                  </div>
                </div>

                {activeSkillErrors.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-900">سجل الملاحظات الأخيرة على هذه المهارة:</div>
                    <div className="space-y-1.5">
                      {activeSkillErrors.map((err) => (
                        <div
                          key={err.id}
                          className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                        >
                          <span className="font-semibold text-slate-800">
                            {ERROR_CATEGORY_LABELS[err.errorCategory].ar}
                          </span>
                          <span className="font-mono-num text-[11px] text-slate-500">
                            {err.timeSpentSec}s
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onLaunchRescueLab(activeSkill.id);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 cursor-pointer"
                >
                  <FlaskConical className="h-4 w-4" />
                  <span>افتح مختبر الإنقاذ لهذه المهارة</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </>
            )}

            {activePrereq && (
              <>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
                  <div className="text-xs font-bold text-slate-700">القاعدة التأسيسية المختصرة:</div>
                  <MathBlock latex={activePrereq.quickRuleLatex} />
                </div>
                <MathText
                  text={activePrereq.egyptianSummary}
                  className="text-xs leading-6 text-slate-700"
                />

                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-900">
                    المهارات في المنهج التي تعتمد على {activePrereq.id}:
                  </div>
                  <div className="space-y-1.5">
                    {SKILLS.filter((s) => s.prereqIds.includes(activePrereq.id)).map((sk) => (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => handleSelectSkill(sk.id)}
                        className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 hover:border-slate-400 cursor-pointer"
                      >
                        <span>
                          {sk.id} · {sk.titleAr}
                        </span>
                        <ShieldCheck className="h-4 w-4 text-sky-600" />
                      </button>
                    ))}
                  </div>
                </div>

                {SKILLS.find((s) => s.prereqIds.includes(activePrereq.id)) && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = SKILLS.find((s) => s.prereqIds.includes(activePrereq.id))!;
                      setDrawerOpen(false);
                      onLaunchRescueLab(target.id);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>تدرّب على هذا الأساس في المختبر التفاعلي</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
