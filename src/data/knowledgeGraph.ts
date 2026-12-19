import { ErrorCategory, PrereqDefinition, PrereqId, SkillDefinition, SkillId, UnitId } from '../types/math';
import { BILINGUAL_GLOSSARY, BilingualGlossaryEntry } from './bilingualGlossary';

export const UNITS: Record<UnitId, { id: UnitId; titleEn: string; titleAr: string; color: string; summaryAr: string }> = {
  U1: {
    id: 'U1',
    titleEn: 'Unit 1: Numbers & Operations (Powers & Exponents)',
    titleAr: 'Powers & Exponents — الأعداد والأسس',
    color: '#0284C7',
    summaryAr: 'Laws of Exponents (قوانين الأسس)، Power of a Power (قوة القوة)، Prime Bases (الأساسات الأولية)، و Exponential Equations (المعادلات الأسية).',
  },
  U2: {
    id: 'U2',
    titleEn: 'Unit 2: Algebra (Quadratics & Rational Functions)',
    titleAr: 'Algebra: Quadratics & Rational Functions — الجبر والدوال الكسرية',
    color: '#0F172A',
    summaryAr: 'Quadratic Parabola & Vertex (الدالة التربيعية والرأس)، Set of Zeroes (أصفار الدالة)، Domain & Common Domain (المجال)، و Rational Simplification (تبسيط الكسور الجبرية).',
  },
  U3: {
    id: 'U3',
    titleEn: 'Unit 3: Geometry, Trig & Straight Line',
    titleAr: 'Geometry, Trig & Straight Line — الهندسة والمثلثات والخط المستقيم',
    color: '#059669',
    summaryAr: 'Similarity (التشابه AA/SAS)، Dilation & Scale Factor (التمدد)، Trig Ratios (النسب المثلثية)، Slope & Parallel/Perpendicular (الميل)، و Straight Line Equation (معادلة الخط المستقيم).',
  },
  U4: {
    id: 'U4',
    titleEn: 'Unit 4: Statistics (Dispersion, Range, IQR & σ)',
    titleAr: 'Statistics: Dispersion, Range, IQR & σ — الإحصاء والتشتت',
    color: '#7C3AED',
    summaryAr: 'Range (المدى)، Stem-and-Leaf (الساق والأوراق)، Interquartile Range IQR (المدى الربيعي)، Arithmetic Mean (x̄ الوسط الحسابي)، و Standard Deviation (σ الانحراف المعياري).',
  },
};

