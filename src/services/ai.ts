// Gemini AI Service for MathExplorer:
// 1. Socratic Research Mentor (inside laboratories)
// 2. Academic -> IT Paper Decoder
// 3. Research Supervisor Pitch & Email Generator

const DEFAULT_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

const MODEL_CHAIN = ['gemini-3.5-flash', 'gemini-3-flash-preview', 'gemini-flash-latest'];

export function getStoredApiKey(): string {
  try {
    return localStorage.getItem('mathexplorer_api_key') || DEFAULT_API_KEY;
  } catch {
    return DEFAULT_API_KEY;
  }
}

export function setStoredApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem('mathexplorer_api_key', key.trim());
    } else {
      localStorage.removeItem('mathexplorer_api_key');
    }
  } catch {
    // ignore storage errors
  }
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

async function callGemini(
  systemInstruction: string,
  turns: ChatTurn[],
  temperature = 0.45,
  jsonMode = false
): Promise<{ text: string; modelUsed: string }> {
  const apiKey = getStoredApiKey();

  const contents = turns.map((t) => ({
    role: t.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: t.content }],
  }));

  let lastError: unknown = null;

  for (const model of MODEL_CHAIN) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 22000);

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

      const body: Record<string, unknown> = {
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents,
        generationConfig: {
          temperature,
          maxOutputTokens: 1200,
          ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
        },
      };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        const errTxt = await res.text();
        throw new Error(`HTTP ${res.status}: ${errTxt.slice(0, 180)}`);
      }

      const data = (await res.json()) as GeminiResponse;
      const text =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || '')
          .join('')
          .trim() || '';

      if (text) {
        return { text, modelUsed: model };
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Не удалось получить ответ от Gemini API');
}

// ============================================================================
// 1. SOCRATIC RESEARCH MENTOR
// ============================================================================

export async function askSocraticMentor(params: {
  labTitle: string;
  labStateSummary: string;
  history: ChatTurn[];
  userMessage: string;
}): Promise<{ reply: string; modelUsed: string; isFallback: boolean }> {
  const sys = `Ты — Сократический Научный Руководитель из Института математики и математического моделирования (ИМММ, Алматы) на платформе MathExplorer.
Твоя миссия основана на принципе ведущего научного сотрудника ИМММ Кайсара Маратовича Туленбаева:
«Математика начинается с любопытства, а ИИ помогает будущему учёному тогда, когда учит ставить правильные вопросы».

Контекст текущей лаборатории студента IT-специальности:
- Лаборатория: ${params.labTitle}
- Текущие параметры и результаты эксперимента на экране: ${params.labStateSummary}

Жёсткие правила ответа:
1. Пиши на грамотном, живом русском языке, лаконично (до 130–160 слов). Используй формулы в формате $...$ там, где уместно.
2. НЕ выдавай сухой энциклопедический пересказ и НЕ решай всё за студента. Действуй как мудрый научный руководитель:
   - Отметь конкретную деталь из его текущих чисел/графика;
   - Покажи границу между вычислительным экспериментом (проверкой на Python) и строгим математическим доказательством;
   - Закончи ответ ОДНИМ острым, конкретным наводящим вопросом или мини-экспериментом, который студент прямо сейчас может проверить на графике или в Python-окне лаборатории.`;

  const turns: ChatTurn[] = [
    ...params.history.slice(-6),
    { role: 'user', content: params.userMessage },
  ];

  try {
    const { text, modelUsed } = await callGemini(sys, turns, 0.5, false);
    return { reply: text, modelUsed, isFallback: false };
  } catch {
    return {
      reply: buildMentorFallback(params.labTitle, params.labStateSummary),
      modelUsed: 'offline-scientific-fallback',
      isFallback: true,
    };
  }
}

