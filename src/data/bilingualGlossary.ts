export interface BilingualGlossaryEntry {
  term: string;
  aliases?: string[];
  meaningAr: string;
  egyptianExample: string;
  formulaLatex?: string;
  category: 'verb' | 'algebra' | 'powers' | 'geometry' | 'trig' | 'lines' | 'stats';
}

export const BILINGUAL_GLOSSARY: BilingualGlossaryEntry[] = [
  // ===== English Exam Action Verbs & Stem Phrases =====
  {
    term: 'Find in the simplest form',
    aliases: ['in the simplest form', 'in simplest form', 'Simplify to the simplest form', 'simplest form'],
    meaningAr: 'اختصر المسألة لأبسط صورة ممكنة (تحليل + شطب المتشابه)',
    egyptianExample: 'حلل البسط والمقام، جيب الـ Domain الأول، وبعدين اشطب الأقواس المتشابهة.',
    formulaLatex: '\\frac{x^2-4}{x-2} = x+2 \\quad (x \\neq 2)',
    category: 'verb',
  },
  {
    term: 'Stating its domain',
    aliases: ['showing its domain', 'state its domain', 'stating the domain'],
    meaningAr: 'مع كتابة الـ Domain (المجال: الأرقام الممنوعة اللي تخلي المقام = صفر)',
    egyptianExample: 'قبل أي اختصار، اكتب $\\mathbb{R} - \\{\\text{أصفار المقام}\\}$ وإلا تخسر درجة!',
    formulaLatex: 'D_f = \\mathbb{R} - \\{\\text{zeros of denominator}\\}',
    category: 'verb',
  },
  {
    term: 'Prove that',
    aliases: ['Show that'],
    meaningAr: 'أثبت بالخطوات الرياضية (برهان مرتب خطوة خطوة)',
    egyptianExample: 'في التشابه أثبت AA أو SAS، وفي الدوال أثبت نفس أبسط صورة ونفس الـ Domain.',
    category: 'verb',
  },
  {
    term: 'is undefined',
    aliases: ['undefined'],
    meaningAr: 'غير معرّفة (المقام بيساوي صفر عند الرقم ده!)',
    egyptianExample: 'لو قالك $f(2)$ is undefined يبقى لو عوضت بـ $x=2$ في المقام يطلع صفر.',
    formulaLatex: '\\text{Denominator} = 0',
    category: 'verb',
  },
  {
    term: 'In terms of x',
    aliases: ['in terms of'],
    meaningAr: 'بدلالة الـ $x$ (يعني الإجابة النهائية هيطلع فيها حرف $x$ عادي)',
    egyptianExample: 'متستغربش لو الناتج طلع $\\frac{x+1}{x-3}$ مش رقم — هو طالبها in terms of $x$.',
    category: 'verb',
  },
  {
    term: 'Passes through',
    aliases: ['passing through'],
    meaningAr: 'الخط المستقيم بيمر بالنقطة دي (عوض بيها في $y=mx+c$ عشان تجيب $c$)',
    egyptianExample: 'عوض بـ $(x, y)$ مكان $x$ و $y$ في معادلة الخط المستقيم.',
    formulaLatex: 'y = mx + c',
    category: 'verb',
  },
  {
    term: 'Parallel to',
    aliases: ['parallel'],
    meaningAr: 'موازي لـ (يعني نفس الميل بالظبط: $m_1 = m_2$)',
    egyptianExample: 'لو الخطين parallel يبقى ميل الأول = ميل التاني، وفي الهندسة يدي زوايا Z متبادلة.',
    formulaLatex: 'm_1 = m_2',
    category: 'lines',
  },
  {
    term: 'Perpendicular to',
    aliases: ['perpendicular'],
    meaningAr: 'عمودي على (اقلب الكسر وغيّر الإشارة: $m_1 \\times m_2 = -1$)',
    egyptianExample: 'لو ميل خط $\\frac{3}{4}$ يبقى العمودي عليه $-\\frac{4}{3}$ (اقلب واعكس الإشارة).',
    formulaLatex: 'm_1 \\times m_2 = -1',
    category: 'lines',
  },
  {
    term: 'Solution set',
    aliases: ['Solve in'],
    meaningAr: 'مجموعة الحل S.S. (لازم تكتب الرقم جوه أقواس مجموعة $\\{\\dots\\}$)',
    egyptianExample: 'لو الرقم اللي طلع ممنوع في الـ Domain يبقى الـ Solution set = $\\varnothing$.',
    formulaLatex: '\\text{S.S.} = \\{2\\} \\text{ or } \\varnothing',
    category: 'verb',
  },
  {
    term: 'Represent graphically',
    aliases: ['graphically'],
    meaningAr: 'ارسم المنحنى على الشبكة البيانية (اعمل جدول، ارسم النقط، وصّل بإيدك)',
    egyptianExample: 'حدد الـ Vertex الأول وكمّل جدول النقط المتماثلة حواليه وبعدين ارسم المنحنى.',
    category: 'verb',
  },
  {
    term: 'Standard form',
    meaningAr: 'الصورة القياسية لمعادلة الخط المستقيم ($ax + by = c$)',
    egyptianExample: 'بعد ما تجيب $y = 2x + 2$ انقل الـ $x$ والـ $y$ في طرف واحد: $2x - y = -2$.',
    formulaLatex: 'ax + by = c',
    category: 'lines',
  },

  // ===== Unit 1: Powers & Exponents =====
  {
    term: 'Prime Base',
    aliases: ['prime bases', 'same base'],
    meaningAr: 'الأساس الأولي (فك الأرقام الكبيرة لأصلها: $2, 3, 5, 7$)',
    egyptianExample: 'فك $8=2^3$ و $9=3^2$ و $18=2 \\times 3^2$ عشان الأساسات تتشابه وتختصر.',
    formulaLatex: '8^x = (2^3)^x = 2^{3x}',
    category: 'powers',
  },
  {
    term: 'Exponent',
    aliases: ['Power', 'Powers'],
    meaningAr: 'الأس / القوة (الرقم الصغير اللي فوق الأساس)',
    egyptianExample: 'في $(a^m)^n$ اضرب الأسين $m \\times n$، وفي الضرب بنفس الأساس اجمع الأسس.',
    formulaLatex: '(a^m)^n = a^{m \\times n}',
    category: 'powers',
  },

  // ===== Unit 2: Algebra, Quadratics & Rational Functions =====
  {
    term: 'Vertex',
    aliases: ['vertex point', 'vertex of the curve'],
    meaningAr: 'رأس المنحنى $(h, k)$ — نقطة التحوّل (أوطى قاع أو أعلى قمة)',
    egyptianExample: 'من $(x-h)^2+k$ اعكس إشارة اللي جوه القوس وخد اللي برّه زي ما هو، أو $h = \\frac{-b}{2a}$.',
    formulaLatex: 'h = \\frac{-b}{2a}, \\quad k = f(h)',
    category: 'algebra',
  },
  {
    term: 'Axis of symmetry',
    meaningAr: 'محور التماثل (الخط الرأسي اللي بيقسم المنحنى نصين متماثلين: $x = h$)',
    egyptianExample: 'لازم تكتبه معادلة $x = h$ مش رقم لوحده!',
    formulaLatex: 'x = h',
    category: 'algebra',
  },
  {
    term: 'Maximum or minimum value',
    aliases: ['minimum or maximum value', 'maximum value', 'minimum value'],
    meaningAr: 'القيمة العظمى أو الصغرى (هي رقم الـ $y$ في رأس المنحنى، يعني $k$)',
    egyptianExample: 'لو معامل $x^2$ موجب المنحنى لفوق (Minimum = $k$)، ولو سالب لتحت (Maximum = $k$).',
    formulaLatex: 'a>0 \\Rightarrow \\text{Min}=k, \\quad a<0 \\Rightarrow \\text{Max}=k',
    category: 'algebra',
  },
  {
    term: 'Set of zeroes',
    aliases: ['set of zeros', 'real zeros', 'zeroes', 'zeros'],
    meaningAr: 'مجموعة أصفار الدالة (قيم $x$ اللي تخلي البسط = صفر بشرط متخليش المقام = صفر)',
    egyptianExample: 'للكسر: أصفار البسط ناقص أصفار المقام! وللثابت زي $f(x)=3$ الأصفار = $\\varnothing$.',
    formulaLatex: 'Z(f) = Z(\\text{Num}) - Z(\\text{Den})',
    category: 'algebra',
  },
  {
    term: 'Common domain',
    meaningAr: 'المجال المشترك لدالتين ($\mathbb{R}$ ناقص أصفار مقام الأولى والتانية مع بعض)',
    egyptianExample: 'لمّ كل الأرقام الممنوعة من المقامين في قوس واحد من غير تكرار.',
    formulaLatex: 'D_1 \\cap D_2 = \\mathbb{R} - (Z(Q_1) \\cup Z(Q_2))',
    category: 'algebra',
  },
  {
    term: 'Domain',
    meaningAr: 'المجال (الأرقام المسموح نعوض بيها = $\\mathbb{R}$ ناقص أصفار المقام)',
    egyptianExample: 'لكثيرة الحدود المجال $\\mathbb{R}$. للكسر استبعد اللي يخلي المقام = صفر قبل الاختصار!',
    formulaLatex: 'D_f = \\mathbb{R} - \\{\\text{Denominator}=0\\}',
    category: 'algebra',
  },
  {
    term: 'Reciprocal',
    aliases: ['multiplicative inverse'],
    meaningAr: 'المقلوب / المعكوس الضربي (اقلب الكسر: اللي فوق تحت واللي تحت فوق)',
    egyptianExample: 'في الـ Reciprocal $g(x)=\\frac{1}{f(x)}$ بنمنع أصفار البسط والمقام مع بعض!',
    formulaLatex: 'D(f^{-1}) = \\mathbb{R} - (Z(\\text{Num}) \\cup Z(\\text{Den}))',
    category: 'algebra',
  },
  {
    term: 'Numerator',
    meaningAr: 'البسط (اللي فوق خط الكسر)',
    egyptianExample: 'في القسمة $\\div$ أصفار بسط الكسر التاني كمان بتتمنع في الـ Domain!',
    category: 'algebra',
  },
  {
    term: 'Denominator',
    meaningAr: 'المقام (اللي تحت خط الكسر — ممنوع يساوي صفر أبداً!)',
    egyptianExample: 'أول حاجة بنحللها عشان نطلع الأرقام الممنوعة في الـ Domain.',
    category: 'algebra',
  },
  {
    term: 'Divisor',
    meaningAr: 'المقسوم عليه (الكسر التاني اللي بعد علامة $\\div$)',
    egyptianExample: 'في القسمة: ممنوعات المجال = مقام الأول + مقام التاني + بسط التاني (الـ Divisor).',
    category: 'algebra',
  },
  {
    term: 'Factorization',
    aliases: ['factor', 'factorise', 'factorize'],
    meaningAr: 'التحليل (فك المقدار لأقواس مضروبة في بعض)',
    egyptianExample: 'ابدأ دايماً بالـ HCF (العامل المشترك)، وبعدين فرق مربعين أو ثلاثي أو مكعبين.',
    category: 'algebra',
  },
  {
    term: 'HCF',
    aliases: ['Common Factor'],
    meaningAr: 'العامل المشترك الأعلى (اسحب أصغر $x$ وأكبر رقم مشترك برّه القوس الأول)',
    egyptianExample: 'مثلاً $x^2 + 7x = x(x+7)$ و $2x^2 - 6x = 2x(x-3)$.',
    formulaLatex: '2x^2 - 6x = 2x(x-3)',
    category: 'algebra',
  },
  {
    term: 'Difference of Squares',
    meaningAr: 'فرق بين مربعين $x^2 - a^2 = (x-a)(x+a)$',
    egyptianExample: 'قوسين واحد سالب وواحد موجب. انتبه: $x^2 + 4$ (مجموع مربعين) مبيتحللش في $\\mathbb{R}$!',
    formulaLatex: 'x^2 - a^2 = (x-a)(x+a)',
    category: 'algebra',
  },
  {
    term: 'Trinomial',
    meaningAr: 'المقدار الثلاثي $x^2 + bx + c$ (رقمين حاصل ضربهم $c$ ومجموعهم $b$)',
    egyptianExample: 'في $x^2 - 5x + 6$: رقمين ضربهم $6$ ومجموعهم $-5$ هما $-2, -3$.',
    formulaLatex: 'x^2 - 5x + 6 = (x-2)(x-3)',
    category: 'algebra',
  },
  {
    term: 'Difference of Cubes',
    meaningAr: 'فرق بين مكعبين $x^3 - a^3$ (قوس صغير + قوس كبير مبيتحللش)',
    egyptianExample: '$x^3 - 8 = (x-2)(x^2+2x+4)$، والقوس الكبير أصفاره $\\varnothing$ دايماً.',
    formulaLatex: 'x^3 - 8 = (x-2)(x^2+2x+4)',
    category: 'algebra',
  },
  {
    term: 'Constant Term',
    meaningAr: 'الحد المطلق (الرقم اللي لوحده من غير $x$ — وبيدّي تقاطع المنحنى مع محور $Y$)',
    egyptianExample: 'في $f(x)=x^2-3x-5$ الحد المطلق $-5$ يبقى تقاطع محور $Y$ هو $(0,-5)$.',
    category: 'algebra',
  },
  {
    term: 'Coefficient',
    meaningAr: 'المعامل (الرقم المضروب في $x$ أو $x^2$)',
    egyptianExample: 'في $2x^2 - 8x + 7$: معامل $x^2$ هو $a=2$، ومعامل $x$ هو $b=-8$.',
    category: 'algebra',
  },

  // ===== Unit 3: Similarity, Dilation, Trig & Straight Line =====
  {
    term: 'Scale factor',
    aliases: ['dilation factor', 'factor of dilation', 'scale ratio'],
    meaningAr: 'معامل التكبير/التصغير $k$ = الصورة ÷ الأصل (Image ÷ Original)',
    egyptianExample: 'لو $k > 1$ تكبير (Enlargement)، لو $0 < k < 1$ تصغير (Reduction).',
    formulaLatex: 'k = \\frac{x\'}{x} = \\frac{y\'}{y}',
    category: 'geometry',
  },
  {
    term: 'Dilation',
    meaningAr: 'التمدد (تكبير أو تصغير الشكل بضرب كل إحداثي في $k$)',
    egyptianExample: 'مركز التمدد نقطة الأصل $O(0,0)$: اضرب $(x,y)$ في $k$ تطلع $(kx, ky)$.',
    formulaLatex: '(x, y) \\mapsto (kx, ky)',
    category: 'geometry',
  },
  {
    term: 'Origin point',
    aliases: ['origin'],
    meaningAr: 'نقطة الأصل $O(0, 0)$ (تقاطع محوري $X$ و $Y$)',
    egyptianExample: 'لما مركز التمدد يكون الـ Origin point بنضرب الإحداثيات في $k$ مباشرة.',
    formulaLatex: 'O(0, 0)',
    category: 'geometry',
  },
  {
    term: 'Similar',
    aliases: ['similarity'],
    meaningAr: 'متشابهان ($\\sim$): الزوايا المتناظرة متساوية والأضلاع المتناظرة متناسبة',
    egyptianExample: 'ترتيب الحروف في $\\triangle ABC \\sim \\triangle DEF$ مقدس! خد النسب بنفس الترتيب.',
    formulaLatex: '\\frac{AB}{DE} = \\frac{BC}{EF} = \\frac{AC}{DF}',
    category: 'geometry',
  },
  {
    term: 'Corresponding sides',
    aliases: ['corresponding angles', 'corresponding side'],
    meaningAr: 'الأضلاع / الزوايا المتناظرة (اللي في نفس الترتيب في اسم المثلثين)',
    egyptianExample: 'في $\\triangle ABC \\sim \\triangle DEF$: الضلع $AB$ يناظر $DE$ والزاوية $B$ تناظر $E$.',
    category: 'geometry',
  },
  {
    term: 'Perimeter',
    aliases: ['perimeters'],
    meaningAr: 'المحيط (مجموع أطوال أضلاع الشكل — ونسبة المحيطين = نفس نسبة الضلعين)',
    egyptianExample: 'لو نسبة الأضلاع $2:3$ يبقى نسبة المحيطين برضه $2:3$ (مش مربّعها!).',
    formulaLatex: '\\frac{P_1}{P_2} = \\frac{s_1}{s_2}',
    category: 'geometry',
  },
  {
    term: 'Alternate interior angles',
    meaningAr: 'زوايا متبادلة داخلياً (حرف Z مع التوازي — متساوية في القياس)',
    egyptianExample: 'أول ما تشوف $AB \\parallel DC$ دور على حرف Z عشان تثبت تشابه AA.',
    category: 'geometry',
  },
  {
    term: 'Vertically opposite angles',
    meaningAr: 'زوايا متقابلة بالرأس (حرف X — متساوية دايماً في القياس)',
    egyptianExample: 'تقاطع خطين في نقطة $E$ يدي زاويتين متقابلتين بالرأس V.O.A فوراً.',
    category: 'geometry',
  },
  {
    term: 'Bisects',
    meaningAr: 'ينصّف (بيقسم الزاوية أو الضلع لنصّين قد بعض بالظبط)',
    egyptianExample: 'لو $\\overline{BC}$ bisects $\\angle ABD$ يبقى نصين الزاوية متساويين وتقدر تثبت SAS.',
    category: 'geometry',
  },
  {
    term: 'Rhombus',
    meaningAr: 'المعيّن (أضلاعه الـ 4 متساوية، وأقطاره متعامدة يعني $m_1 \\times m_2 = -1$)',
    egyptianExample: 'افتكر: مساحة المعيّن = القاعدة × الارتفاع، والزوايا المتتالية مجموعها $180^\\circ$.',
    category: 'geometry',
  },
  {
    term: 'Parallelogram',
    meaningAr: 'متوازي الأضلاع (كل ضلعين متقابلين متوازيين ومتساويين في الطول)',
    egyptianExample: 'التوازي بيدي نفس الميل وبيدي زوايا متبادلة حرف Z في مسائل التشابه.',
    category: 'geometry',
  },
  {
    term: 'Right-angled triangle',
    meaningAr: 'مثلث قائم الزاوية ($90^\\circ$ — جاهز لفيثاغورث و $\\sin, \\cos, \\tan$)',
    egyptianExample: 'الضلع اللي قصاد زاوية $90^\\circ$ هو الـ Hypotenuse (الوتر — أطول ضلع).',
    category: 'trig',
  },
  {
    term: 'Hypotenuse',
    meaningAr: 'الوتر (أطول ضلع في المثلث القائم — قصاد زاوية $90^\\circ$)',
    egyptianExample: 'في فيثاغورث: لو ناقص الوتر اجمع المربعين، لو ناقص ضلع قائمة اطرح.',
    formulaLatex: 'c = \\sqrt{a^2 + b^2}',
    category: 'trig',
  },
  {
    term: 'Opposite',
    meaningAr: 'المقابل (الضلع اللي في وش الزاوية اللي واقف عندها)',
    egyptianExample: '$\\sin\\theta = \\frac{\\text{Opposite}}{\\text{Hypotenuse}}$، و $\\tan\\theta = \\frac{\\text{Opposite}}{\\text{Adjacent}}$.',
    category: 'trig',
  },
  {
    term: 'Adjacent',
    meaningAr: 'المجاور (الضلع اللي جنب الزاوية ومش الوتر)',
    egyptianExample: '$\\cos\\theta = \\frac{\\text{Adjacent}}{\\text{Hypotenuse}}$.',
    category: 'trig',
  },
  {
    term: 'Acute angle',
    meaningAr: 'زاوية حادة (قياسها بين $0^\\circ$ و $90^\\circ$)',
    egyptianExample: 'لو $\\sin A = \\cos B$ والزاويتين acute يبقى $A + B = 90^\\circ$.',
    category: 'trig',
  },
  {
    term: 'Complementary angles',
    meaningAr: 'زاويتان متتامتان (مجموعهم $90^\\circ$، ودايماً $\\sin A = \\cos B$)',
    egyptianExample: 'مثلاً $\\sin 40^\\circ = \\cos 50^\\circ$ لأن $40 + 50 = 90^\\circ$.',
    formulaLatex: '\\sin A = \\cos B \\iff A + B = 90^\\circ',
    category: 'trig',
  },
  {
    term: 'Slope',
    meaningAr: 'الميل $m$ (فرق الصادات على فرق السينات، أو $\\tan\\theta$، أو $\\frac{-a}{b}$)',
    egyptianExample: 'الخط الأفقي ميله $0$، والرأسي (العمودي على محور $x$) ميله Undefined.',
    formulaLatex: 'm = \\frac{y_2-y_1}{x_2-x_1} = \\tan\\theta = \\frac{-a}{b}',
    category: 'lines',
  },
  {
    term: 'Negative Reciprocal',
    meaningAr: 'المقلوب بعكس الإشارة (ميل الخط العمودي $m_\\perp = -\\frac{1}{m}$)',
    egyptianExample: 'لو الميل $\\frac{3}{4}$ اقلبه واعكس إشارته يبقى $-\\frac{4}{3}$.',
    formulaLatex: 'm_\\perp = -\\frac{1}{m}',
    category: 'lines',
  },
  {
    term: 'y-intercept',
    aliases: ['Y-axis', 'y-axis'],
    meaningAr: 'الجزء المقطوع من محور الصادات $c$ (النقطة $(0, c)$ لما $x = 0$)',
    egyptianExample: 'في $y = mx + c$ الرقم $c$ هو الـ y-intercept.',
    formulaLatex: 'y = mx + c \\Rightarrow (0, c)',
    category: 'lines',
  },
  {
    term: 'positive direction of the x-axis',
    aliases: ['x-axis'],
    meaningAr: 'الاتجاه الموجب لمحور السينات ($x$-axis) — الزاوية معاه $\\tan\\theta = m$',
    egyptianExample: 'لو قالك makes an angle $45^\\circ$ with the positive direction of x-axis يبقى $m = \\tan 45^\\circ = 1$.',
    formulaLatex: 'm = \\tan\\theta',
    category: 'lines',
  },

  // ===== Unit 4: Statistics =====
  {
    term: 'Interquartile Range',
    aliases: ['IQR'],
    meaningAr: 'المدى الربيعي $\\text{IQR} = Q_3 - Q_1$ (الربيع الأعلى ناقص الربيع الأدنى)',
    egyptianExample: 'رتّب الأرقام الأول! اقسمها نصين واستبعد الوسيط لو العدد فردي، وبعدين $Q_3 - Q_1$.',
    formulaLatex: '\\text{IQR} = Q_3 - Q_1',
    category: 'stats',
  },
  {
    term: 'Lower quartile',
    aliases: ['Q1', 'Quartiles'],
    meaningAr: 'الربيع الأدنى $Q_1$ (وسيط النص الأول من البيانات بعد الترتيب)',
    egyptianExample: 'لو قالك $Q_1 = 29$ و $\\text{IQR} = 8.5$ يبقى $Q_3 = 29 + 8.5 = 37.5$.',
    category: 'stats',
  },
  {
    term: 'Upper quartile',
    aliases: ['Q3'],
    meaningAr: 'الربيع الأعلى $Q_3$ (وسيط النص التاني من البيانات بعد الترتيب)',
    egyptianExample: '$Q_3 = Q_1 + \\text{IQR}$.',
    category: 'stats',
  },
  {
    term: 'Range',
    meaningAr: 'المدى = أكبر قيمة ناقص أصغر قيمة ($\\text{Max} - \\text{Min}$)',
    egyptianExample: 'لو الـ Range = صفر معناها كل الأرقام متساوية بالظبط!',
    formulaLatex: '\\text{Range} = \\text{Max} - \\text{Min}',
    category: 'stats',
  },
  {
    term: 'Stem-and-leaf',
    aliases: ['stem-and-leaf diagram', 'stem-and-leaf plot'],
    meaningAr: 'مخطط الساق والأوراق (الـ Key بيعرفك إزاي تقرا الرقم زي $2\\mid 8 = 28$)',
    egyptianExample: 'أول رقم فوق هو الأصغر وآخر رقم تحت هو الأكبر، والمدى = الكبير ناقص الصغير.',
    category: 'stats',
  },
  {
    term: 'Arithmetic mean',
    aliases: ['mean'],
    meaningAr: 'الوسط الحسابي $\\bar{x}$ (مجموع القيم ÷ عددهم، أو $\\frac{\\sum fx}{\\sum f}$ في الجدول)',
    egyptianExample: 'أول خطوة دايماً قبل ما تعمل جدول الـ Standard Deviation.',
    formulaLatex: '\\bar{x} = \\frac{\\sum x}{n} \\text{ or } \\frac{\\sum fx}{\\sum f}',
    category: 'stats',
  },
  {
    term: 'Standard deviation',
    meaningAr: 'الانحراف المعياري $\\sigma$ (مقياس التشتت بالجدول والجذر التربيعي)',
    egyptianExample: 'احسب $\\bar{x}$، اعمل الجدول، اجمع عمود $(x-\\bar{x})^2$، اقسم على $n$ وخد الجذر!',
    formulaLatex: '\\sigma = \\sqrt{\\frac{\\sum (x-\\bar{x})^2}{n}}',
    category: 'stats',
  },
  {
    term: 'Frequency distribution',
    meaningAr: 'جدول التوزيع التكراري (قيم $x$ وتكرارها $f$ — بنقسم على $\\sum f$ مش عدد الأعمدة!)',
    egyptianExample: 'انتبه: في الجدول التكراري بنضرب $f \\times (x-\\bar{x})^2$ ونقسم على $\\sum f$.',
    formulaLatex: '\\sigma = \\sqrt{\\frac{\\sum f(x-\\bar{x})^2}{\\sum f}}',
    category: 'stats',
  },
];