export const SKILLS: SkillDefinition[] = [
  {
    id: 'U1.S1',
    unitId: 'U1',
    titleEn: 'Laws of Exponents & Power of a Power',
    titleAr: 'Laws of Exponents (قوانين الأسس) & Power of a Power (قوة القوة)',
    prereqIds: ['P1', 'P2'],
    labId: 'PowerDecoderLab',
    examTrapAr: 'في Power of a Power زي $(a^4)^7$ نضرب الـ Exponents ($4 \\times 7 = 28$) مش نجمعهم ($11$)! وفي $(-b^3)^4$ الـ Even Exponent (الأس الزوجي) بيطير السالب.',
    hookAr: 'ليه $(a^4)^7 = a^{28}$ مش $a^{11}$؟ افتح Power of a Power Grid وشوف الـ 7 صفوف بعينك!',
    keyFormulaLatex: '(a^m)^n = a^{m \\cdot n}, \\quad \\frac{a^m}{a^n} = a^{m-n}',
  },
  {
    id: 'U1.S2',
    unitId: 'U1',
    titleEn: 'Prime-Base Rewriting & Rational Power Simplification',
    titleAr: 'Prime Bases (التحليل لأساس أولي) & Simplifying Powers (تبسيط الكسور الأسية)',
    prereqIds: ['P1', 'P2'],
    labId: 'PowerDecoderLab',
    examTrapAr: 'أي Composite number زي $18$ أو $15$ أو $16$ أو $49$ لازم يتفك لـ Prime Bases ($2, 3, 5, 7$) قبل ما نجمع أو نطرح الـ Exponents.',
    hookAr: 'لما تشوف $8$ و $9$ و $18$ في كسر واحد، كلهم لابسين أقنعة للـ Prime Bases ($2$ و $3$)!',
    keyFormulaLatex: '18^x = (2 \\times 3^2)^x = 2^x \\times 3^{2x}',
  },
  {
    id: 'U1.S3',
    unitId: 'U1',
    titleEn: 'Exponential Equations (Same Base & Zero Exponent)',
    titleAr: 'Exponential Equations (المعادلات الأسية: Same Base & Zero Exponent)',
    prereqIds: ['P1', 'P4'],
    labId: 'PowerDecoderLab',
    examTrapAr: 'لو الـ Bases مختلفين والـ Exponent واحد زي $7^{x-1} = 5^{x-1}$، الحل الوحيد هو Zero Exponent ($x-1 = 0$)!',
    hookAr: 'إمتى $7$ أس حاجة يساوي $5$ أس نفس الحاجة؟ حالة واحدة بس: الـ Exponent = صفر!',
    keyFormulaLatex: 'a^m = a^n \\Rightarrow m = n, \\quad a^m = b^m \\ (a\\neq b) \\Rightarrow m = 0',
  },
  {
    id: 'U2.S1',
    unitId: 'U2',
    titleEn: 'Quadratic Vertex, Y-Intercept & Rule from Graph',
    titleAr: 'Quadratic Vertex (رأس المنحنى) & y-intercept (تقاطع محور الصادات)',
    prereqIds: ['P2', 'P6'],
    labId: 'ParabolaVertexLab',
    examTrapAr: 'في Vertex Form $(x - h)^2 + k$ إشارة الـ $h$ بتتعكس! يعني $(x - 2)^2 + 4$ الـ Vertex بتاعتها $(2, 4)$ مش $(-2, 4)$، والـ y-intercept عند $x=0$ هو $(0, c)$.',
    hookAr: 'الـ Vertex $(h, k)$ هو البوصلة اللي بتحدد شكل الـ Parabola كله في ثانيتين.',
    keyFormulaLatex: 'h = \\frac{-b}{2a}, \\quad f(x) = a(x-h)^2 + k',
  },
  {
    id: 'U2.S2',
    unitId: 'U2',
    titleEn: 'Quadratic Graphing, Axis of Symmetry & Max/Min',
    titleAr: 'Graphing Parabola (رسم التربيعية)، Axis of Symmetry & Max/Min Value',
    isGuaranteedExamQ: true,
    prereqIds: ['P2', 'P6'],
    labId: 'ParabolaVertexLab',
    examTrapAr: 'معادلة الـ Axis of Symmetry لازم تتكتب $x = h$ (مش رقم بس)، والـ Maximum / Minimum value هي قيمة $y$ ($k$) مش $x$!',
    hookAr: 'سؤال مضمون بـ 3 Marks في كل امتحان! اعمل جدول متماثل حوالين الـ Vertex وتضمن الدرجة كاملة.',
    keyFormulaLatex: '\\text{Axis: } x = h, \\quad \\text{Min/Max value} = f(h) = k',
  },
  {
    id: 'U2.S3',
    unitId: 'U2',
    titleEn: 'Set of Zeroes of Polynomial & Rational Functions',
    titleAr: 'Set of Zeroes (مجموعة أصفار الدوال: Polynomial & Rational)',
    prereqIds: ['P3', 'P4'],
    labId: 'AlgebraTilesFactorLab',
    examTrapAr: 'مجموع مربعين زي $x^2 + 4$ أو Constant function زي $f(x) = 3$ الـ Set of Zeroes بتاعتهم $\\emptyset$! وفي الـ Rational function: استبعد أصفار الـ Denominator من أصفار الـ Numerator.',
    hookAr: 'كم مرة وقع طلاب في فخ $x^2 + 4$ أو $\\frac{x-3}{x^2-9}$؟ النهارده هتكشف فخ الـ Set of Zeroes من أول نظرة.',
    keyFormulaLatex: 'Z(f) = Z(\\text{Numerator}) \\setminus Z(\\text{Denominator})',
  },
  {
    id: 'U2.S4',
    unitId: 'U2',
    titleEn: 'Domain, Common Domain & Solving for Unknowns (a, b, k)',
    titleAr: 'Domain & Common Domain (المجال والمجال المشترك) + إيجاد المجاهيل',
    prereqIds: ['P3', 'P4'],
    labId: 'RationalDomainShieldLab',
    examTrapAr: 'أي Polynomial زي $x^2 - 16$ الـ Domain بتاعها $\\mathbb{R}$ مش $\\mathbb{R} - \\{4, -4\\}$! والـ Common Domain بياخد كل أصفار الـ Denominators مع بعض.',
    hookAr: 'الـ Domain Shield (درع المجال) بيحميك من القسمة على صفر قبل ما تشطب أي قوس!',
    keyFormulaLatex: 'D(f) = \\mathbb{R} \\setminus Z(\\text{Den}), \\quad D_{f,g} = \\mathbb{R} \\setminus (Z_1 \\cup Z_2)',
  },
  {
    id: 'U2.S5',
    unitId: 'U2',
    titleEn: 'Simplifying Rational Expressions (+, -, ×, ÷) & Reciprocal',
    titleAr: 'Rational Simplification (تبسيط الكسور الجبرية +, -, ×, ÷) & Reciprocal (المقلوب)',
    isGuaranteedExamQ: true,
    prereqIds: ['P3', 'P4'],
    labId: 'RationalDomainShieldLab',
    examTrapAr: 'في القسمة Division ($\\div$) لازم تستبعد أصفار الـ Denominators + بسط الـ Divisor (الكسر التاني) قبل الشطب! وفي الـ Reciprocal استبعد أصفار الـ Numerator و الـ Denominator سوا.',
    hookAr: 'سؤال مضمون بـ 3 Marks! Factorize (حلل) ← Domain Shield (المجال) ← Cancel (اشطب) ← Simplest Form.',
    keyFormulaLatex: '\\frac{A}{B} \\div \\frac{C}{D} = \\frac{A}{B} \\times \\frac{D}{C}, \\quad D = \\mathbb{R} \\setminus (Z(B) \\cup Z(D) \\cup Z(C))',
  },
  {
    id: 'U2.S6',
    unitId: 'U2',
    titleEn: 'Equality of Two Functions (f = g) & Rational Equations',
    titleAr: 'Equality of Functions (تساوي دالتين f = g) & Rational Equations',
    prereqIds: ['P3', 'P4'],
    labId: 'RationalDomainShieldLab',
    examTrapAr: 'بعد ما تحل الـ Rational Equation وتطلع $x$، ارجع راجعها مع الـ Domain! لو مستبعدة يبقى الـ Solution Set = $\\emptyset$.',
    hookAr: 'شرطين عشان $f = g$: نفس الـ Simplest Form + نفس الـ Domain بالملّي!',
    keyFormulaLatex: 'f = g \\iff D_f = D_g \\text{ and } f(x) = g(x) \\text{ after simplification}',
  },
  {
    id: 'U3.S1',
    unitId: 'U3',
    titleEn: 'Similarity of Polygons, Perimeter Ratio & Triangle Proofs',
    titleAr: 'Similarity Proofs (تشابه المضلعات والمثلثات AA/SAS) & Perimeter Ratio',
    isGuaranteedExamQ: true,
    prereqIds: ['P4', 'P5'],
    labId: 'SimilarityRadarLab',
    examTrapAr: 'ترتيب الحروف في $\\triangle ABE \\sim \\triangle CDE$ هو الكنز! لو بدلت حرفين نسبة الـ Corresponding Sides كلها بتطلع غلط.',
    hookAr: 'برهان مضمون بـ 3 Marks! دوّر على Alternate Z أو V.O.A X (AA) أو Common Angle + 2 Sides (SAS).',
    keyFormulaLatex: '\\frac{AB}{DE} = \\frac{BC}{EF} = \\frac{AC}{DF} = \\frac{\\text{Perimeter}_1}{\\text{Perimeter}_2}',
  },
  {
    id: 'U3.S2',
    unitId: 'U3',
    titleEn: 'Dilation, Scale Factor (k), Reduction vs Enlargement',
    titleAr: 'Dilation & Scale Factor k (التمدد: Reduction تصغير vs Enlargement تكبير)',
    prereqIds: ['P4', 'P6'],
    labId: 'DilationCanvasLab',
    examTrapAr: 'الـ Scale Factor $k = \\text{Image} \\div \\text{Original}$ (الصورة ÷ الأصل مش العكس)! ولو $0 < k < 1$ يبقى Reduction (تصغير).',
    hookAr: 'الـ Dilation زي الزوم في الكاميرا من الـ Origin $O(0,0)$: اضرب $(x, y)$ في $k$.',
    keyFormulaLatex: 'P(x, y) \\xrightarrow{D(O, k)} P\'(kx, ky), \\quad k = \\frac{x\'}{x} = \\frac{y\'}{y}',
  },
  {
    id: 'U3.S3',
    unitId: 'U3',
    titleEn: 'Right-Triangle Trig Ratios, Pythagoras & Special Angles',
    titleAr: 'Trig Ratios (sin/cos/tan)، Pythagoras (فيثاغورث) & Special/Complementary Angles',
    prereqIds: ['P7', 'P4'],
    labId: 'TrigRightTriangleLab',
    examTrapAr: 'لو $\\sin A = \\cos B$ والزاويتين Acute يبقى Complementary ($A + B = 90^\\circ$)! وفي Pythagoras: للـ Hypotenuse نجمع ($+$)، ولضلع القائمة نطرح ($-$).',
    hookAr: 'قاعدة SOH-CAH-TOA + جدول $30^\\circ, 45^\\circ, 60^\\circ$ بتحل أي سؤال Trig في ثواني.',
    keyFormulaLatex: '\\sin\\theta = \\frac{\\text{Opp}}{\\text{Hyp}}, \\quad \\cos\\theta = \\frac{\\text{Adj}}{\\text{Hyp}}, \\quad \\tan\\theta = \\frac{\\text{Opp}}{\\text{Adj}}',
  },
  {
    id: 'U3.S4',
    unitId: 'U3',
    titleEn: 'Slope (2 points, tan θ, ax+by+c=0) & Parallel/Perpendicular',
    titleAr: 'Slope (الميل m) & Parallel (∥) / Perpendicular (⊥)',
    prereqIds: ['P2', 'P6'],
    labId: 'SlopeCompassLab',
    examTrapAr: 'الـ Slope بتاع $ax + by + c = 0$ هو $\\frac{-a}{b}$ متنساش السالب! وميل الـ Perpendicular هو Negative Reciprocal (اقلب الكسر واعكس الإشارة).',
    hookAr: 'الخطوط الـ Parallel ليها نفس الـ Slope، والـ Perpendicular حاصل ضربهم $-1$ زي أقطار الـ Rhombus!',
    keyFormulaLatex: 'm = \\frac{y_2-y_1}{x_2-x_1} = \\tan\\theta = \\frac{-a}{b}, \\quad m_1 \\cdot m_2 = -1',
  },
  {
    id: 'U3.S5',
    unitId: 'U3',
    titleEn: 'Equation of a Straight Line (y = mx + c & Standard Form)',
    titleAr: 'Straight Line Equation (معادلة الخط المستقيم y = mx + c & Standard Form)',
    isGuaranteedExamQ: true,
    prereqIds: ['P4', 'P6'],
    labId: 'SlopeCompassLab',
    examTrapAr: 'الـ y-intercept هو $c$ عند $x = 0$، ولو طلب Standard Form اكتبها $ax + by = c$.',
    hookAr: 'سؤال مضمون بـ 3 Marks! عشان تكتب أي Straight Line Equation محتاج حاجتين بس: Slope ($m$) و Point!',
    keyFormulaLatex: 'y = mx + c \\quad \\text{or} \\quad y - y_1 = m(x - x_1)',
  },
  {
    id: 'U4.S1',
    unitId: 'U4',
    titleEn: 'Range (Raw, Stem-and-Leaf, Missing Value) & IQR',
    titleAr: 'Range (المدى)، Stem-and-Leaf (الساق والأوراق) & IQR (المدى الربيعي)',
    prereqIds: ['P8'],
    labId: 'StatsDispersionLab',
    examTrapAr: 'في الـ Interquartile Range (IQR) لازم ترتب البيانات تصاعدياً الأول وتستبعد الـ Median لو العدد فردي قبل ما تجيب $Q_1$ و $Q_3$!',
    hookAr: 'في الـ Stem-and-Leaf أصغر رقم فوق وأكبر رقم تحت، والـ Range = Max − Min!',
    keyFormulaLatex: '\\text{Range} = \\text{Max} - \\text{Min}, \\quad \\text{IQR} = Q_3 - Q_1',
  },
  {
    id: 'U4.S2',
    unitId: 'U4',
    titleEn: 'Arithmetic Mean (x̄) & Standard Deviation (σ)',
    titleAr: 'Arithmetic Mean (x̄ الوسط الحسابي) & Standard Deviation (σ الانحراف المعياري)',
    isGuaranteedExamQ: true,
    prereqIds: ['P2', 'P8'],
    labId: 'StatsDispersionLab',
    examTrapAr: 'في الـ Frequency Table (الجدول التكراري) بنقسم على $\\sum f$ مش عدد الصفوف! ومربع أي رقم سالب دايماً موجب ($+$).',
    hookAr: 'أضمن 3 Marks في الامتحان! جدول منظم + جذر تربيعي $\\sigma$ مضمون 100%.',
    keyFormulaLatex: '\\bar{x} = \\frac{\\sum fx}{\\sum f}, \\quad \\sigma = \\sqrt{\\frac{\\sum f(x - \\bar{x})^2}{\\sum f}}',
  },
];