function buildMentorFallback(labTitle: string, state: string): string {
  if (labTitle.includes('Коллатц')) {
    return `Отличное наблюдение на текущих данных (${state}). В задаче $3n + 1$ чётный шаг всегда уменьшает число минимум вдвое, а нечётный шаг $3n+1$ всегда даёт **чётное** число, поэтому следующий шаг сразу делит его на $2$: фактически $n \\mapsto (3n+1)/2 \\approx 1.5n$.\n\n**Вопрос научного руководителя:** почему соседние числа (как $26$ и $27$) дают настолько разную высоту пика, и попробуешь ли ты в Python-блоке проверить, какой остаток по модулю $4$ или $8$ у рекордсменов по числу шагов?`;
  }
  if (labTitle.includes('Улама') || labTitle.includes('Теория чисел')) {
    return `Посмотри на диагонали спирали Улама (${state}): движение по диагонали из центра соответствует квадратичным многочленам вида $f(n) = 4n^2 + bn + c$. Некоторые такие многочлены (как $n^2 + n + 41$ Эйлера) порождают аномально высокую плотность простых чисел!\n\n**Исследовательский вопрос:** может ли непостоянный многочлен с целыми коэффициентами выдавать *только* простые числа при всех $n \\in \\mathbb{N}$, или можно легко подобрать такое $n$, при котором $f(n)$ гарантированно станет составным?`;
  }
  if (labTitle.includes('Эллиптическ')) {
    return `На текущей эллиптической кривой (${state}) геометрическая операция проведения секущей через рациональные точки $P$ и $Q$ снова даёт рациональную точку $R = P \\oplus Q$ — так возникает абелева группа рациональных точек $E(\\mathbb{Q})$.\n\n**Вопрос для проверки:** обрати внимание на количество точек над конечным полем $\\mathbb{F}_p$. Насколько близко число точек $\\#E(\\mathbb{F}_p)$ держится к $p + 1$ при смене простого $p$, и выполняется ли оценка Хассе $|\\#E(\\mathbb{F}_p) - (p+1)| \\le 2\\sqrt{p}$?`;
  }
  return `В неассоциативной алгебре (${state}) привычный программисту закон расстановки скобок $(a \\cdot b) \\cdot c = a \\cdot (b \\cdot c)$ перестаёт работать — ассоциатор не равен нулю. Но хаоса не возникает: вместо ассоциативности структура подчиняется строгим полиномиальным тождествам (Якоби или Новикова).\n\n**Мини-задача:** попробуй подобрать в Python-окне такие ненулевые векторы $a, b, c$, при которых ассоциатор обратится в $0$, и сформулируй гипотезу — когда три элемента всё-таки ассоциируют?`;
}

// ============================================================================
// 2. ACADEMIC PAPER -> IT DECODER
// ============================================================================

export interface DecodedPaperResult {
  itAnalogy: string;
  mathPrerequisites: string[];
  pythonExperimentIdea: string;
  questionsForSupervisor: string[];
}

export async function decodeAcademicPaper(
  rawAcademicText: string
): Promise<{ data: DecodedPaperResult; modelUsed: string; isFallback: boolean }> {
  const sys = `Ты — научный переводчик платформы MathExplorer (Алматы, проект по вовлечению IT-студентов в математические исследования ИМММ).
Студент-программист присылает сложную аннотацию математической статьи или формулировку теоремы.
Верни СТРОГО валидный JSON без markdown-обёрток следующей структуры:
{
  "itAnalogy": "Объяснение сути задачи понятным IT-студенту языком (через структуры данных, алгоритмы, типы, графы, вычисления или криптографию), 3-4 предложения, можно с $LaTeX$.",
  "mathPrerequisites": ["Тема 1 (коротко зачем нужна)", "Тема 2", "Тема 3"],
  "pythonExperimentIdea": "Конкретная идея вычислительного эксперимента на Python (SymPy / NumPy / SageMath / PyTorch), который студент может написать за вечер, чтобы пощупать эту задачу руками.",
  "questionsForSupervisor": ["Умный вопрос №1 научному руководителю по этой теме", "Умный вопрос №2 о вычислительной части задачи"]
}`;

  try {
    const { text, modelUsed } = await callGemini(
      sys,
      [{ role: 'user', content: `Разбери научный фрагмент для IT-студента:\n\n${rawAcademicText}` }],
      0.35,
      true
    );
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(cleaned) as DecodedPaperResult;
    if (parsed.itAnalogy && Array.isArray(parsed.mathPrerequisites)) {
      return { data: parsed, modelUsed, isFallback: false };
    }
    throw new Error('Malformed JSON');
  } catch {
    return {
      data: {
        itAnalogy:
          'Представь пользовательский тип данных с перегруженным оператором умножения `*`, где порядок скобок `(a * b) * c` и `a * (b * c)` возвращает разные объекты, но выполняется строгое инвариантное правило (контракт интерфейса). Математики классифицируют все возможные таблицы умножения таких структур и ищут их инварианты — точно так же, как в CS классифицируют конечные автоматы или структуры графов.',
        mathPrerequisites: [
          'Линейная алгебра: базис, размерность пространства и матрицы линейных операторов',
          'Абстрактная алгебра: кольца, поля, билинейные операции и гомоморфизмы',
          'Символьные вычисления (Computer Algebra): представление полиномов в коде',
        ],
        pythonExperimentIdea:
          'Задать на Python (с библиотекой SymPy) тензор структурных констант размерности 2 или 3 с символьными параметрами и автоматически решить систему полиномиальных уравнений, проверяющую выполнение тождества на базисных векторах.',
        questionsForSupervisor: [
          'Для каких малых размерностей эта задача уже решена аналитически, а где открыт поиск примеров и контрпримеров на компьютере?',
          'Можно ли использовать пакеты символьной алгебры (SymPy / SageMath / Gröbner bases) для автоматической фильтрации структурных констант в вашей текущей задаче?',
        ],
      },
      modelUsed: 'offline-decoder-fallback',
      isFallback: true,
    };
  }
}

