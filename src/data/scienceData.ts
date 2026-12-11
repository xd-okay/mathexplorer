// Authentic research data grounded in the IMMM Almaty field study & K. M. Tulenbaev interview (27.11.2026)

export interface InterviewChapter {
  id: number;
  timeSec: number;
  timeLabel: string;
  title: string;
  summary: string;
  tag: string;
}

export const INTERVIEW_CHAPTERS: InterviewChapter[] = [
  {
    id: 1,
    timeSec: 0,
    timeLabel: '0:00',
    title: 'Вступление и визит в ИМММ (27.11.2026)',
    summary: 'Знакомство с ведущим научным сотрудником ИМММ и преподавателем КазНУ Кайсаром Маратовичем Туленбаевым.',
    tag: 'ИМММ Алматы',
  },
  {
    id: 2,
    timeSec: 13.8,
    timeLabel: '0:14',
    title: 'Уровень науки Казахстана и студенты в проектах',
    summary: 'Высокий уровень исследований и участие бакалавров и магистрантов в научных грантах с руководителями.',
    tag: 'Опровержение мифа',
  },
  {
    id: 3,
    timeSec: 45.9,
    timeLabel: '0:46',
    title: 'Каким направлениям не хватает развития?',
    summary: 'Сильные школы диффуров и алгебры vs потребность развивать теорию чисел и алгебраическую геометрию.',
    tag: 'Главная проблема',
  },
  {
    id: 4,
    timeSec: 82.8,
    timeLabel: '1:23',
    title: 'Зачем математике студенты-айтишники?',
    summary: 'Близость мехмата и ФИТ, востребованность кода на Python: «Студенты-айтишники нужны в математике».',
    tag: 'IT × Math',
  },
  {
    id: 5,
    timeSec: 117.7,
    timeLabel: '1:58',
    title: '«Математика начинается с любопытства»',
    summary: 'Совет студентам Алматы: не бояться сложности, брать интересную задачу и работать с научным руководителем.',
    tag: 'Мотивация',
  },
  {
    id: 6,
    timeSec: 142.0,
    timeLabel: '2:22',
    title: 'Финал репортажа и благодарность эксперту',
    summary: 'Итоги встречи в Институте математики и математического моделирования.',
    tag: 'Финал',
  },
];

export interface SamplePaper {
  id: string;
  badge: string;
  direction: string;
  title: string;
  abstractText: string;
}

export const SAMPLE_ACADEMIC_PAPERS: SamplePaper[] = [
  {
    id: 'novikov',
    badge: 'Профиль эксперта ИМММ',
    direction: 'Неассоциативная алгебра',
    title: 'Полиномиальные тождества и классификация алгебр Новикова малой размерности',
    abstractText:
      'Пусть A — конечномерная левосимметрическая алгебра над полем характеристики нуль, удовлетворяющая тождеству правой коммутативности (x∘y)∘z = (x∘z)∘y (алгебра Новикова), где ассоциатор (x,y,z) = (x∘y)∘z − x∘(y∘z) симметричен по первым двум аргументам: (x,y,z) = (y,x,z). Исследуются структурные константы нильпотентных и разрешимых алгебр Новикова, их группа автоморфизмов Aut(A) и вложимость в дифференциальные коммутативные кольца.',
  },
  {
    id: 'number_theory',
    badge: 'Точка роста №1 (из интервью)',
    direction: 'Теория чисел',
    title: 'Асимптотическое распределение простых значений квадратичных полиномов и гипотеза Буньяковского',
    abstractText:
      'Рассматривается неприводимый примитивный многочлен f(x) ∈ ℤ[x] со старшим положительным коэффициентом, для которого НОД значений {f(n) : n ∈ ℕ} равен 1. Согласно эвристике Харди — Литтлвуда число простых значений f(n) при n ≤ X асимптотически пропорционально C(f)·Li(X), где сингулярное произведение C(f) выражается через локальные плотности вычетов f(x) ≡ 0 (mod p).',
  },
  {
    id: 'alg_geom',
    badge: 'Точка роста №2 (из интервью)',
    direction: 'Алгебраическая геометрия',
    title: 'Группа Морделла — Вейля рациональных точек эллиптических кривых и L-функции Хассе — Вейля',
    abstractText:
      'Для гладкой проективной эллиптической кривой E/ℚ в короткой форме Вейерштрасса y² = x³ + ax + b с ненулевым дискриминантом Δ = −16(4a³ + 27b²) ≠ 0 множество рациональных точек E(ℚ) образует конечно порождённую абелеву группу E(ℚ) ≅ E(ℚ)_tors ⊕ ℤ^r. Согласно гипотезе Бёрча — Свиннертон-Дайера алгебраический ранг r совпадает с порядком нуля аналитической L-функции L(E, s) в точке s = 1, определяемой через следы Фробениуса a_p = p + 1 − #E(𝔽_p).',
  },
  {
    id: 'math_phys',
    badge: 'Ведущая школа ИМММ',
    direction: 'Уравнения математической физики',
    title: 'Краевые задачи для нелинейных параболических уравнений и устойчивость разностных схем',
    abstractText:
      'В ограниченной области Ω ⊂ ℝⁿ с гладкой границей ∂Ω исследуется корректность по Адамару смешанной краевой задачи для квазилинейного уравнения теплопроводности ∂u/∂t − div(κ(u)∇u) = f(x,t). Устанавливаются априорные оценки в пространствах Соболева W₂^{1,0}(Q_T) и критерии сходимости неявных конечно-разностных аппроксимаций.',
  },
];