export const PREREQUISITES: PrereqDefinition[] = [
  {
    id: 'P1',
    titleEn: 'Prime Factorization & Common Powers',
    titleAr: 'Prime Bases & Common Powers (التحليل لعوامل أولية والقوى الشائعة)',
    labId: 'PowerDecoderLab',
    quickRuleLatex: '8=2^3, \\ 9=3^2, \\ 16=2^4, \\ 25=5^2, \\ 27=3^3, \\ 64=2^6, \\ 125=5^3',
    egyptianSummary: 'قبل أي مسألة Exponents، لازم تفك الأرقام الكبيرة زي $8, 9, 27, 64, 125$ لـ Prime Bases ($2, 3, 5$).',
    probeQuestion: {
      promptEn: 'Rewrite $9$ and $27$ as powers of $3$: what is $9 = 3^?$ and $27 = 3^?$',
      options: [
        { id: 'a', latex: '9 = 3^2, \\ 27 = 3^3' },
        { id: 'b', latex: '9 = 3^3, \\ 27 = 3^2' },
        { id: 'c', latex: '9 = 3^2, \\ 27 = 3^9' },
        { id: 'd', latex: '9 = 3^4, \\ 27 = 3^3' },
      ],
      correctId: 'a',
      explanationAr: 'ممتاز! Prime Base $3$: $9 = 3^2$ و $27 = 3^3$.',
    },
  },
  {
    id: 'P2',
    titleEn: 'Signed Numbers & Squaring Negatives',
    titleAr: 'Signed Numbers & Squaring Negatives (قواعد الإشارات وتربيع السالب)',
    labId: 'ParabolaVertexLab',
    quickRuleLatex: '(-3)^2 = +9, \\quad -3^2 = -9, \\quad (-a)(-b) = +ab',
    egyptianSummary: 'السالب جوه القوس مع Even Power بيقلب موجب $(+9)$، إنما لو السالب برّه القوس بيفضل سالب $(-9)$.',
    probeQuestion: {
      promptEn: 'What is the value of $(-4)^2 + (-2)$?',
      options: [
        { id: 'a', latex: '-18' },
        { id: 'b', latex: '14' },
        { id: 'c', latex: '-14' },
        { id: 'd', latex: '18' },
      ],
      correctId: 'b',
      explanationAr: '$(-4)^2 = +16$، ولما نضيف $(-2)$ يبقى $16 - 2 = 14$.',
    },
  },
  {
    id: 'P3',
    titleEn: 'Factorization (HCF, Diff of Squares, Trinomial, Cubes)',
    titleAr: 'Factorization (التحليل: HCF، Difference of Squares، Trinomial، Cubes)',
    labId: 'AlgebraTilesFactorLab',
    quickRuleLatex: 'x^2-a^2=(x-a)(x+a), \\quad x^3-8=(x-2)(x^2+2x+4)',
    egyptianSummary: 'الـ Factorization هو مفتاح وحدة Algebra كلها! ابدأ بالـ HCF (العامل المشترك) الأول، وبعدين Difference of Squares أو Trinomial.',
    probeQuestion: {
      promptEn: 'Factorize $x^2 - 5x + 6$ completely:',
      options: [
        { id: 'a', latex: '(x - 2)(x - 3)' },
        { id: 'b', latex: '(x + 2)(x + 3)' },
        { id: 'c', latex: '(x - 6)(x + 1)' },
        { id: 'd', latex: '(x - 1)(x - 6)' },
      ],
      correctId: 'a',
      explanationAr: 'في الـ Trinomial بندور على رقمين ضربهم $+6$ ومجموعهم $-5$: هما $-2$ و $-3$.',
    },
  },
  {
    id: 'P4',
    titleEn: 'Linear Equations & Cross-Multiplication',
    titleAr: 'Linear Equations & Cross-Multiplication (المعادلات الخطية والمقص)',
    labId: 'SimilarityRadarLab',
    quickRuleLatex: '\\frac{a}{b} = \\frac{c}{d} \\iff a \\cdot d = b \\cdot c',
    egyptianSummary: 'في Cross-Multiplication (المقص) اضرب الرقم في القوس كله (مش أول حد بس!).',
    probeQuestion: {
      promptEn: 'If $\\frac{x + 3}{10} = \\frac{1}{2}$, what is $x$?',
      options: [
        { id: 'a', latex: 'x = 2' },
        { id: 'b', latex: 'x = 5' },
        { id: 'c', latex: 'x = 7' },
        { id: 'd', latex: 'x = 1' },
      ],
      correctId: 'a',
      explanationAr: 'بالـ Cross-Multiplication: $2(x + 3) = 10 \\Rightarrow x + 3 = 5 \\Rightarrow x = 2$.',
    },
  },
  {
    id: 'P5',
    titleEn: 'Corresponding Vertices & Alternate (Z) / V.O.A (X) Angles',
    titleAr: 'Corresponding Vertices & Alternate Z / V.O.A X (الرؤوس المتناظرة والزوايا)',
    labId: 'SimilarityRadarLab',
    quickRuleLatex: '\\overline{AB} \\parallel \\overline{DC} \\Rightarrow \\angle A = \\angle C \\ (\\text{Alternate } Z)',
    egyptianSummary: 'في الـ Similarity، ترتيب حروف المثلثين بيحدد الـ Corresponding Sides، والـ Parallel بيدي Alternate Z والتقاطع بيدي V.O.A X.',
    probeQuestion: {
      promptEn: 'If $\\triangle ABE \\sim \\triangle CDE$, which side corresponds to $\\overline{AE}$?',
      options: [
        { id: 'a', latex: '\\overline{CD}' },
        { id: 'b', latex: '\\overline{DE}' },
        { id: 'c', latex: '\\overline{CE}' },
        { id: 'd', latex: '\\overline{BD}' },
      ],
      correctId: 'c',
      explanationAr: 'الحرف الأول والتالث في $ABE$ هما $AE$، يبقى الـ Corresponding side في $CDE$ هو $CE$.',
    },
  },
  {
    id: 'P6',
    titleEn: 'Coordinate Plane & Negative Reciprocal',
    titleAr: 'Coordinate Plane (x, y) & Negative Reciprocal (المقلوب بعكس الإشارة)',
    labId: 'SlopeCompassLab',
    quickRuleLatex: 'm_1 = \\frac{a}{b} \\Rightarrow m_{\\perp} = -\\frac{b}{a}',
    egyptianSummary: 'عشان تجيب الـ Perpendicular Slope (Negative Reciprocal): اقلب الكسر واعكس الإشارة! مثلاً $\\frac{3}{4} \\to -\\frac{4}{3}$.',
    probeQuestion: {
      promptEn: 'What is the negative reciprocal (perpendicular slope) of $m = \\frac{3}{4}$?',
      options: [
        { id: 'a', latex: '\\frac{4}{3}' },
        { id: 'b', latex: '-\\frac{3}{4}' },
        { id: 'c', latex: '-\\frac{4}{3}' },
        { id: 'd', latex: '\\frac{3}{4}' },
      ],
      correctId: 'c',
      explanationAr: 'اقلب $\\frac{3}{4}$ تبقى $\\frac{4}{3}$، واعكس الإشارة تبقى $-\\frac{4}{3}$.',
    },
  },
  {
    id: 'P7',
    titleEn: 'Pythagorean Theorem & Special Angles (30°, 45°, 60°)',
    titleAr: 'Pythagorean Theorem (فيثاغورث) & Special Angles (30°, 45°, 60°)',
    labId: 'TrigRightTriangleLab',
    quickRuleLatex: 'c = \\sqrt{a^2 + b^2}, \\quad a = \\sqrt{c^2 - b^2}',
    egyptianSummary: 'عشان تجيب الـ Hypotenuse (الوتر) اجمع المربعين تحت الجذر، وعشان تجيب Leg (ضلع قائمة) اطرح الصغير من الوتر.',
    probeQuestion: {
      promptEn: 'In a right triangle with hypotenuse $13\\text{ cm}$ and one leg $5\\text{ cm}$, find the other leg:',
      options: [
        { id: 'a', latex: '8\\text{ cm}' },
        { id: 'b', latex: '12\\text{ cm}' },
        { id: 'c', latex: '18\\text{ cm}' },
        { id: 'd', latex: '14\\text{ cm}' },
      ],
      correctId: 'b',
      explanationAr: 'بما إننا عايزين Leg نطرح: $\\sqrt{13^2 - 5^2} = \\sqrt{169 - 25} = \\sqrt{144} = 12\\text{ cm}$.',
    },
  },
  {
    id: 'P8',
    titleEn: 'Ordering Data, Quartiles (Q₁, Q₃) & Statistical Tables',
    titleAr: 'Ordering Data, Quartiles (Q₁, Q₃) & Stats Tables (ترتيب البيانات والجداول)',
    labId: 'StatsDispersionLab',
    quickRuleLatex: '\\text{Sort first!} \\quad Q_1 = \\text{Median(lower)}, \\ Q_3 = \\text{Median(upper)}',
    egyptianSummary: 'أول خطوة للـ IQR هي ترتيب الأرقام تصاعدياً؛ وفي جدول الـ Standard Deviation لازم مجموع $(x - \\bar{x}) = 0$ كعلامة تأكيد!',
    probeQuestion: {
      promptEn: 'Order the values $12, 7, 15, 9, 11$ and find the median:',
      options: [
        { id: 'a', latex: '15' },
        { id: 'b', latex: '11' },
        { id: 'c', latex: '9' },
        { id: 'd', latex: '12' },
      ],
      correctId: 'b',
      explanationAr: 'بعد الترتيب: $7, 9, 11, 12, 15 \\Rightarrow$ الـ Median (الرقم اللي في النص) هو $11$.',
    },
  },
];