// ============================================================================
// 3. RESEARCH SUPERVISOR PITCH & EMAIL GENERATOR
// ============================================================================

export async function generateSupervisorPitch(params: {
  studentName: string;
  university: string;
  courseYear: string;
  skills: string[];
  targetDirection: string;
  completedLab: string;
}): Promise<{ emailText: string; modelUsed: string; isFallback: boolean }> {
  const sys = `Ты помогаешь студенту IT-специальности из Алматы составить грамотное, вежливое и конкретное первое письмо потенциальному научному руководителю (в Институт математики и математического моделирования — ИМММ или на кафедру математики КазНУ / КБТУ).
Письмо должно быть:
- Уважительным, академичным, без воды и без пафоса (до 170 слов);
- Показывать, что студент уже проявил любопытство и провёл небольшой вычислительный эксперимент на Python;
- Чётко предлагать свои навыки программирования для участия в научном семинаре или вычислительной части проекта;
- С темой письма (Subject) в первой строке.`;

  const prompt = `Данные студента:
- Имя: ${params.studentName || 'Студент IT-направления'}
- Вуз и курс: ${params.university}, ${params.courseYear}
- Технический стек: ${params.skills.join(', ')}
- Интересующее математическое направление: ${params.targetDirection}
- Проведённый предварительный эксперимент в MathExplorer: ${params.completedLab}

Составь готовое письмо научному руководителю.`;

  try {
    const { text, modelUsed } = await callGemini(
      sys,
      [{ role: 'user', content: prompt }],
      0.45,
      false
    );
    return { emailText: text, modelUsed, isFallback: false };
  } catch {
    const fallback = `Тема: Участие в научном семинаре / вычислительная помощь в исследованиях (${params.targetDirection})

Уважаемый(ая) [Имя Отчество научного руководителя]!

Меня зовут ${params.studentName || '[Ваше Имя]'}, я студент ${params.courseYear} IT-направления (${params.university}). Меня заинтересовали исследования в области «${params.targetDirection}», которые развиваются в Институте математики и математического моделирования.

Чтобы познакомиться с темой на практике, я провёл небольшой вычислительный эксперимент («${params.completedLab}») и разобрал, как программные модели помогают проверять математические гипотезы и искать закономерности. Мой рабочий стек: ${params.skills.join(', ')}.

Скажите, пожалуйста, можно ли посетить ваш научный семинар или получить небольшую стартовую вычислительную задачу (на Python / SymPy / численное моделирование) и список базовой литературы, чтобы попробовать свои силы под вашим руководством?

С уважением,
${params.studentName || '[Ваше Имя]'}
${params.university}, ${params.courseYear}`;
    return { emailText: fallback, modelUsed: 'offline-template-fallback', isFallback: true };
  }
}
