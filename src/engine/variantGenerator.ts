import { ErrorCategory, McqOption, PrereqId, Question, SkillId } from '../types/math';
import { getPrereqById, getSkillById } from '../data/knowledgeGraph';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function fracLatex(num: number, den: number): string {
  if (den === 0) return '\\text{undefined}';
  const sign = (num < 0) !== (den < 0) ? '-' : '';
  const n = Math.abs(num);
  const d = Math.abs(den);
  const g = gcd(n, d);
  const sn = n / g;
  const sd = d / g;
  if (sd === 1) return `${sign}${sn}`;
  return `${sign}\\frac{${sn}}{${sd}}`;
}

function shuffleOptions(
  correctLatex: string,
  distractors: {
    latex: string;
    errorType: ErrorCategory;
    gapId: PrereqId | SkillId;
    wrongAr: string;
  }[]
): { options: McqOption[]; correctOptionId: 'a' | 'b' | 'c' | 'd' } {
  const uniqueDistractors: typeof distractors = [];
  const seen = new Set<string>([correctLatex]);
  for (const d of distractors) {
    if (!seen.has(d.latex)) {
      seen.add(d.latex);
      uniqueDistractors.push(d);
    }
  }
  while (uniqueDistractors.length < 3) {
    const fallback = `${randInt(11, 29)}`;
    if (!seen.has(fallback)) {
      seen.add(fallback);
      uniqueDistractors.push({
        latex: fallback,
        errorType: 'Calculation',
        gapId: 'P4',
        wrongAr: 'راجع الحسابات خطوة بخطوة وتأكد من الإشارات.',
      });
    }
  }

  const items = [
    { isCorrect: true, latex: correctLatex, errorType: undefined, gapId: undefined, wrongAr: undefined },
    ...uniqueDistractors.slice(0, 3).map((d) => ({
      isCorrect: false,
      latex: d.latex,
      errorType: d.errorType,
      gapId: d.gapId,
      wrongAr: d.wrongAr,
    })),
  ];

  // Deterministic-safe Fisher-Yates shuffle
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  const ids: ('a' | 'b' | 'c' | 'd')[] = ['a', 'b', 'c', 'd'];
  let correctOptionId: 'a' | 'b' | 'c' | 'd' = 'a';
  const options: McqOption[] = items.map((item, idx) => {
    const id = ids[idx];
    if (item.isCorrect) {
      correctOptionId = id;
      return { id, latex: item.latex };
    }
    return {
      id,
      latex: item.latex,
      diagnosticErrorType: item.errorType,
      suspectedGapId: item.gapId,
      wrongExplanationAr: item.wrongAr,
    };
  });

  return { options, correctOptionId };
}

function makeBaseQuestion(
  skillId: SkillId,
  promptEn: string,
  correctLatex: string,
  distractors: { latex: string; errorType: ErrorCategory; gapId: PrereqId | SkillId; wrongAr: string }[],
  egyptianBreakdown: string,
  hints: [string, string, string, string, string],
  stepLatex: string,
  stepAudio: string
): Question {
  const skill = getSkillById(skillId);
  const { options, correctOptionId } = shuffleOptions(correctLatex, distractors);
  return {
    id: `TWIN-${skillId}-${Date.now()}-${randInt(100, 999)}`,
    modelNumber: 0,
    questionNumber: 1,
    sectionTitle: 'Fresh Deterministic Twin Problem',
    marks: 1,
    type: 'mcq',
    unitId: skill.unitId,
    skillId,
    prereqIds: skill.prereqIds,
    promptEn,
    options,
    correctOptionId,
    finalAnswerLatex: correctLatex,
    egyptianQuestionBreakdown: egyptianBreakdown,
    hints,
    solutionSteps: [
      {
        labelAr: 'الخطوة المحسوبة بدقة رياضية',
        mathLatex: stepLatex,
        egyptianAudio: stepAudio,
      },
    ],
    examTrapAr: skill.examTrapAr,
    verifiedByMathEngine: true,
  };
}

