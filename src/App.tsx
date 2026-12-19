import React, { useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  Flame,
  FlaskConical,
  GitBranch,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  Menu,
  RotateCcw,
  Shield,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AppView,
  ErrorCategory,
  ExamAttempt,
  PrereqId,
  RescuePlan,
  SkillId,
  StudentProfile,
} from './types/math';
import {
  loadProfile,
  recordExamAttempt,
  recordPrereqAttempt,
  recordSkillAttempt,
  saveProfile,
  saveRescuePlan,
} from './engine/studentStore';
import { PlaybackRate, VoiceState, voiceEngine } from './services/voiceEngine';
import { EGYPTIAN_VOICE_PERSONAS } from './config/egyptianVoicePolicy';
import { DashboardView } from './components/views/DashboardView';
import { DiagnosticView } from './components/views/DiagnosticView';
import { ModelsBankView } from './components/views/ModelsBankView';
import { DependencyTreeView } from './components/views/DependencyTreeView';
import { ParentDashboardView } from './components/views/ParentDashboardView';
import { LabsHub } from './components/labs/LabsHub';
import { MathText } from './components/MathText';

const NAV_ITEMS: { id: Exclude<AppView, 'parent'>; labelAr: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', labelAr: 'الرئيسية', icon: LayoutDashboard },
  { id: 'diagnostic', labelAr: 'الفحص التشخيصي', icon: Activity },
  { id: 'labs', labelAr: 'المختبرات والإنقاذ', icon: FlaskConical },
  { id: 'bank', labelAr: 'الـ 8 نماذج (136س)', icon: BookOpen },
  { id: 'tree', labelAr: 'خريطة المنهج', icon: GitBranch },
];

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(() => loadProfile());
  const [view, setView] = useState<AppView>('dashboard');
  const [activeLabSkill, setActiveLabSkill] = useState<SkillId>('U4.S2');
  const [bankModelNum, setBankModelNum] = useState<number>(1);
  const [bankInitialMode, setBankInitialMode] = useState<'learn' | 'practice' | 'exam'>('learn');
  const [voiceState, setVoiceState] = useState<VoiceState>(() => voiceEngine.getState());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    return voiceEngine.subscribe(setVoiceState);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setMobileMenuOpen(false);
  }, [view]);

  const handleRecordAttempt = (input: {
    questionId: string;
    skillId: SkillId;
    correct: boolean;
    usedHint: boolean;
    timeSpentSec: number;
    errorCategory?: ErrorCategory;
    prereqId?: PrereqId;
  }) => {
    setProfile((prev) => recordSkillAttempt(prev, input));
  };

  const handleRecordPrereqAttempt = (prereqId: PrereqId, correct: boolean) => {
    setProfile((prev) => recordPrereqAttempt(prev, prereqId, correct));
  };

  const handleExamComplete = (attempt: ExamAttempt) => {
    setProfile((prev) => recordExamAttempt(prev, attempt));
  };

  const handleSaveRescuePlan = (plan: RescuePlan) => {
    setProfile((prev) => saveRescuePlan(prev, plan));
  };

  const handleCompleteDiagnostic = () => {
    setProfile((prev) => {
      const next = { ...prev, diagnosticCompleted: true };
      saveProfile(next);
      return next;
    });
  };

  const handleLaunchRescueLab = (skillId: SkillId) => {
    setActiveLabSkill(skillId);
    setView('labs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchModelExam = (modelNumber: number) => {
    setBankModelNum(modelNumber);
    setBankInitialMode('learn');
    setView('bank');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cycleRate = () => {
    const order: PlaybackRate[] = [0.85, 1, 1.15];
    const next = order[(order.indexOf(voiceState.rate) + 1) % order.length];
    voiceEngine.setRate(next);
  };

  const isParentView = view === 'parent';

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-24">
      {/* Sticky 3-Zone Top Navigation Bar */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => setView('dashboard')}
            className="flex shrink-0 items-center gap-2.5 text-right cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900">
                طريقك للامتياز
              </div>
              <div dir="ltr" className="text-[11px] font-semibold text-slate-500">
                Prep 3 Math · 30/30 Adaptive Tutor
              </div>
            </div>
          </button>

          {/* Zone 2: Desktop Navigation Tabs (wrapping cleanly, never clipping) */}
          <nav className="hidden md:flex flex-wrap items-center justify-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.labelAr}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Student/Parent Mode Switcher + XP & Mobile Menu Button */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold xl:flex">
              <span dir="ltr" className="font-mono-num text-amber-700">{profile.xp} XP</span>
              <span className="text-slate-300">|</span>
              <span className="inline-flex items-center gap-1 font-mono-num text-orange-600">
                <Flame className="h-3.5 w-3.5" />
                {profile.streakDays}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setView(isParentView ? 'dashboard' : 'parent')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 sm:px-3 py-2 text-xs font-bold transition cursor-pointer ${
                isParentView
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>{isParentView ? 'واجهة الطالب' : 'لوحة ولي الأمر'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="قائمة التنقل"
              aria-expanded={mobileMenuOpen}
              className="inline-flex md:hidden items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Collapsible Navigation Drawer (< 768px) */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-slate-200 bg-white px-4 py-3">
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.labelAr}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {view === 'dashboard' && (
          <DashboardView
            profile={profile}
            onNavigate={setView}
            onLaunchRescueLab={handleLaunchRescueLab}
            onLaunchModelExam={handleLaunchModelExam}
            onRecordAttempt={handleRecordAttempt}
          />
        )}

        {view === 'diagnostic' && (
          <DiagnosticView
            profile={profile}
            onRecordAttempt={handleRecordAttempt}
            onRecordPrereqAttempt={handleRecordPrereqAttempt}
            onCompleteDiagnostic={handleCompleteDiagnostic}
            onLaunchRescueLab={handleLaunchRescueLab}
          />
        )}

        {view === 'labs' && (
          <LabsHub
            key={activeLabSkill}
            profile={profile}
            initialSkillId={activeLabSkill}
            onAttempt={handleRecordAttempt}
            onPrereqAttempt={handleRecordPrereqAttempt}
            onSaveRescuePlan={handleSaveRescuePlan}
          />
        )}

        {view === 'bank' && (
          <ModelsBankView
            profile={profile}
            initialModelNumber={bankModelNum}
            initialMode={bankInitialMode}
            onRecordAttempt={handleRecordAttempt}
            onExamComplete={handleExamComplete}
            onLaunchRescueLab={handleLaunchRescueLab}
          />
        )}

        {view === 'tree' && (
          <DependencyTreeView
            profile={profile}
            onLaunchRescueLab={handleLaunchRescueLab}
            onOpenModelInBank={handleLaunchModelExam}
          />
        )}

        {view === 'parent' && (
          <ParentDashboardView
            profile={profile}
            onUpdateProfile={setProfile}
            onLaunchRescueLab={handleLaunchRescueLab}
          />
        )}
      </main>

      {/* Docked Synchronized Egyptian Voice Subtitles & Controls Bar */}
      <div className="no-print fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-xs shadow-lg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                voiceState.isPlaying
                  ? 'bg-sky-600 text-white'
                  : voiceState.isLoading
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-600'
              }`}
            >
              {voiceState.isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : voiceState.isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-bold text-slate-900">
                {voiceState.subtitle ? (
                  <MathText text={voiceState.subtitle} inline />
                ) : (
                  'المعلم الصوتي المصري جاهز — اضغط على أي زر «اسمع الشرح» في النماذج أو المختبرات'
                )}
              </div>
              <div className="text-[10px] font-semibold text-slate-500">
                {voiceState.isLoading
                  ? 'جارٍ تحضير صوت المعلم باللهجة المصرية القاهرية...'
                  : voiceState.isPlaying
                    ? voiceState.source === 'egyptian-ai'
                      ? `${EGYPTIAN_VOICE_PERSONAS[voiceState.persona].labelAr} • لهجة مصرية أصيلة`
                      : voiceState.source === 'browser-eg'
                        ? 'صوت مصري محلي (ar-EG)'
                        : 'صوت المتصفح العربي الاحتياطي'
                    : voiceState.fallbackNotice
                      ? voiceState.fallbackNotice
                      : profile.offlineOnlyMode
                        ? 'وضع الصوت المحلي (بدون إنترنت)'
                        : `${EGYPTIAN_VOICE_PERSONAS[voiceState.persona].labelAr} • لهجة مصرية متزامنة مع النص`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => voiceEngine.togglePersona(profile.offlineOnlyMode)}
              className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-100 cursor-pointer"
              title="تبديل صوت المعلم المصري (أستاذ مصري / مس مصرية)"
            >
              <span>{EGYPTIAN_VOICE_PERSONAS[voiceState.persona].shortLabelAr}</span>
            </button>

            <button
              type="button"
              disabled={!voiceState.lastText}
              onClick={() => void voiceEngine.replay(profile.offlineOnlyMode)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              title="إعادة الاستماع"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">إعادة</span>
            </button>

            <button
              type="button"
              onClick={cycleRate}
              className="font-mono-num rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              title="سرعة الصوت"
            >
              {voiceState.rate}x
            </button>

            <button
              type="button"
              onClick={() => voiceEngine.toggleMute()}
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                voiceState.isMuted
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {voiceState.isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{voiceState.isMuted ? 'مكتوم' : 'كتم'}</span>
            </button>

            {(voiceState.isPlaying || voiceState.isLoading) && (
              <button
                type="button"
                onClick={() => voiceEngine.stop(true)}
                className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" />
                <span>إيقاف</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
