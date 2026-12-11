import React, { useState } from 'react';
import { Sparkles, Code2, BookOpen, HelpCircle, Cpu } from 'lucide-react';
import { SAMPLE_ACADEMIC_PAPERS } from '../data/scienceData';
import { decodeAcademicPaper, DecodedPaperResult } from '../services/ai';
import { RichMathText } from './MathTex';

const INITIAL_DECODED: DecodedPaperResult = {
  itAnalogy:
    'Представь кастомный класс векторов с перегруженным оператором умножения `x * y`, где порядок скобок `(x * y) * z` и `x * (y * z)` даёт разные результаты, но ошибка не случайна: разница (ассоциатор) не меняется при перестановке `x` и `y`, а умножение справа можно менять местами `(x * y) * z == (x * z) * y`. Математики ИМММ описывают все возможные «таблицы умножения» таких алгебр и их симметрии (автоморфизмы) — примерно как в CS классифицируют все неизоморфные графы или конечные автоматы.',
  mathPrerequisites: [
    'Линейная алгебра: базисные векторы, матрицы линейных преобразований и тензоры структурных констант',
    'Абстрактная алгебра: кольца, поля, билинейные отображения и автоморфизмы структур',
    'Компьютерная алгебра: символьное решение систем полиномиальных уравнений (базисы Грёбнера)',
  ],
  pythonExperimentIdea:
    'Задать в Python + SymPy общий 2D или 3D тензор умножения с неизвестными коэффициентами c_{ij}^k, автоматически сгенерировать полиномиальные уравнения из тождеств Новикова и найти все нетривиальные решения.',
  questionsForSupervisor: [
    'В каких размерностях классификация алгебр Новикова уже полностью завершена, а для каких подклассов (например, нильпотентных) открыт вычислительный поиск?',
    'Используете ли вы в отделе алгебры ИМММ пакеты Maple, SageMath или Python/SymPy для проверки тождеств и отсева изоморфных структур?',
  ],
};

export const PaperDecoderSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(SAMPLE_ACADEMIC_PAPERS[0].id);
  const [inputText, setInputText] = useState<string>(SAMPLE_ACADEMIC_PAPERS[0].abstractText);
  const [decoded, setDecoded] = useState<DecodedPaperResult>(INITIAL_DECODED);
  const [loading, setLoading] = useState<boolean>(false);
  const [modelUsed, setModelUsed] = useState<string>('Gemini AI готов');

  const handleSelectSample = (id: string, text: string) => {
    setSelectedId(id);
    setInputText(text);
  };

  const handleDecode = async () => {
    if (!inputText.trim() || loading) return;
    setLoading(true);
    try {
      const res = await decodeAcademicPaper(inputText);
      setDecoded(res.data);
      setModelUsed(res.isFallback ? 'Локальный декодер' : res.modelUsed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="decoder" className="section-block p-4 sm:p-8 space-y-5">
      {/* Clean Block Header */}
      <div className="space-y-1 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-2 text-xs font-mono text-sky-600 dark:text-sky-400 font-semibold">
          <span>БЛОК 03</span>
          <span>•</span>
          <span>ИИ-ДЕКОДЕР НАУЧНЫХ СТАТЕЙ (ACADEMIC → IT)</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-main">
          Переводчик научных текстов на язык IT-студента
        </h2>
        <p className="text-xs sm:text-sm text-sub max-w-3xl">
          Выбери готовую тему из направлений ИМММ или вставь любую сложную аннотацию статьи, чтобы разложить её на структуры данных, базовые темы и идею эксперимента на Python.
        </p>
      </div>

      {/* Horizontal Scrollable Sample Selector */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {SAMPLE_ACADEMIC_PAPERS.map((paper) => {
          const active = selectedId === paper.id;
          return (
            <button
              key={paper.id}
              type="button"
              onClick={() => handleSelectSample(paper.id, paper.abstractText)}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-left transition cursor-pointer shrink-0 max-w-[250px] ${
                active
                  ? 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 border-transparent font-semibold'
                  : 'surface-nested text-sub hover:text-main border-transparent'
              }`}
            >
              <div className={`text-[10px] truncate ${active ? 'opacity-85' : 'text-dim'}`}>
                {paper.direction} • {paper.badge}
              </div>
              <div className="text-xs font-semibold truncate">{paper.title}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Input Area */}
        <div className="lg:col-span-5 surface-nested rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-main">Текст статьи / теоремы</span>
            <span className="text-[11px] font-mono text-dim">{modelUsed}</span>
          </div>

          <textarea
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              setSelectedId('custom');
            }}
            rows={7}
            placeholder="Вставьте сложный абзац из математической статьи..."
            className="w-full p-3 rounded-xl surface-solid text-xs text-main leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500/40 resize-y"
          />

          <button
            type="button"
            onClick={handleDecode}
            disabled={loading || !inputText.trim()}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Разбираю структуру текста...' : 'Расшифровать для IT-студента'}</span>
          </button>
        </div>

        {/* 4 Clean Output Blocks */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2 surface-nested rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
              <Cpu className="w-3.5 h-3.5" />
              <span>1. Суть задачи на языке программиста</span>
            </div>
            <div className="text-xs sm:text-sm text-main">
              <RichMathText text={decoded.itAnalogy} />
            </div>
          </div>

          <div className="surface-nested rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-main">
              <BookOpen className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>2. Базовые темы</span>
            </div>
            <ul className="space-y-1.5 text-xs text-sub">
              {decoded.mathPrerequisites.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-[11px] font-bold text-sky-600 dark:text-sky-400 shrink-0">
                    {idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-nested rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-main">
              <Code2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>3. Что проверить на Python</span>
            </div>
            <div className="text-xs text-sub leading-relaxed">
              <RichMathText text={decoded.pythonExperimentIdea} />
            </div>
          </div>

          <div className="sm:col-span-2 surface-nested rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-main">
              <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
              <span>4. Вопросы научному руководителю</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-main">
              {decoded.questionsForSupervisor.map((q, idx) => (
                <div key={idx} className="p-3 rounded-xl surface-solid">
                  «{q}»
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
