import { ModelExam, Question, SkillId, UnitId } from '../../types/math';
import { MODEL_1 } from './model1';
import { MODEL_2 } from './model2';
import { MODEL_3 } from './model3';
import { MODEL_4 } from './model4';
import { MODEL_5 } from './model5';
import { MODEL_6 } from './model6';
import { MODEL_7 } from './model7';
import { MODEL_8 } from './model8';

export const ALL_MODELS: ModelExam[] = [
  MODEL_1,
  MODEL_2,
  MODEL_3,
  MODEL_4,
  MODEL_5,
  MODEL_6,
  MODEL_7,
  MODEL_8,
];

export const ALL_QUESTIONS: Question[] = ALL_MODELS.flatMap((m) => m.questions);

export function getModelByNumber(num: number): ModelExam {
  return ALL_MODELS.find((m) => m.modelNumber === num) || MODEL_1;
}

export function getQuestionById(id: string): Question | undefined {
  return ALL_QUESTIONS.find((q) => q.id === id);
}

export function getQuestionsBySkill(skillId: SkillId): Question[] {
  return ALL_QUESTIONS.filter((q) => q.skillId === skillId);
}

export function getQuestionsByUnit(unitId: UnitId): Question[] {
  return ALL_QUESTIONS.filter((q) => q.unitId === unitId);
}