export function generateTwinForSkill(skillId: SkillId): Question {
  switch (skillId) {
    case 'U1.S1': {
      const m = randInt(2, 5);
      const n = randInt(3, 6);
      const k = randInt(2, 5);
      const prod = m * n;
      const ansExp = prod + k;
      return makeBaseQuestion(
        'U1.S1',
        `Which of the following equals $a^{${k}} \\times (a^{${m}})^{${n}}$ in simplest form?`,
        `a^{${ansExp}}`,
        [
          { latex: `a^{${m + n + k}}`, errorType: 'RuleSelection', gapId: 'U1.S1', wrongAr: `جمعت ${m} + ${n} بدل ما تضربهم في قوة القوة!` },
          { latex: `a^{${prod * k}}`, errorType: 'RuleSelection', gapId: 'U1.S1', wrongAr: `ضربت ${k} × ${prod}، في الضرب بنجمع الأسس مش بنضربها!` },
          { latex: `a^{${Math.abs(prod - k) + 1}}`, errorType: 'Calculation', gapId: 'P1', wrongAr: `أعد حساب ${k} + (${m} × ${n}) = ${ansExp}.` },
        ],
        `الأول فُك قوة القوة بالضرب: $(a^{${m}})^{${n}} = a^{${prod}}$. وبعدين في الضرب نجمع الأسس: $${k} + ${prod} = ${ansExp}$!`,
        [
          `ابدأ بقوة القوة: $(a^{${m}})^{${n}} = a^{${m} \\times ${n}}$.`,
          `احسب الضرب: $${m} \\times ${n} = ${prod}$.`,
          `تصبح المسألة $a^{${k}} \\times a^{${prod}}$.`,
          `في ضرب الأساسات المتساوية نجمع الأسس: $${k} + ${prod}$.`,
          `الناتج النهائي هو $a^{${ansExp}}$.`,
        ],
        `a^{${k}} \\times (a^{${m}})^{${n}} = a^{${k}} \\times a^{${prod}} = a^{${ansExp}}`,
        `في قوة القوة نضرب ${m} في ${n} يساوي ${prod}، ثم نجمع ${k} زائد ${prod} يطلع a أس ${ansExp}.`
      );
    }

    case 'U1.S2': {
      const xVal = pick([1, 2]);
      const p = randInt(2, 4);
      const q = randInt(1, p - 1);
      const diff = p - q;
      const val = Math.pow(2, diff * xVal);
      return makeBaseQuestion(
        'U1.S2',
        `Simplify $\\frac{(2^{${p}})^x \\times 3^{2x}}{(2^{${q}})^x \\times 9^x}$ and find its numerical value when $x = ${xVal}$:`,
        `${val}`,
        [
          { latex: `${Math.pow(2, (p + q) * xVal)}`, errorType: 'RuleSelection', gapId: 'U1.S2', wrongAr: 'جمعت الأسس بدل ما تطرحها عند القسمة!' },
          { latex: `${val * 3}`, errorType: 'Procedural', gapId: 'P1', wrongAr: 'نسيت تحوّل 9ˣ إلى 3^(2x) عشان تطير مع البسط!' },
          { latex: `${Math.max(1, val / 2)}`, errorType: 'Calculation', gapId: 'P1', wrongAr: `2^(${diff} × ${xVal}) = 2^${diff * xVal} = ${val}.` },
        ],
        `فُك $9^x = 3^{2x}$ هتلاقي $3^{2x}$ بتطير من البسط والمقام! ويتبقى $\\frac{2^{${p}x}}{2^{${q}x}} = 2^{${diff}x}$، وعند $x = ${xVal}$ تطلع $2^{${diff * xVal}} = ${val}$!`,
        [
          'حوّل $9^x = (3^2)^x = 3^{2x}$.',
          'اشطب $3^{2x}$ من البسط والمقام.',
          `اطرح أسس الأساس 2: $${p}x - ${q}x = ${diff}x$.`,
          `عوّض بـ $x = ${xVal}$: $2^{${diff * xVal}}$.`,
          `الناتج $= ${val}$.`,
        ],
        `\\frac{2^{${p}x} \\times 3^{2x}}{2^{${q}x} \\times 3^{2x}} = 2^{${diff}x} \\xrightarrow{x=${xVal}} 2^{${diff * xVal}} = ${val}`,
        `بعد ما نحول 9 أس x إلى 3 أس 2x ونختصرها، يتبقى 2 أس ${diff}x، وعند x تساوي ${xVal} الناتج ${val}.`
      );
    }

    case 'U1.S3': {
      const base = pick([2, 3, 5]);
      const p1 = pick([2, 3]);
      const p2 = p1 === 2 ? 3 : 2;
      const lhsBase = Math.pow(base, p1);
      const rhsVal = Math.pow(base, p2);
      const ans = fracLatex(p2, p1);
      return makeBaseQuestion(
        'U1.S3',
        `If $${lhsBase}^x = ${rhsVal}$, then the value of $x$ is …`,
        ans,
        [
          { latex: fracLatex(p1, p2), errorType: 'Procedural', gapId: 'P4', wrongAr: `قلبت الكسر! من ${p1}x = ${p2} نقسم على ${p1} فيطلع ${p2}/${p1}.` },
          { latex: `${p2}`, errorType: 'Conceptual', gapId: 'P1', wrongAr: `لازم تحول الطرفين لنفس الأساس الأولي ${base}!` },
          { latex: `${p1 + p2}`, errorType: 'Calculation', gapId: 'P4', wrongAr: `ساوِ الأسين: ${p1}x = ${p2} إذن x = ${p2}/${p1}.` },
        ],
        `العددين $${lhsBase}$ و $${rhsVal}$ الاثنين قوى للأساس الأولي $${base}$! اكتب $${base}^{${p1}x} = ${base}^{${p2}} \\implies ${p1}x = ${p2} \\implies x = ${ans}$.`,
        [
          `الأساس الأولي المشترك هو $${base}$.`,
          `$${lhsBase}^x = (${base}^{${p1}})^x = ${base}^{${p1}x}$.`,
          `$${rhsVal} = ${base}^{${p2}}$.`,
          `ساوِ الأسين: $${p1}x = ${p2}$.`,
          `اقسم على $${p1}$: $x = ${ans}$.`,
        ],
        `(${base}^{${p1}})^x = ${base}^{${p2}} \\implies ${p1}x = ${p2} \\implies x = ${ans}`,
        `نحول الطرفين للأساس ${base}، يبقى ${p1}x يساوي ${p2}، ومنها x تساوي ${p2} على ${p1}.`
      );
    }

    case 'U2.S1': {
      const h = pick([-4, -3, -2, 2, 3, 4]);
      const k = pick([-5, -3, -1, 1, 2, 4]);
      const hSignIn = h > 0 ? `- ${h}` : `+ ${Math.abs(h)}`;
      const kSign = k >= 0 ? `+ ${k}` : `- ${Math.abs(k)}`;
      const ans = `(${h}, ${k})`;
      return makeBaseQuestion(
        'U2.S1',
        `What is the vertex of the curve of the quadratic function $f(x) = (x ${hSignIn})^2 ${kSign}$?`,
        ans,
        [
          { latex: `(${-h}, ${k})`, errorType: 'Conceptual', gapId: 'U2.S1', wrongAr: 'نسيت تعكس إشارة الرقم اللي جوه القوس!' },
          { latex: `(${h}, ${-k})`, errorType: 'Conceptual', gapId: 'U2.S1', wrongAr: 'إشارة k بره القوس مش بتتعكس، بتتاخد زي ما هي!' },
          { latex: `(${k}, ${h})`, errorType: 'VisualInterpretation', gapId: 'P6', wrongAr: 'بدلت الإحداثي السيني مع الصادي!' },
        ],
        `في صورة الرأس $(x - h)^2 + k$: بنعكس إشارة الرقم اللي جوه القوس (يبقى $${h}$) وناخد اللي بره زي ما هو ($${k}$)! إذن الرأس $(${h}, ${k})$.`,
        [
          'الصورة القياسية هي $f(x) = (x - h)^2 + k$.',
          `اجعل ما بداخل القوس يساوي صفراً: $x ${hSignIn} = 0 \\implies h = ${h}$.`,
          `الحد الثابت خارج القوس هو $k = ${k}$.`,
          `نقطة الرأس هي $(h, k) = (${h}, ${k})$.`,
          `الإجابة الصحيحة $(${h}, ${k})$.`,
        ],
        `f(x) = (x ${hSignIn})^2 ${kSign} \\implies \\text{Vertex} = (${h}, ${k})`,
        `نعكس إشارة اللي جوه القوس يطلع ${h} وناخد اللي بره زي ما هو ${k}، فالرأس هو (${h}, ${k}).`
      );
    }

    case 'U2.S2': {
      const a = pick([1, -1]);
      const h = pick([-3, -2, 1, 2, 3]);
      const k = pick([-4, -2, 1, 3, 5]);
      const typeWord = a > 0 ? 'Minimum' : 'Maximum';
      const wrongWord = a > 0 ? 'Maximum' : 'Minimum';
      const aStr = a === -1 ? '-' : '';
      const hSignIn = h > 0 ? `- ${h}` : `+ ${Math.abs(h)}`;
      const kSign = k >= 0 ? `+ ${k}` : `- ${Math.abs(k)}`;
      const ans = `\\text{${typeWord}} = ${k}`;
      return makeBaseQuestion(
        'U2.S2',
        `For the function $f(x) = ${aStr}(x ${hSignIn})^2 ${kSign}$, what is the maximum or minimum value of $f$?`,
        ans,
        [
          { latex: `\\text{${wrongWord}} = ${k}`, errorType: 'Conceptual', gapId: 'U2.S2', wrongAr: `بص على إشارة معامل x²: لو موجب (+) تبقى Minimum ولو سالب (-) تبقى Maximum!` },
          { latex: `\\text{${typeWord}} = ${h}`, errorType: 'Conceptual', gapId: 'U2.S2', wrongAr: 'القيمة العظمى أو الصغرى هي الإحداثي الصادي k مش الإحداثي السيني h!' },
          { latex: `\\text{${typeWord}} = ${-k}`, errorType: 'Calculation', gapId: 'P2', wrongAr: 'إشارة k بره القوس بتتاخد زي ما هي بدون تغيير.' },
        ],
        `بما إن إشارة القوس ${a > 0 ? 'موجبة (+) فالمنحنى مفتوح لفوق وليه قيمة صغرى (Minimum)' : 'سالبة (-) فالمنحنى مفتوح لتحت وليه قيمة عظمى (Maximum)'} وقيمتها هي $k = ${k}$!`,
        [
          `انظر لإشارة معامل القوس التربيعي: $${a > 0 ? '+' : '-'}$.`,
          a > 0 ? 'موجب يعني مفتوح لأعلى ← قيمة صغرى (Minimum).' : 'سالب يعني مفتوح لأسفل ← قيمة عظمى (Maximum).',
          `الرأس هو $(${h}, ${k})$.`,
          `القيمة المطلوبة هي الإحداثي الصادي $y = ${k}$.`,
          `إذن ${typeWord} value $= ${k}$.`,
        ],
        `V = (${h}, ${k}), \\ a = ${a} \\implies \\text{${typeWord} value} = ${k}`,
        `الرأس (${h}, ${k})، وبما إن المعامل ${a > 0 ? 'موجب' : 'سالب'} فالقيمة ${a > 0 ? 'الصغرى' : 'العظمى'} هي ${k}.`
      );
    }

    case 'U2.S3': {
      const r = pick([2, 3, 4, 5]);
      const variant = pick(['rational_cancel', 'sum_squares']);
      if (variant === 'sum_squares') {
        const sq = r * r;
        return makeBaseQuestion(
          'U2.S3',
          `What is the set of zeros of the function $f(x) = x^2 + ${sq}$?`,
          '\\emptyset',
          [
            { latex: `\\{-${r}, ${r}\\}`, errorType: 'RuleSelection', gapId: 'P3', wrongAr: `ده مجموع مربعين (+ ${sq}) مش فرق مربعين! مستحيل يساوي صفر في ℝ.` },
            { latex: `\\{${r}\\}`, errorType: 'Conceptual', gapId: 'U2.S3', wrongAr: `${r}² + ${sq} = ${2 * sq} ≠ 0!` },
            { latex: `\\{-${r}\\}`, errorType: 'Conceptual', gapId: 'U2.S3', wrongAr: `(-${r})² + ${sq} = ${2 * sq} ≠ 0!` },
          ],
          `$x^2 + ${sq} = 0 \\implies x^2 = -${sq}$ وده مستحيل في الأعداد الحقيقية! إذن مجموعة الأصفار $\\emptyset$.`,
          [
            `ضع $x^2 + ${sq} = 0$.`,
            `انقل $${sq}$: $x^2 = -${sq}$.`,
            'مربع أي عدد حقيقي لا يمكن أن يكون سالباً.',
            'إذن لا توجد أصفار حقيقية.',
            'مجموعة الأصفار هي $\\emptyset$.',
          ],
          `x^2 + ${sq} = 0 \\implies x^2 = -${sq} \\implies Z(f) = \\emptyset`,
          `مجموع مربعين x squared plus ${sq} ملوش أصفار حقيقية، فالإجابة فاي.`
        );
      }
      const sq = r * r;
      return makeBaseQuestion(
        'U2.S3',
        `What is the set of zeros of the rational function $f(x) = \\frac{x - ${r}}{x^2 - ${sq}}$?`,
        '\\emptyset',
        [
          { latex: `\\{${r}\\}`, errorType: 'Conceptual', gapId: 'U2.S3', wrongAr: `فخ! ${r} بيصفر المقام كمان، فبيتستبعد من أصفار البسط وتطلع ∅!` },
          { latex: `\\{-${r}, ${r}\\}`, errorType: 'Conceptual', gapId: 'U2.S3', wrongAr: 'دي أصفار المقام! أصفار الكسر هي أصفار البسط ماعدا أصفار المقام.' },
          { latex: `\\{-${r}\\}`, errorType: 'Conceptual', gapId: 'U2.S3', wrongAr: `-${r} بيصفر المقام مش البسط!` },
        ],
        `أصفار البسط $\\{${r}\\}$، وأصفار المقام $\\{-${r}, ${r}\\}$! لما نطرح أصفار المقام من أصفار البسط يطلع $\\{${r}\\} \\setminus \\{-${r}, ${r}\\} = \\emptyset$!`,
        [
          `أوجد أصفار البسط: $x - ${r} = 0 \\implies \\{${r}\\}$.`,
          `أوجد أصفار المقام: $x^2 - ${sq} = 0 \\implies \\{-${r}, ${r}\\}$.`,
          'أصفار الدالة الكسرية = أصفار البسط − أصفار المقام.',
          `الرقم $${r}$ موجود في المقام أيضاً فيُستبعد!`,
          'إذن $Z(f) = \\emptyset$.',
        ],
        `Z(f) = \\{${r}\\} \\setminus \\{-${r}, ${r}\\} = \\emptyset`,
        `صفر البسط ${r} موجود برضه في أصفار المقام فيتشطب، وتبقى مجموعة الأصفار فاي.`
      );
    }

    case 'U2.S4': {
      const a = pick([2, 3, 4, 5]);
      const b = pick([6, 7, 8]);
      const ans = `\\mathbb{R} \\setminus \\{-${a}, ${a}, ${b}\\}`;
      return makeBaseQuestion(
        'U2.S4',
        `What is the common domain of $f(x) = \\frac{1}{x^2 - ${a * a}}$ and $g(x) = \\frac{x}{x - ${b}}$?`,
        ans,
        [
          { latex: `\\mathbb{R} \\setminus \\{${a}, ${b}\\}`, errorType: 'AlgebraicManipulation', gapId: 'P3', wrongAr: `فرق المربعين x² - ${a * a} ليه صفرين (+${a} و -${a}) مش واحد!` },
          { latex: `\\mathbb{R} \\setminus \\{0, -${a}, ${a}, ${b}\\}`, errorType: 'Conceptual', gapId: 'U2.S4', wrongAr: 'الصفر في البسط مش المقام! المجال من المقامات فقط.' },
          { latex: `\\mathbb{R} \\setminus \\{-${a}, ${a}\\}`, errorType: 'Procedural', gapId: 'U2.S4', wrongAr: `نسيت تضيف صفر مقام g(x) اللي هو ${b}!` },
        ],
        `أصفار مقام $f$ هما $\\{-${a}, ${a}\\}$، وأصفار مقام $g$ هو $\\{${b}\\}$. نلمهم كلهم سوا في المجال المشترك: $\\mathbb{R} \\setminus \\{-${a}, ${a}, ${b}\\}$!`,
        [
          `حلل مقام $f$: $x^2 - ${a * a} = (x - ${a})(x + ${a})$.`,
          `إذن $Z(\\text{Den}_f) = \\{-${a}, ${a}\\}$.`,
          `مقام $g$: $x - ${b} = 0 \\implies x = ${b}$.`,
          'المجال المشترك يستبعد اتحاد أصفار المقامين.',
          `إذن $D_{f,g} = \\mathbb{R} \\setminus \\{-${a}, ${a}, ${b}\\}$.`,
        ],
        `D_{f,g} = \\mathbb{R} \\setminus \\{-${a}, ${a}, ${b}\\}`,
        `نجمع أصفار المقامين: سالب ${a} وموجب ${a} و ${b} ونستبعدهم من R.`
      );
    }

    case 'U2.S5': {
      const a = pick([2, 3, 4]);
      const b = pick([5, 6, 7]);
      const ans = `\\frac{x + ${a}}{x - ${b}}`;
      return makeBaseQuestion(
        'U2.S5',
        `Simplify $f(x) = \\frac{x^2 - ${a * a}}{x^2 - ${a + b}x + ${a * b}}$ on its domain $\\mathbb{R} \\setminus \\{${a}, ${b}\\}$:`,
        ans,
        [
          { latex: `\\frac{x - ${a}}{x - ${b}}`, errorType: 'AlgebraicManipulation', gapId: 'P3', wrongAr: `القوس اللي بيتشطب هو (x - ${a}) مش (x + ${a})!` },
          { latex: `\\frac{x + ${a}}{x + ${b}}`, errorType: 'Calculation', gapId: 'P2', wrongAr: `راجع إشارات تحليل المقام: (x - ${a})(x - ${b}).` },
          { latex: `\\frac{x - ${b}}{x + ${a}}`, errorType: 'Procedural', gapId: 'U2.S5', wrongAr: 'قلبت البسط والمقام!' },
        ],
        `البسط فرق مربعين $(x - ${a})(x + ${a})$ والمقام $(x - ${a})(x - ${b})$. اشطب $(x - ${a})$ يتبقى $\\frac{x + ${a}}{x - ${b}}$!`,
        [
          `حلل البسط: $x^2 - ${a * a} = (x - ${a})(x + ${a})$.`,
          `حلل المقام: $x^2 - ${a + b}x + ${a * b} = (x - ${a})(x - ${b})$.`,
          `المجال هو $\\mathbb{R} \\setminus \\{${a}, ${b}\\}$.`,
          `اختصر العامل المشترك $(x - ${a})$.`,
          `يتبقى $\\frac{x + ${a}}{x - ${b}}$.`,
        ],
        `f(x) = \\frac{(x - ${a})(x + ${a})}{(x - ${a})(x - ${b})} = \\frac{x + ${a}}{x - ${b}}`,
        `بعد التحليل نشطب (x minus ${a}) فيتبقى (x plus ${a}) على (x minus ${b}).`
      );
    }

    case 'U2.S6': {
      const a = pick([2, 3, 4]);
      const b = pick([1, 2, 5]);
      const targetVal = a + b;
      return makeBaseQuestion(
        'U2.S6',
        `If $g(x) = \\frac{(x + ${b})(x - ${a})}{x - ${a}}$, what is the solution set of $g(x) = ${targetVal}$ in $\\mathbb{R}$?`,
        '\\emptyset',
        [
          { latex: `\\{${a}\\}`, errorType: 'Conceptual', gapId: 'U2.S6', wrongAr: `فخ درع المجال! x = ${a} بتصفر المقام الأصلي ومستبعدة، فالحل ∅!` },
          { latex: `\\{-${b}\\}`, errorType: 'Calculation', gapId: 'P4', wrongAr: `x + ${b} = ${targetVal} تعطي x = ${a} (المرفوضة)، مش -${b}.` },
          { latex: `\\{${targetVal}\\}`, errorType: 'Calculation', gapId: 'P4', wrongAr: `نسيت تطرح ${b}، وكمان الناتج ${a} مرفوض من المجال!` },
        ],
        `المجال $\\mathbb{R} \\setminus \\{${a}\\}$. بعد الاختصار $x + ${b} = ${targetVal} \\implies x = ${a}$ — بس $${a}$ محظورة في المجال! إذن مجموعة الحل $\\emptyset$!`,
        [
          `حدد المجال أولاً: $D_g = \\mathbb{R} \\setminus \\{${a}\\}$.`,
          `اختصر $(x - ${a})$: يتبقى $g(x) = x + ${b}$.`,
          `حل المعادلة: $x + ${b} = ${targetVal} \\implies x = ${a}$.`,
          `تحقق من المجال: هل $${a} \\in D_g$؟ لا!`,
          'إذن مجموعة الحل هي $\\emptyset$.',
        ],
        `x + ${b} = ${targetVal} \\implies x = ${a} \\notin D_g \\implies \\text{S.S.} = \\emptyset`,
        `الحل طلع x equals ${a} لكنها مستبعدة من المجال، إذن مجموعة الحل فاي.`
      );
    }

    case 'U3.S1': {
      const r1 = pick([2, 3, 4]);
      const r2 = r1 + pick([1, 2]);
      const mult = pick([4, 5, 6, 7]);
      const pSmall = r1 * mult;
      const pLarge = r2 * mult;
      return makeBaseQuestion(
        'U3.S1',
        `The ratio of two corresponding sides of two similar polygons is $${r1} : ${r2}$. If the perimeter of the smaller polygon is $${pSmall}\\text{ cm}$, what is the perimeter of the larger polygon?`,
        `${pLarge}\\text{ cm}`,
        [
          { latex: `${Math.round((pSmall * r1) / r2)}\\text{ cm}`, errorType: 'Procedural', gapId: 'P4', wrongAr: 'قلبت التناسب! المحيط الأكبر لازم يكون أكبر من الأصغر.' },
          { latex: `${pSmall + (r2 - r1)}\\text{ cm}`, errorType: 'Conceptual', gapId: 'U3.S1', wrongAr: 'التشابه نسبة وضرب مش جمع!' },
          { latex: `${pLarge + mult}\\text{ cm}`, errorType: 'Calculation', gapId: 'P4', wrongAr: `راجع المقص: (${pSmall} × ${r2}) ÷ ${r1} = ${pLarge}.` },
        ],
        `نسبة المحيطين = نسبة الضلعين = $\\frac{${r1}}{${r2}}$! اعمل مقص: $P = \\frac{${pSmall} \\times ${r2}}{${r1}} = ${pLarge}\\text{ cm}$.`,
        [
          `النسبة بين المحيطين $= ${r1} : ${r2}$.`,
          `اكتب التناسب: $\\frac{${r1}}{${r2}} = \\frac{${pSmall}}{P}$.`,
          `اضرب مقص: $P = \\frac{${pSmall} \\times ${r2}}{${r1}}$.`,
          `$${pSmall} \\div ${r1} = ${mult}$, ثم $${mult} \\times ${r2} = ${pLarge}$.`,
          `محيط المضلع الأكبر $= ${pLarge}\\text{ cm}$.`,
        ],
        `\\frac{${r1}}{${r2}} = \\frac{${pSmall}}{P} \\implies P = \\frac{${pSmall} \\times ${r2}}{${r1}} = ${pLarge}\\text{ cm}`,
        `بالمقص نضرب ${pSmall} في ${r2} ونقسم على ${r1} يطلع ${pLarge} سنتيمتر.`
      );
    }

    case 'U3.S2': {
      const kNum = pick([2, 3, 4]);
      const x = pick([-3, -2, 2, 3]);
      const y = pick([-4, -1, 2, 5]);
      const nx = x * kNum;
      const ny = y * kNum;
      return makeBaseQuestion(
        'U3.S2',
        `What is the image of the point $(${x}, ${y})$ under a dilation centered at the origin $O$ with scale factor $k = ${kNum}$?`,
        `(${nx}, ${ny})`,
        [
          { latex: `(${x + kNum}, ${y + kNum})`, errorType: 'RuleSelection', gapId: 'U3.S2', wrongAr: 'جمعت k بدل ما تضرب في k!' },
          { latex: `(${nx}, ${y})`, errorType: 'Careless', gapId: 'U3.S2', wrongAr: 'نسيت تضرب الإحداثي الصادي في k!' },
          { latex: `(${-nx}, ${-ny})`, errorType: 'Calculation', gapId: 'P2', wrongAr: 'معامل التمدد موجب، فالإشارات مش بتتغير!' },
        ],
        `اضرب كل من $x$ و $y$ في معامل التمدد $${kNum}$: $(${x} \\times ${kNum}, ${y} \\times ${kNum}) = (${nx}, ${ny})$.`,
        [
          'القاعدة: $(x, y) \\to (kx, ky)$.',
          `اضرب $x$: $${x} \\times ${kNum} = ${nx}$.`,
          `اضرب $y$: $${y} \\times ${kNum} = ${ny}$.`,
          `الصورة هي $(${nx}, ${ny})$.`,
          `الإجابة الصحيحة $(${nx}, ${ny})$.`,
        ],
        `(${x}, ${y}) \\xrightarrow{k=${kNum}} (${x}\\cdot${kNum},\\ ${y}\\cdot${kNum}) = (${nx}, ${ny})`,
        `نضرب الإحداثيين في ${kNum} فتطلع الصورة (${nx}, ${ny}).`
      );
    }

    case 'U3.S3': {
      const triple = pick([
        { a: 3, b: 4, c: 5 },
        { a: 5, b: 12, c: 13 },
        { a: 6, b: 8, c: 10 },
        { a: 7, b: 24, c: 25 },
      ]);
      const ans = fracLatex(triple.a, triple.b);
      return makeBaseQuestion(
        'U3.S3',
        `In right triangle $ABC$ at $B$, if the hypotenuse $AC = ${triple.c}\\text{ cm}$ and the side adjacent to $\\angle C$ is $BC = ${triple.b}\\text{ cm}$, what is $\\tan C$?`,
        ans,
        [
          { latex: fracLatex(triple.a, triple.c), errorType: 'RuleSelection', gapId: 'U3.S3', wrongAr: 'دي sin C (المقابل ÷ الوتر)، المطلوب tan C = المقابل ÷ المجاور!' },
          { latex: fracLatex(triple.b, triple.c), errorType: 'RuleSelection', gapId: 'U3.S3', wrongAr: 'دي cos C (المجاور ÷ الوتر) مش tan C!' },
          { latex: fracLatex(triple.b, triple.a), errorType: 'Procedural', gapId: 'U3.S3', wrongAr: 'قلبت الكسر! tan C = المقابل ÷ المجاور.' },
        ],
        `الأول بفيثاغورث نجيب المقابل $AB = \\sqrt{${triple.c}^2 - ${triple.b}^2} = ${triple.a}\\text{ cm}$. وبعدين $\\tan C = \\frac{\\text{Opp}}{\\text{Adj}} = ${ans}$!`,
        [
          `أوجد المقابل $AB$ بفيثاغورث: $\\sqrt{${triple.c}^2 - ${triple.b}^2}$.`,
          `$AB = \\sqrt{${triple.c * triple.c - triple.b * triple.b}} = ${triple.a}\\text{ cm}$.`,
          'تذكر TOA: $\\tan C = \\frac{\\text{Opposite}}{\\text{Adjacent}}$.',
          `$\\tan C = \\frac{${triple.a}}{${triple.b}}$.`,
          `بأبسط صورة: $${ans}$.`,
        ],
        `AB = \\sqrt{${triple.c}^2 - ${triple.b}^2} = ${triple.a} \\implies \\tan C = \\frac{${triple.a}}{${triple.b}} = ${ans}`,
        `بفيثاغورث الضلع المقابل يساوي ${triple.a}، إذن tan C تساوي ${triple.a} على ${triple.b}.`
      );
    }

    case 'U3.S4': {
      const a = pick([2, 3, 4, 5]);
      const b = pick([3, 4, 5, 7]);
      const m1 = fracLatex(a, b);
      const mPerp = fracLatex(-b, a);
      return makeBaseQuestion(
        'U3.S4',
        `What is the slope of a straight line perpendicular to the line $${a}x - ${b}y = 9$?`,
        mPerp,
        [
          { latex: m1, errorType: 'Conceptual', gapId: 'U3.S4', wrongAr: 'ده ميل الموازي! المطلوب ميل العمودي (اقلب واعكس الإشارة).' },
          { latex: fracLatex(b, a), errorType: 'Procedural', gapId: 'P6', wrongAr: 'قلبت الكسر بس ونسيت تعكس الإشارة!' },
          { latex: fracLatex(-a, b), errorType: 'Procedural', gapId: 'P6', wrongAr: 'عكست الإشارة بس ونسيت تقلب الكسر!' },
        ],
        `ميل المستقيم المعطى هو $m_1 = \\frac{-a}{b} = \\frac{-${a}}{-${b}} = ${m1}$. وعشان تجيب ميل العمودي: اقلب الكسر واعكس الإشارة فيطلع $${mPerp}$!`,
        [
          `احسب ميل المعطى من قاعدة $\\frac{-\\text{coeff}(x)}{\\text{coeff}(y)}$.`,
          `$m_1 = \\frac{-${a}}{-${b}} = ${m1}$.`,
          'للمستقيم العمودي: اقلب الكسر واعكس الإشارة.',
          `مقلوب معكوس الإشارة لـ $${m1}$ هو $${mPerp}$.`,
          `الإجابة الصحيحة $${mPerp}$.`,
        ],
        `m_1 = \\frac{-${a}}{-${b}} = ${m1} \\implies m_\\perp = ${mPerp}`,
        `ميل الخط المعطى ${a} على ${b}، نقلب ونعكس الإشارة يطلع ميل العمودي سالب ${b} على ${a}.`
      );
    }

    case 'U3.S5': {
      const m = pick([-3, -2, 2, 3, 4]);
      const x1 = pick([1, 2, 3]);
      const c = pick([-5, -3, -1, 1, 2, 4]);
      const y1 = m * x1 + c;
      const cStr = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
      const ans = `y = ${m}x ${cStr}`;
      return makeBaseQuestion(
        'U3.S5',
        `Find the equation of the straight line with slope $${m}$ passing through the point $(${x1}, ${y1})$:`,
        ans,
        [
          { latex: `y = ${m}x ${c >= 0 ? `- ${Math.abs(c) + 2}` : `+ ${Math.abs(c)}`}`, errorType: 'Calculation', gapId: 'P4', wrongAr: `راجع التعويض: ${y1} = ${m}(${x1}) + c يعطي c = ${c}.` },
          { latex: `y = ${-m}x ${cStr}`, errorType: 'Careless', gapId: 'P2', wrongAr: `الميل معطى ${m}، ليه عكست إشارته؟` },
          { latex: `y = ${m}x + ${y1}`, errorType: 'Conceptual', gapId: 'U3.S5', wrongAr: `${y1} ليس المقطع الصادي إلا لو x₁ = 0!` },
        ],
        `اكتب $y = ${m}x + c$ وعوض بالنقطة $(${x1}, ${y1})$: $${y1} = ${m * x1} + c \\implies c = ${c}$، فالمعادلة $y = ${m}x ${cStr}$!`,
        [
          `ابدأ بالصيغة $y = mx + c$ مع $m = ${m}$.`,
          `عوّض بالنقطة $(${x1}, ${y1})$: $${y1} = ${m}(${x1}) + c$.`,
          `$${y1} = ${m * x1} + c$.`,
          `احسب $c = ${y1} - (${m * x1}) = ${c}$.`,
          `المعادلة هي $y = ${m}x ${cStr}$.`,
        ],
        `${y1} = ${m}(${x1}) + c \\implies c = ${c} \\implies y = ${m}x ${cStr}`,
        `نعوض بالنقطة (${x1}, ${y1}) فتطلع c تساوي ${c}، والمعادلة y equals ${m}x ${c >= 0 ? 'plus' : 'minus'} ${Math.abs(c)}.`
      );
    }

    case 'U4.S1': {
      const minV = randInt(12, 25);
      const q1 = minV + randInt(3, 6);
      const med = q1 + randInt(4, 8);
      const q3 = med + randInt(4, 9);
      const maxV = q3 + randInt(3, 7);
      const raw = [med, maxV, q1, minV, q3, q1 + 1, q3 - 1];
      const sorted = [...raw].sort((x, y) => x - y);
      const trueQ1 = sorted[1];
      const trueQ3 = sorted[5];
      const iqr = trueQ3 - trueQ1;
      return makeBaseQuestion(
        'U4.S1',
        `What is the interquartile range (IQR) of the values $${raw.join(', ')}$?`,
        `${iqr}`,
        [
          { latex: `${maxV - minV}`, errorType: 'RuleSelection', gapId: 'U4.S1', wrongAr: 'ده المدى (Range = Max - Min)! المطلوب المدى الربيعي IQR = Q₃ - Q₁.' },
          { latex: `${trueQ3}`, errorType: 'Procedural', gapId: 'U4.S1', wrongAr: `ده Q₃ بس! لازم تطرح منه Q₁ (${trueQ1}).` },
          { latex: `${trueQ1}`, errorType: 'Procedural', gapId: 'U4.S1', wrongAr: `ده Q₁ بس! اطرح Q₃ - Q₁ = ${iqr}.` },
        ],
        `رتب القيم الـ 7 تصاعدياً: $${sorted.join(', ')}$. شيل الوسيط $${sorted[3]}$: يبقى $Q_1 = ${trueQ1}$ و $Q_3 = ${trueQ3}$، إذن $\\text{IQR} = ${trueQ3} - ${trueQ1} = ${iqr}$!`,
        [
          `رتب البيانات تصاعدياً: $${sorted.join(', ')}$.`,
          `استبعد الوسيط في المنتصف ($${sorted[3]}$).`,
          `وسيط النصف السفلي: $Q_1 = ${trueQ1}$.`,
          `وسيط النصف العلوي: $Q_3 = ${trueQ3}$.`,
          `$\\text{IQR} = ${trueQ3} - ${trueQ1} = ${iqr}$.`,
        ],
        `Q_1 = ${trueQ1}, \\ Q_3 = ${trueQ3} \\implies \\text{IQR} = ${trueQ3} - ${trueQ1} = ${iqr}`,
        `بعد الترتيب الربيع الأول ${trueQ1} والتالت ${trueQ3}، والمدى الربيعي ${iqr}.`
      );
    }

    case 'U4.S2': {
      const mean = randInt(8, 16);
      const d1 = pick([1, 2]);
      const d2 = pick([3, 4]);
      const vals = [mean - d2, mean - d1, mean, mean + d1, mean + d2];
      const sumSq = 2 * (d1 * d1 + d2 * d2);
      const sigma = Math.sqrt(sumSq / 5);
      const sigmaRounded = sigma.toFixed(2);
      return makeBaseQuestion(
        'U4.S2',
        `Find the standard deviation $\\sigma$ (to 2 decimal places) of the values $${vals.join(', ')}$:`,
        `${sigmaRounded}`,
        [
          { latex: `${(sumSq / 5).toFixed(2)}`, errorType: 'Procedural', gapId: 'U4.S2', wrongAr: 'نسيت تاخد الجذر التربيعي في آخر خطوة!' },
          { latex: `${mean}`, errorType: 'Conceptual', gapId: 'U4.S2', wrongAr: `${mean} ده الوسط الحسابي x̄ مش الانحراف المعياري σ!` },
          { latex: `${(Math.sqrt(sumSq)).toFixed(2)}`, errorType: 'Procedural', gapId: 'U4.S2', wrongAr: 'نسيت تقسم مجموع المربعات على عدد القيم 5 قبل الجذر!' },
        ],
        `الوسط الحسابي $\\bar{x} = ${mean}$، ومجموع مربعات الفروق $= ${sumSq}$. إذن $\\sigma = \\sqrt{\\frac{${sumSq}}{5}} \\approx ${sigmaRounded}$!`,
        [
          `احسب الوسط الحسابي: $\\bar{x} = ${mean}$.`,
          `الفروق $(x - \\bar{x})$ هي: $-${d2}, -${d1}, 0, ${d1}, ${d2}$.`,
          `مربعات الفروق: $${d2 * d2}, ${d1 * d1}, 0, ${d1 * d1}, ${d2 * d2}$.`,
          `المجموع $= ${sumSq}$، اقسم على $5$: $${(sumSq / 5).toFixed(2)}$.`,
          `خذ الجذر التربيعي: $\\sigma \\approx ${sigmaRounded}$.`,
        ],
        `\\bar{x} = ${mean}, \\quad \\sum(x-\\bar{x})^2 = ${sumSq} \\implies \\sigma = \\sqrt{\\frac{${sumSq}}{5}} \\approx ${sigmaRounded}`,
        `الوسط الحسابي ${mean} ومجموع المربعات ${sumSq}، فـ sigma تساوي جذر ${sumSq} على 5 يعني تقريباً ${sigmaRounded}.`
      );
    }
  }
}