export interface GlossaryTerm {
  term: string;
  meaningAr: string;
  egyptianTip: string;
  microExampleLatex: string;
}

/** Backwards-compatible export backed by the canonical Bilingual Glossary */
export const MATH_GLOSSARY: GlossaryTerm[] = BILINGUAL_GLOSSARY.map((g: BilingualGlossaryEntry) => ({
  term: g.term,
  meaningAr: g.meaningAr,
  egyptianTip: g.egyptianExample,
  microExampleLatex: g.formulaLatex || '',
}));

export const ERROR_CATEGORY_LABELS: Record<ErrorCategory, { ar: string; en: string; color: string }> = {
  Conceptual: { ar: 'Conceptual (فهم المفهوم)', en: 'Conceptual', color: '#E11D48' },
  RuleSelection: { ar: 'Rule Selection (اختيار القانون)', en: 'Rule Selection', color: '#D97706' },
  Procedural: { ar: 'Procedural (تسلسل الخطوات)', en: 'Procedural', color: '#0284C7' },
  AlgebraicManipulation: { ar: 'Factorization & Algebra (تبسيط وتحليل)', en: 'Algebraic Manipulation', color: '#7C3AED' },
  Calculation: { ar: 'Calculation & Signs (حساب وإشارات)', en: 'Calculation', color: '#EA580C' },
  EnglishComprehension: { ar: 'English Math Term (مصطلح إنجليزي)', en: 'English Term', color: '#0D9488' },
  VisualInterpretation: { ar: 'Diagram Reading (قراءة الرسم الهندسي)', en: 'Visual Reading', color: '#2563EB' },
  Careless: { ar: 'Careless Slip (تسرّع بسيط)', en: 'Careless Slip', color: '#64748B' },
};

