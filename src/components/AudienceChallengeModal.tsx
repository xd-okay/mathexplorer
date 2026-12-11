import React, { useState } from 'react';
import { X, Zap, Trophy, CheckCircle2, AlertTriangle, ArrowRight, RotateCcw } from 'lucide-react';
import { isPrimeFast, factorize } from '../utils/mathEngines';
import { MathTex } from './MathTex';
import { LabId } from './ResearchLabsSection';

interface AudienceChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToLab: (lab: LabId) => void;
}

export const AudienceChallengeModal: React.FC<AudienceChallengeModalProps> = ({
  isOpen,
  onClose,
  onJumpToLab,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [collatzGuess, setCollatzGuess] = useState<number | null>(null);
  const [sliderN, setSliderN] = useState<number>(12);
  const [chosenRole, setChosenRole] = useState<'algo' | 'ml' | 'crypto' | 'sim' | null>(null);

  if (!isOpen) return null;

  const eulerValue = sliderN * sliderN + sliderN + 41;
  const eulerPrime = isPrimeFast(eulerValue);
  const caughtCounterexample = !eulerPrime;

  const resetAll = () => {
    setStep(1);
    setCollatzGuess(null);
    setSliderN(12);
    setChosenRole(null);
  };

  const roleResults: Record<
    'algo' | 'ml' | 'crypto' | 'sim',
    { title: string; field: string; lab: LabId; pitch: string }
  > = {
    algo: {
      title: 'Охотник за арифметическими структурами',
      field: 'Теория чисел (приоритет развития ИМММ)',
      lab: 'ulam',
      pitch:
        'Твой конёк — быстрые алгоритмы, решета и графы. В науке ты можешь искать экстремальные простые полиномы и проверять гипотезы на миллиардах чисел.',
    },
    ml: {
      title: 'Архитектор AI-моделей в чистой математике',
      field: 'Алгебраическая геометрия × Machine Learning',
      lab: 'elliptic',
      pitch:
        'Именно про тебя сказал К. М. Туленбаев: «Нужны специалисты на Python, нейронные сети, TensorFlow» — искать скрытые закономерности в рангах кривых и уравнениях.',
    },
    crypto: {
      title: 'Исследователь алгебраических кривых и полей',
      field: 'Алгебраическая геометрия и конечные поля F_p',
      lab: 'elliptic',
      pitch:
        'От современной криптографии ECC до открытой проблемы тысячелетия Бёрча — Свиннертон-Дайера всего один шаг.',
    },
    sim: {
      title: 'Исследователь символьных и физических структур',
      field: 'Неассоциативные алгебры и матмоделирование ИМММ',
      lab: 'algebra',
      pitch:
        'Ты можешь программировать символьные проверки полиномиальных тождеств в алгебрах Новикова и Ли или моделировать уравнения матфизики.',
    },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-xl surface-solid rounded-3xl p-5 sm:p-7 shadow-2xl border border-sky-500/35 relative max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-400 text-slate-950">
              <Zap className="w-4 h-4 fill-current" />
            </span>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-500">
                Интерактив с аудиторией • Раунд {step} из 3
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-main">
                60 секунд в роли математика-исследователя
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl surface-nested text-dim hover:text-main cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STEP 1: COLLATZ INTUITION */}
        {step === 1 && (
          <div className="mt-5 space-y-4">
            <p className="text-xs sm:text-sm text-sub leading-relaxed">
              <strong className="text-main">Эксперимент №1 (Интуиция против динамики):</strong> В задаче Коллатца чётное число делится на <code className="font-mono">2</code>, а нечётное заменяется на <code className="font-mono">3n + 1</code>. Числу <strong className="text-sky-500 font-mono">26</strong> нужно всего <strong className="text-main">10 шагов</strong>, чтобы дойти до <code className="font-mono">1</code> (максимум по пути — 40).
            </p>
            <div className="p-4 rounded-2xl surface-nested text-sm font-bold text-main">
              Как думаешь, сколько шагов понадобится соседнему числу <span className="text-amber-500 font-mono">27</span>?
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { val: 11, label: 'Около 11 шагов', sub: 'Соседнее же число' },
                { val: 24, label: 'Около 24 шагов', sub: 'Чуть дольше из-за нечётности' },
                { val: 111, label: '111 шагов!', sub: 'Взлёт до 9 232 перед падением' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setCollatzGuess(opt.val)}
                  className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                    collatzGuess === opt.val
                      ? 'bg-sky-500/20 border-sky-500'
                      : 'surface-nested hover:border-sky-500/40'
                  }`}
                >
                  <div className="text-sm font-bold text-main">{opt.label}</div>
                  <div className="text-[11px] text-dim mt-0.5">{opt.sub}</div>
                </button>
              ))}
            </div>

            {collatzGuess !== null && (
              <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 space-y-2 text-xs">
                <div className="font-bold text-main">
                  {collatzGuess === 111
                    ? 'Точно в цель! У тебя отличная математическая интуиция!'
                    : 'Сюрприз! Правильный ответ — 111 шагов и взлёт до высоты 9 232!'}
                </div>
                <p className="text-sub">
                  Вручную на бумаге такой взрыв легко принять за уход в бесконечность, а программа на Python проверяет всю орбиту за 0.01 миллисекунды.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="mt-2 w-full py-2.5 px-4 rounded-xl bg-sky-500 text-slate-950 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Дальше: Раунд 2 — сломай гипотезу кодом</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: BREAK EULER'S CONJECTURE */}
        {step === 2 && (
          <div className="mt-5 space-y-4">
            <p className="text-xs sm:text-sm text-sub leading-relaxed">
              <strong className="text-main">Эксперимент №2 (Эксперимент vs Доказательство):</strong> Знаменитый многочлен Леонарда Эйлера <MathTex tex="f(n) = n^2 + n + 41" /> при <code className="font-mono">n = 0, 1, 2, ..., 39</code> выдаёт сплошные простые числа! Потяни ползунок вправо и лично найди <strong className="text-rose-400">контрпример</strong>, где формула рушится:
            </p>

            <div className="p-4 rounded-2xl surface-nested space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span>n = {sliderN}</span>
                <span>f({sliderN}) = {eulerValue}</span>
              </div>
              <input
                type="range"
                min={0}
                max={43}
                value={sliderN}
                onChange={(e) => setSliderN(Number(e.target.value))}
                className="w-full"
              />

              <div
                className={`p-3 rounded-xl text-xs font-mono font-bold flex items-center gap-2 ${
                  eulerPrime
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                }`}
              >
                {eulerPrime ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Пока простое ({eulerValue}). Тяни дальше к 40!</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      ПОЙМАН КОНТРПРИМЕР! При n = {sliderN}: {eulerValue} = {factorize(eulerValue)} (составное!)
                    </span>
                  </>
                )}
              </div>
            </div>

            {caughtCounterexample && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2 text-xs">
                <div className="font-bold text-main">
                  Главный вывод нашего проекта:
                </div>
                <p className="text-sub">
                  Даже 40 или 1 000 000 успешных тестов в коде <strong>не заменяют строгое доказательство</strong>, но всего один найденный программой контрпример мгновенно опровергает ложную гипотезу!
                </p>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="mt-2 w-full py-2.5 px-4 rounded-xl bg-emerald-500 text-slate-950 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Финал: узнай свою роль в науке ИМММ</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: MATCH IT PROFILE */}
        {step === 3 && (
          <div className="mt-5 space-y-4">
            <p className="text-xs sm:text-sm text-sub">
              <strong className="text-main">Финальный шаг:</strong> Что тебе ближе всего в программировании и технологиях?
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { id: 'algo' as const, title: 'Python, алгоритмы и олимпиадные задачи' },
                { id: 'ml' as const, title: 'AI / Machine Learning / TensorFlow' },
                { id: 'crypto' as const, title: 'Кибербезопасность, криптография и сети' },
                { id: 'sim' as const, title: 'Моделирование, математика и C++/SymPy' },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setChosenRole(r.id);
                    setStep(4);
                  }}
                  className="p-4 rounded-2xl surface-nested hover:border-sky-500 border text-left text-xs font-bold text-main transition cursor-pointer"
                >
                  {r.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: PERSONAL RESULT CARD */}
        {step === 4 && chosenRole && (
          <div className="mt-5 space-y-4">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-sky-500/15 to-indigo-500/15 border border-sky-500/40 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-extrabold">
                <Trophy className="w-3.5 h-3.5" />
                Эксперимент пройден! Твой научный профиль:
              </div>
              <h4 className="text-lg font-extrabold text-main">
                {roleResults[chosenRole].title}
              </h4>
              <div className="text-xs font-semibold text-sky-500">
                Рекомендуемое направление: {roleResults[chosenRole].field}
              </div>
              <p className="text-xs text-sub leading-relaxed">
                {roleResults[chosenRole].pitch}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onJumpToLab(roleResults[chosenRole].lab);
                  onClose();
                  setTimeout(() => {
                    document.getElementById('labs')?.scrollIntoView({ behavior: 'smooth' });
                  }, 80);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm cursor-pointer"
              >
                Открыть мою лабораторию на сайте
              </button>
              <button
                type="button"
                onClick={resetAll}
                className="p-3 rounded-xl surface-nested text-sub hover:text-main cursor-pointer"
                title="Пройти заново"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