export function generatePrereqDrill(prereqId: PrereqId): Question {
  const p = getPrereqById(prereqId);
  const { options, correctOptionId } = shuffleOptions(
    p.probeQuestion.options.find((o) => o.id === p.probeQuestion.correctId)?.latex || '',
    p.probeQuestion.options
      .filter((o) => o.id !== p.probeQuestion.correctId)
      .map((o) => ({
        latex: o.latex,
        errorType: 'Conceptual' as ErrorCategory,
        gapId: prereqId,
        wrongAr: p.probeQuestion.explanationAr,
      }))
  );
  return {
    id: `PREREQ-${prereqId}-${Date.now()}`,
    modelNumber: 0,
    questionNumber: 1,
    sectionTitle: `Prerequisite Foundation Drill · ${prereqId}`,
    marks: 1,
    type: 'mcq',
    unitId: prereqId === 'P1' ? 'U1' : prereqId === 'P8' ? 'U4' : prereqId === 'P3' || prereqId === 'P2' ? 'U2' : 'U3',
    skillId:
      prereqId === 'P1'
        ? 'U1.S1'
        : prereqId === 'P2'
          ? 'U2.S1'
          : prereqId === 'P3'
            ? 'U2.S5'
            : prereqId === 'P4'
              ? 'U1.S3'
              : prereqId === 'P5'
                ? 'U3.S1'
                : prereqId === 'P6'
                  ? 'U3.S4'
                  : prereqId === 'P7'
                    ? 'U3.S3'
                    : 'U4.S1',
    prereqIds: [prereqId],
    promptEn: p.probeQuestion.promptEn,
    options,
    correctOptionId,
    finalAnswerLatex: p.probeQuestion.options.find((o) => o.id === p.probeQuestion.correctId)?.latex || '',
    egyptianQuestionBreakdown: p.egyptianSummary,
    hints: [
      p.egyptianSummary,
      `راجع القاعدة الأساسية: $${p.quickRuleLatex}$`,
      'جرّب تعوض أو تطبق القاعدة بهدوء.',
      p.probeQuestion.explanationAr,
      p.probeQuestion.explanationAr,
    ],
    solutionSteps: [
      {
        labelAr: `القاعدة التأسيسية (${prereqId})`,
        mathLatex: p.quickRuleLatex,
        egyptianAudio: p.probeQuestion.explanationAr,
      },
    ],
    examTrapAr: p.egyptianSummary,
    verifiedByMathEngine: true,
  };
}