export const GUARANTEED_WRITTEN_SKILLS: {
  skillId: SkillId;
  titleEn: string;
  titleAr: string;
  marks: number;
  modelsCount: number;
  tipAr: string;
}[] = [
  {
    skillId: 'U4.S2',
    titleEn: 'Standard Deviation (σ) & Mean (x̄)',
    titleAr: 'Standard Deviation (σ) — جدول الانحراف المعياري والوسط الحسابي',
    marks: 3,
    modelsCount: 8,
    tipAr: 'موجود في الـ 8 نماذج كلهم! جدول منظم + الجذر التربيعي $\\sigma$ = 3 Marks مضمونة.',
  },
  {
    skillId: 'U2.S5',
    titleEn: 'Rational Simplification & Domain',
    titleAr: 'Rational Simplification & Domain — تبسيط الكسور الجبرية والمجال',
    marks: 3,
    modelsCount: 8,
    tipAr: 'Factorize (حلل) ← Domain Shield (طلع المجال قبل الشطب) ← Cancel & Simplify.',
  },
  {
    skillId: 'U3.S5',
    titleEn: 'Equation of a Straight Line',
    titleAr: 'Straight Line Equation — معادلة الخط المستقيم (y = mx + c)',
    marks: 3,
    modelsCount: 8,
    tipAr: 'هات الـ Slope ($m$) ثم عوّض بالـ Point $(x, y)$ عشان تجيب الـ y-intercept ($c$).',
  },
  {
    skillId: 'U3.S1',
    titleEn: 'Triangle Similarity Proof (AA / SAS)',
    titleAr: 'Triangle Similarity Proof — برهان تشابه المثلثات (AA / SAS)',
    marks: 3,
    modelsCount: 7,
    tipAr: 'AA (Alternate Z أو V.O.A X) أو SAS (Common Angle + 2 Sides) ثم نسب الـ Corresponding Sides بالترتيب.',
  },
  {
    skillId: 'U2.S2',
    titleEn: 'Graphing Quadratic Parabola & Vertex',
    titleAr: 'Quadratic Parabola & Vertex — رسم الدالة التربيعية ومحور التماثل',
    marks: 3,
    modelsCount: 6,
    tipAr: 'الجدول متماثل حوالين الـ Vertex $(h,k)$! اكتب Axis of Symmetry ($x=h$) و Min/Max value ($k$).',
  },
];

