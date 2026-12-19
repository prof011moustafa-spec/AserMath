export type UnitId = 'U1' | 'U2' | 'U3' | 'U4';

export type SkillId =
  | 'U1.S1'
  | 'U1.S2'
  | 'U1.S3'
  | 'U2.S1'
  | 'U2.S2'
  | 'U2.S3'
  | 'U2.S4'
  | 'U2.S5'
  | 'U2.S6'
  | 'U3.S1'
  | 'U3.S2'
  | 'U3.S3'
  | 'U3.S4'
  | 'U3.S5'
  | 'U4.S1'
  | 'U4.S2';

export type PrereqId = 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7' | 'P8';

export type LabId =
  | 'PowerDecoderLab'
  | 'AlgebraTilesFactorLab'
  | 'RationalDomainShieldLab'
  | 'ParabolaVertexLab'
  | 'SimilarityRadarLab'
  | 'DilationCanvasLab'
  | 'TrigRightTriangleLab'
  | 'SlopeCompassLab'
  | 'StatsDispersionLab';

export type ErrorCategory =
  | 'Conceptual'
  | 'RuleSelection'
  | 'Procedural'
  | 'AlgebraicManipulation'
  | 'Calculation'
  | 'EnglishComprehension'
  | 'VisualInterpretation'
  | 'Careless';

export type MasteryStatus = 'untested' | 'rescue' | 'fragile' | 'mastered';

export type QuestionType = 'mcq' | 'short' | 'extended';

export type DiagramSpec =
  | {
      kind: 'similar_right_triangles_pair';
      tri1: { vertices: [string, string, string]; sideLabel: string; rightAngleVertex: string };
      tri2: { vertices: [string, string, string]; legs: [string, string]; hyp: string; rightAngleVertex: string };
    }
  | {
      kind: 'right_triangle_trig';
      theme: 'navy' | 'light';
      vertices: [string, string, string];
      rightAngleAt: 'A' | 'B' | 'C';
      angleLabel?: { at: 'A' | 'B' | 'C'; text: string };
      sides: { opp?: string; adj?: string; hyp?: string; ab?: string; bc?: string; ac?: string };
      orientation?: 'left-acute' | 'bottom-right-acute' | 'top-right-angle' | 'isosceles-alt';
    }
  | {
      kind: 'bowtie_similarity';
      theme: 'navy' | 'light';
      topLeft: string;
      bottomLeft: string;
      center: string;
      topRight: string;
      bottomRight: string;
      parallelPair: 'vertical' | 'slanted';
      labels: {
        leftSide?: string;
        rightSide?: string;
        topLeftSeg?: string;
        bottomLeftSeg?: string;
        topRightSeg?: string;
        bottomRightSeg?: string;
      };
    }
  | {
      kind: 'overlapping_triangle_sas';
      top: string;
      leftBase: string;
      rightBase: string;
      leftMid: string;
      rightMid: string;
      labels: {
        topLeft: string;
        bottomLeft: string;
        topRight: string;
        bottomRight: string;
        innerSeg: string;
      };
    }
  | {
      kind: 'bisector_sas_triangles';
      vertices: { A: string; B: string; C: string; D: string; E: string };
      labels: { AB: string; BD: string; BE: string; EC: string; DE: string; AC: string };
    }
  | {
      kind: 'nested_right_altitude';
      top: string;
      left: string;
      foot: string;
      right: string;
      leftSeg: string;
      rightSeg: string;
    }
  | {
      kind: 'cevian_sas_triangle';
      top: string;
      left: string;
      mid: string;
      right: string;
      labels: { leftSide: string; rightSide: string; cevian: string; leftBase: string; rightBase: string };
    }
  | {
      kind: 'two_squares_similarity';
      sq1: { vertices: [string, string, string, string]; side: string };
      sq2: { vertices: [string, string, string, string] };
    }
  | {
      kind: 'two_rhombuses_similarity';
      r1: { vertices: [string, string, string, string]; angleLabel: string };
      r2: { vertices: [string, string, string, string]; angleLabel: string };
    }
  | {
      kind: 'parallelogram_coord';
      vertices: [string, string, string, string];
      knownText: string;
    }
  | {
      kind: 'parallelogram_similarity';
      labels: { leftSide: string; innerSeg: string; extSeg: string; extBase: string };
    }
  | {
      kind: 'dilation_nested_quad';
      labels: { totalLeft: string; topLeftPart: string; rightSide: string; innerRight: string };
    }
  | {
      kind: 'coord_line_slope_triangle';
      hyp: string;
      base: string;
      angleSymbol: string;
    }
  | {
      kind: 'coord_triangle_area';
      yTop: number;
      yLine: number;
      area: number;
    }
  | {
      kind: 'stem_and_leaf';
      keyText: string;
      rows: { stem: string; leaves: string[] }[];
    }
  | {
      kind: 'parabola_graph';
      exprLatex: string;
      a: number;
      b: number;
      c: number;
      xValues: number[];
      vertex: [number, number];
      showCurveInitially?: boolean;
      yMin?: number;
      yMax?: number;
    }
  | {
      kind: 'dilation_grid';
      vertices: { label: string; x: number; y: number }[];
      scaleFactor: number;
      showImageInitially?: boolean;
    }
  | {
      kind: 'frequency_table';
      row1Header: string;
      row2Header: string;
      values: number[];
      frequencies: number[];
      showTotal?: boolean;
    }
  | {
      kind: 'sd_raw_table';
      values: number[];
    };