export interface GlossaryMatcherEntry {
  phrase: string;
  entry: BilingualGlossaryEntry;
}

/** Flattened longest-first list of all terms + aliases for clean regex highlighting */
export const GLOSSARY_MATCHERS: GlossaryMatcherEntry[] = (() => {
  const list: GlossaryMatcherEntry[] = [];
  const seen = new Set<string>();
  for (const entry of BILINGUAL_GLOSSARY) {
    const candidates = [entry.term, ...(entry.aliases || [])];
    for (const phrase of candidates) {
      const key = phrase.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push({ phrase, entry });
      }
    }
  }
  return list.sort((a, b) => b.phrase.length - a.phrase.length);
})();

/** Find all unique glossary entries appearing inside an English stem */
export function findMatchingGlossaryTerms(text: string): BilingualGlossaryEntry[] {
  if (!text) return [];
  const lower = text.toLowerCase();
  const matched: BilingualGlossaryEntry[] = [];
  const seenTerms = new Set<string>();
  for (const m of GLOSSARY_MATCHERS) {
    if (seenTerms.has(m.entry.term)) continue;
    const escaped = m.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<![a-zA-Z])${escaped}(?![a-zA-Z])`, 'i');
    if (re.test(lower)) {
      seenTerms.add(m.entry.term);
      matched.push(m.entry);
    }
  }
  return matched;
}