export const FOUR_WEEK_STUDY_PLAN: {
  week: number;
  titleAr: string;
  focusSkills: SkillId[];
  targetModels: number[];
  goalAr: string;
}[] = [
  {
    week: 1,
    titleAr: 'الأسبوع 1: Powers & Exponents (الأسس) + Statistics (الإحصاء و Standard Deviation)',
    focusSkills: ['U1.S1', 'U1.S2', 'U1.S3', 'U4.S1', 'U4.S2'],
    targetModels: [1, 2],
    goalAr: 'إتقان Unit 1 و Unit 4 + حل Models 1 & 2 في وضع التعلم (Learning Mode).',
  },
  {
    week: 2,
    titleAr: 'الأسبوع 2: Algebra — Quadratics, Domain Shield & Rational Fractions',
    focusSkills: ['U2.S1', 'U2.S2', 'U2.S3', 'U2.S4', 'U2.S5', 'U2.S6'],
    targetModels: [3, 4],
    goalAr: 'تحويل Rational Simplification و Parabola Graphing لمهارات مضمونة 100% في Models 3 & 4.',
  },
  {
    week: 3,
    titleAr: 'الأسبوع 3: Geometry, Similarity Proofs, Trig Ratios & Straight Line',
    focusSkills: ['U3.S1', 'U3.S2', 'U3.S3', 'U3.S4', 'U3.S5'],
    targetModels: [5, 6],
    goalAr: 'إتقان Similarity (AA/SAS)، Trig Ratios، و Straight Line Equation في Models 5 & 6.',
  },
  {
    week: 4,
    titleAr: 'الأسبوع 4: Full Exam Rehearsals — بروفات الامتحان الكامل (30/30)',
    focusSkills: ['U2.S2', 'U2.S5', 'U3.S1', 'U3.S5', 'U4.S2'],
    targetModels: [7, 8],
    goalAr: 'خوض Timed Exam Mode الكامل في Models 7 & 8 ومراجعة كل الـ Flash-Checks.',
  },
];

export function getSkillById(id: SkillId): SkillDefinition {
  return SKILLS.find((s) => s.id === id) || SKILLS[0];
}

export function getPrereqById(id: PrereqId): PrereqDefinition {
  return PREREQUISITES.find((p) => p.id === id) || PREREQUISITES[0];
}