export interface McqOption {
  id: 'a' | 'b' | 'c' | 'd';
  latex: string;
  diagnosticErrorType?: ErrorCategory;
  suspectedGapId?: PrereqId | SkillId;
  wrongExplanationAr?: string;
}

export interface SolutionStep {
  labelAr: string;
  mathLatex: string;
  egyptianAudio: string;
  interactiveCheck?: {
    promptAr: string;
    choices: string[];
    correctIndex: number;
  };
}

export interface Question {
  id: string;
  modelNumber: number;
  questionNumber: number;
  sectionTitle: string;
  marks: 1 | 2 | 3;
  type: QuestionType;
  unitId: UnitId;
  skillId: SkillId;
  prereqIds: PrereqId[];
  isGuaranteedWritten?: boolean;
  promptEn: string;
  displayMathLatex?: string;
  diagram?: DiagramSpec;
  options?: McqOption[];
  correctOptionId?: 'a' | 'b' | 'c' | 'd';
  finalAnswerLatex: string;
  acceptedTextAnswers?: string[];
  egyptianQuestionBreakdown: string;
  hints: [string, string, string, string, string];
  solutionSteps: SolutionStep[];
  examTrapAr: string;
  verifiedByMathEngine: boolean;
  reviewFlag?: string;
}

export interface ModelExam {
  modelNumber: number;
  titleAr: string;
  titleEn: string;
  broadcastDate: string;
  totalMarks: number;
  questions: Question[];
}

export interface SkillDefinition {
  id: SkillId;
  unitId: UnitId;
  titleEn: string;
  titleAr: string;
  isGuaranteedExamQ?: boolean;
  prereqIds: PrereqId[];
  labId: LabId;
  examTrapAr: string;
  hookAr: string;
  keyFormulaLatex: string;
}

export interface PrereqDefinition {
  id: PrereqId;
  titleEn: string;
  titleAr: string;
  labId: LabId;
  quickRuleLatex: string;
  egyptianSummary: string;
  probeQuestion: {
    promptEn: string;
    options: { id: 'a' | 'b' | 'c' | 'd'; latex: string }[];
    correctId: 'a' | 'b' | 'c' | 'd';
    explanationAr: string;
  };
}

export interface SkillProgress {
  skillId: SkillId;
  status: MasteryStatus;
  unhintedCorrectStreak: number;
  consecutiveFailures: number;
  totalAttempts: number;
  totalCorrect: number;
  avgTimeSec: number;
  lastPracticedAt?: string;
  nextReviewAt?: string;
  reviewIntervalDays: 0 | 1 | 3 | 7;
  prereqFallbackTriggered: boolean;
}

export interface PrereqProgress {
  prereqId: PrereqId;
  status: MasteryStatus;
  attempts: number;
  correct: number;
}

export interface ErrorLogEntry {
  id: string;
  timestamp: string;
  questionId: string;
  skillId: SkillId;
  prereqId?: PrereqId;
  errorCategory: ErrorCategory;
  timeSpentSec: number;
  noteAr?: string;
}

export interface ExamAttempt {
  id: string;
  modelNumber: number;
  completedAt: string;
  score: number;
  totalMarks: number;
  durationSec: number;
  wrongQuestionIds: string[];
  errorCounts: Partial<Record<ErrorCategory, number>>;
}

export interface RescuePlan {
  skillId: SkillId;
  missionTitle: string;
  diagnosisNote: string;
  labPrompt: string;
  steps: { phase: string; title: string; action: string }[];
  examTrap: string;
  spokenIntro: string;
  generatedAt: string;
  source: 'ai' | 'deterministic';
}

export interface StudentProfile {
  name: string;
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  totalPracticeMinutes: number;
  diagnosticCompleted: boolean;
  offlineOnlyMode: boolean;
  skillProgress: Record<SkillId, SkillProgress>;
  prereqProgress: Record<PrereqId, PrereqProgress>;
  errorLog: ErrorLogEntry[];
  examAttempts: ExamAttempt[];
  activeRescuePlans: Partial<Record<SkillId, RescuePlan>>;
  completedBadges: string[];
}

export type AppView =
  | 'dashboard'
  | 'diagnostic'
  | 'labs'
  | 'bank'
  | 'tree'
  | 'parent';