export interface MicroChallenge {
  id: string;
  title: string;
  mathField: string;
  itCategory: 'python' | 'ml' | 'crypto' | 'symbolic' | 'numeric';
  itCategoryLabel: string;
  level: string;
  immmRelevance: string;
  problemStatement: string;
  whatCoderDoes: string;
  starterPython: string;
  linkedLab: 'ulam' | 'elliptic' | 'collatz' | 'algebra';
}

export const MICRO_CHALLENGES: MicroChallenge[] = [
  {
    id: 'ml-ec-rank',
    title: 'ML-предсказание ранга эллиптических кривых по следам Фробениуса',
    mathField: 'Алгебраическая геометрия',
    itCategory: 'ml',
    itCategoryLabel: 'ML / TensorFlow / PyTorch',
    level: '2–4 курс IT',
    immmRelevance: 'Развитие алгебраической геометрии + применение нейросетей (прямая цитата К. М. Туленбаева)',
    problemStatement:
      'Современные математики открыли явление «бормотаний» (murmurations) эллиптических кривых: нейросеть способна улавливать скрытые волны в массивах следов Фробениуса a_p = p + 1 − #E(F_p), различая кривые ранга 0 и ранга 1.',
    whatCoderDoes:
      'Сгенерировать датасет векторов [a_2, a_3, a_5, ..., a_997] для тысяч кривых y² = x³ + ax + b на Python и обучить классификатор / визуализировать усреднённые кривые.',
    starterPython: `primes = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31]
def frobenius_vector(a, b):
    vec = []
    for p in primes:
        pts = sum(1 for x in range(p) for y in range(p) if (y*y - (x**3 + a*x + b)) % p == 0) + 1
        vec.append(p + 1 - pts)
    return vec

print("Вектор a_p для y^2 = x^3 - x + 1:", frobenius_vector(-1, 1))`,
    linkedLab: 'elliptic',
  },
  {
    id: 'novikov-symbolic',
    title: 'Автоматический поиск неассоциативных алгебр Новикова на Python',
    mathField: 'Неассоциативная алгебра',
    itCategory: 'symbolic',
    itCategoryLabel: 'Символьные вычисления (SymPy)',
    level: '1–3 курс IT',
    immmRelevance: 'Научная специализация К. М. Туленбаева и алгебраической школы ИМММ (акад. А. С. Джумадильдаев)',
    problemStatement:
      'При классификации новых алгебр в размерностях 3 и 4 вручную проверять десятки кубических уравнений на структурные константы c_{ij}^k крайне трудоёмко.',
    whatCoderDoes:
      'Написать верификатор и решатель полиномиальных систем для тензора умножения e_i ∘ e_j = ∑ c_{ij}^k e_k, отсеивающий изоморфные и ассоциативные тривиальные случаи.',
    starterPython: `# Проверка тождеств Новикова для 2D таблицы умножения
def mul(u, v):
    return (u[0]*v[0], 0.5*u[0]*v[1] + u[1]*v[0])

def assoc(x, y, z):
    l, r = mul(mul(x, y), z), mul(x, mul(y, z))
    return (l[0]-r[0], l[1]-r[1])

e1, e2 = (1.0, 0.0), (0.0, 1.0)
print("Ассоциатор (e1,e1,e2):", assoc(e1, e1, e2))`,
    linkedLab: 'algebra',
  },
  {
    id: 'prime-polynomial-hunter',
    title: 'Охота за квадратичными генераторами сверхплотных простых диагоналей',
    mathField: 'Теория чисел',
    itCategory: 'python',
    itCategoryLabel: 'Python & Алгоритмы',
    level: '1–2 курс IT',
    immmRelevance: 'Теория чисел — ключевое направление, выделенное экспертом ИМММ для роста',
    problemStatement:
      'Многочлен Эйлера n² + n + 41 даёт 40 простых подряд. А какие коэффициенты (a, b, c) дают максимальную долю простых на отрезке n ∈ [0, 1000]?',
    whatCoderDoes:
      'Реализовать быстрое решето Эратосфена и турнирный поиск полиномов f(n) = an² + bn + c, сравнив их плотность со случайными числами той же величины.',
    starterPython: `def is_p(k):
    return k > 1 and all(k % d != 0 for d in range(2, int(k**0.5)+1))

best = max(range(-60, 60), key=lambda c: sum(is_p(n*n + n + c) for n in range(100)))
cnt = sum(is_p(n*n + n + best) for n in range(100))
print(f"Лучший полином n^2 + n + {best}: {cnt}/100 простых!")`,
    linkedLab: 'ulam',
  },
  {
    id: 'ecc-crypto-audit',
    title: 'Арифметика группы точек кривой над F_p и дискретный логарифм',
    mathField: 'Алгебраическая геометрия × Криптография',
    itCategory: 'crypto',
    itCategoryLabel: 'Криптография & Security',
    level: '2–3 курс IT',
    immmRelevance: 'Мост между чистой алгебраической геометрией и прикладной кибербезопасностью',
    problemStatement:
      'Безопасность TLS и цифровых подписей ECDSA опирается на структуру циклической подгруппы точек эллиптической кривой над простым полем F_p.',
    whatCoderDoes:
      'Реализовать закон сложения P ⊕ Q по модулю p через расширенный алгоритм Евклида и исследовать порядок генератора при различных p.',
    starterPython: `p, a, b = 97, -1, 1
pts = [(x, y) for x in range(p) for y in range(p) if (y*y - (x**3 + a*x + b)) % p == 0]
print(f"Кривая над F_{p}: найдено {len(pts) + 1} точек (включая O)")`,
    linkedLab: 'elliptic',
  },
  {
    id: 'collatz-tree-graph',
    title: 'Обратное дерево Коллатца и модулярные классы рекордов',
    mathField: 'Дискретная динамика & Теория чисел',
    itCategory: 'python',
    itCategoryLabel: 'Python & Графы',
    level: '1–2 курс IT',
    immmRelevance: 'Идеальный старт для первокурсника: от графовых алгоритмов к нерешённой проблеме математики',
    problemStatement:
      'Вместо движения вниз к 1 можно строить обратный граф предков от 1: каждое число m порождает 2m и (если m ≡ 4 mod 6) ветвь (m−1)/3.',
    whatCoderDoes:
      'Построить BFS-дерево обратных орбит Коллатца и статистически проверить распределение «рекордсменов» по остаткам mod 12.',
    starterPython: `level = {1}
for depth in range(1, 10):
    nxt = {2 * x for x in level}
    nxt |= {(x - 1) // 3 for x in level if (x - 1) % 3 == 0 and ((x - 1) // 3) % 2 == 1 and (x - 1) // 3 > 1}
    level = nxt
    print(f"Глубина {depth}: {sorted(level)}")`,
    linkedLab: 'collatz',
  },
  {
    id: 'pde-heat-immm',
    title: 'Численный эксперимент для уравнения теплопроводности (школа матфизики ИМММ)',
    mathField: 'Дифференциальные уравнения и матфизика',
    itCategory: 'numeric',
    itCategoryLabel: 'Численное моделирование',
    level: '2–4 курс IT',
    immmRelevance: 'Исторически сильнейшее фундаментальное и прикладное направление ИМММ Алматы',
    problemStatement:
      'Математики доказывают теоремы существования и устойчивости решений УМФ, а программисты проверяют порог разрушения разностной схемы при нарушении условия Куранта (CFL).',
    whatCoderDoes:
      'Смоделировать 1D диффузию тепла на сетке и найти критическое отношение шага по времени Δt к Δx², при котором численное решение взрывается.',
    starterPython: `u = [0.0]*11
u[5] = 100.0  # точечный импульс тепла в центре стержня
r = 0.45      # число Куранта r = alpha * dt / dx^2 (устойчиво при r <= 0.5)
for step in range(1, 6):
    u = [0.0] + [u[i] + r*(u[i-1] - 2*u[i] + u[i+1]) for i in range(1, 10)] + [0.0]
    print(f"Шаг {step}: центр = {u[5]:.2f}, соседи = {u[4]:.2f}")`,
    linkedLab: 'collatz',
  },
];

export interface SkillOption {
  id: string;
  label: string;
  tracks: Array<'number_theory' | 'alg_geom' | 'nonassoc' | 'math_phys'>;
}

export const IT_SKILLS: SkillOption[] = [
  { id: 'python', label: 'Python и алгоритмы', tracks: ['number_theory', 'nonassoc'] },
  { id: 'ml', label: 'Machine Learning / TensorFlow / PyTorch', tracks: ['alg_geom', 'math_phys'] },
  { id: 'crypto', label: 'Криптография и кибербезопасность', tracks: ['number_theory', 'alg_geom'] },
  { id: 'linalg', label: 'Линейная алгебра и матрицы', tracks: ['nonassoc', 'math_phys'] },
  { id: 'discrete', label: 'Дискретная математика и графы', tracks: ['number_theory', 'nonassoc'] },
  { id: 'cpp_num', label: 'C++ / Численные методы и физика', tracks: ['math_phys', 'number_theory'] },
];

export interface ScienceTrackRecommendation {
  id: 'number_theory' | 'alg_geom' | 'nonassoc' | 'math_phys';
  title: string;
  badge: string;
  whyYouFit: string;
  toolsToLearn: string[];
  firstStepInAlmaty: string;
}

export const SCIENCE_TRACKS: Record<ScienceTrackRecommendation['id'], ScienceTrackRecommendation> = {
  number_theory: {
    id: 'number_theory',
    title: 'Вычислительная и аналитическая теория чисел',
    badge: 'Приоритет развития по оценке эксперта ИМММ',
    whyYouFit:
      'Твоя база в алгоритмах, дискретной математике и криптографии идеально ложится на поиск арифметических паттернов, простых чисел, L-функций и модулярных структур.',
    toolsToLearn: ['SageMath', 'SymPy (ntheory)', 'PARI/GP', 'Numba / C++ для решет'],
    firstStepInAlmaty:
      'Собрать небольшой вычислительный ноутбук по распределению простых значений полиномов и обратиться к преподавателям кафедры алгебры/математики КазНУ или научным сотрудникам ИМММ.',
  },
  alg_geom: {
    id: 'alg_geom',
    title: 'Алгебраическая геометрия, кривые и ML в арифметике',
    badge: 'Приоритет развития по оценке эксперта ИМММ',
    whyYouFit:
      'Сочетание интереса к криптографии, ML и геометрии позволяет работать с эллиптическими кривыми, конечными полями F_p и современным анализом математических датасетов (LMFDB).',
    toolsToLearn: ['SageMath (EllipticCurve)', 'PyTorch / TensorFlow', 'Macaulay2', 'База данных LMFDB'],
    firstStepInAlmaty:
      'Изучить арифметику кривых Вейерштрасса над конечными полями и предложить научному руководителю вычислительный проект на стыке кривых, криптографии и ML.',
  },
  nonassoc: {
    id: 'nonassoc',
    title: 'Неассоциативные алгебры и компьютерная алгебра',
    badge: 'Ведущая алгебраическая школа ИМММ Алматы',
    whyYouFit:
      'В Алматы работает всемирно известная алгебраическая школа (акад. А. С. Джумадильдаев, У. У. Умирбаев, в.н.с. К. М. Туленбаев), где символьные вычисления на Python напрямую помогают классифицировать алгебры Ли, Новикова и Лейбница.',
    toolsToLearn: ['SymPy (Symbolic Matrices & Groebner)', 'GAP / SageMath', 'Lean 4 (формализация)'],
    firstStepInAlmaty:
      'Написать научным сотрудникам отдела алгебры ИМММ (math.kz) или мехмата КазНУ с готовым скриптом проверки полиномиальных тождеств и попросить подключение к алгебраическому семинару.',
  },
  math_phys: {
    id: 'math_phys',
    title: 'Дифференциальные уравнения, матмоделирование и PINNs',
    badge: 'Флагманское направление ИМММ (math.kz)',
    whyYouFit:
      'Навыки линейной алгебры, численных методов и нейросетей востребованы в моделировании физических процессов и Physics-Informed Neural Networks (PINNs).',
    toolsToLearn: ['SciPy / NumPy', 'PyTorch (PINNs / DeepXDE)', 'FEniCS', 'Matplotlib'],
    firstStepInAlmaty:
      'Познакомиться с лабораториями дифференциальных уравнений и матмоделирования на math.kz и подключиться к грантовому проекту в качестве студента-вычислителя.',
  },
};
