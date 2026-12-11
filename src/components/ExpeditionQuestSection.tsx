import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Copy,
  Check,
  Clock,
  ShieldCheck,
  Bot,
  FlaskConical,
} from 'lucide-react';
import {
  computeCollatz,
  isPrimeFast,
  factorize,
  evaluateNonAssociative,
  countPointsOverFp,
} from '../utils/mathEngines';
import { MathTex, RichMathText } from './MathTex';
import { askSocraticMentor } from '../services/ai';
import { LabId } from './ResearchLabsSection';

interface ExpeditionQuestSectionProps {
  onOpenLab: (lab: LabId) => void;
}

const FERMAT_CASES = [
  { k: 0, val: '3', isPrime: true, decomposition: 'Простое число' },
  { k: 1, val: '5', isPrime: true, decomposition: 'Простое число' },
  { k: 2, val: '17', isPrime: true, decomposition: 'Простое число' },
  { k: 3, val: '257', isPrime: true, decomposition: 'Простое число' },
  { k: 4, val: '65 537', isPrime: true, decomposition: 'Простое число' },
  {
    k: 5,
    val: '4 294 967 297',
    isPrime: false,
    decomposition: '641 × 6 700 417 (Леонард Эйлер нашёл делитель 641)',
  },
];

export const ExpeditionQuestSection: React.FC<ExpeditionQuestSectionProps> = ({ onOpenLab }) => {
  const [stage, setStage] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(false);

  // Stage 1: Collatz Warmup (6 vs 7) + Anomaly Scanner (20..31 -> find 27)
  const [guess7, setGuess7] = useState<number | null>(null);
  const [probedNumbers, setProbedNumbers] = useState<number[]>([26]);
  const [activeProbe, setActiveProbe] = useState<number>(26);

  // Stage 2: Twin Traps — Euler n^2+n+41 & Fermat 2^(2^k)+1 + Methodology quiz
  const [eulerN, setEulerN] = useState<number>(15);
  const [unlockedEuler40, setUnlockedEuler40] = useState<boolean>(false);
  const [fermatTestedK5, setFermatTestedK5] = useState<boolean>(false);
  const [selectedFermatK, setSelectedFermatK] = useState<number>(0);
  const [proofAnswer, setProofAnswer] = useState<'wrong1' | 'correct' | 'wrong2' | null>(null);

  // Stage 3: Algebraic Geometry — Find both y in F_17 for x = 5 on y^2 = x^3 + 2x + 2 (mod 17)
  const [pickedYs, setPickedYs] = useState<number[]>([]);

  // Stage 4: Non-associative Novikov Algebra (K. M. Tulenbaev's field)
  const [novA1, setNovA1] = useState<number>(2);
  const [novA2, setNovA2] = useState<number>(0);
  const [novB1, setNovB1] = useState<number>(2);
  const [novB2, setNovB2] = useState<number>(0);
  const [novC1, setNovC1] = useState<number>(1);
  const [novC2, setNovC2] = useState<number>(0);

  // Stage 5: IMMM Synthesis + Personal Researcher Badge
  const [playerName, setPlayerName] = useState<string>('');
  const [itFocus, setItFocus] = useState<'algo' | 'ml' | 'crypto' | 'modeling'>('algo');
  const [immmQuiz, setImmmQuiz] = useState<'a' | 'b' | 'c' | null>(null);

  // Stage 6: Certificate & Live AI Note
  const [aiVerdict, setAiVerdict] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  useEffect(() => {
    if (!timerActive || stage === 6) return;
    const id = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerActive, stage]);

  const ensureTimer = () => {
    if (!timerActive) setTimerActive(true);
  };

  // Stage 1 computations
  const probeRun = useMemo(() => computeCollatz(activeProbe), [activeProbe]);
  const foundMonster27 = probedNumbers.includes(27);
  const stage1Complete = guess7 !== null && foundMonster27;

  // Stage 2 computations
  const eulerVal = eulerN * eulerN + eulerN + 41;
  const eulerPrime = isPrimeFast(eulerVal);
  useEffect(() => {
    if (!eulerPrime) setUnlockedEuler40(true);
  }, [eulerPrime]);
  const stage2Complete = unlockedEuler40 && fermatTestedK5 && proofAnswer === 'correct';

  // Stage 3 computations
  const correctYs = [1, 16];
  const foundY1 = pickedYs.includes(1);
  const foundY16 = pickedYs.includes(16);
  const stage3Complete = foundY1 && foundY16;
  const ecF17 = useMemo(() => countPointsOverFp(2, 2, 17), []);

  // Stage 4 computations
  const novRes = useMemo(
    () =>
      evaluateNonAssociative('novikov2d', {
        a1: novA1,
        a2: novA2,
        b1: novB1,
        b2: novB2,
        c1: novC1,
        c2: novC2,
      }),
    [novA1, novA2, novB1, novB2, novC1, novC2]
  );
  const stage4Complete = novRes.associatorNorm >= 0.5;

  // Stage 5 computations
  const stage5Complete = immmQuiz === 'b';

  const xp = useMemo(() => {
    let score = 0;
    if (guess7 === 16) score += 50;
    else if (guess7 !== null) score += 30;
    if (foundMonster27) {
      const bonus = Math.max(40, 80 - Math.max(0, probedNumbers.length - 3) * 8);
      score += bonus;
    }
    if (unlockedEuler40) score += 60;
    if (fermatTestedK5) score += 50;
    if (proofAnswer === 'correct') score += 60;
    if (foundY1) score += 45;
    if (foundY16) score += 45;
    if (stage4Complete) score += 60;
    if (immmQuiz === 'b') score += 50;
    return Math.min(500, score);
  }, [
    guess7,
    foundMonster27,
    probedNumbers.length,
    unlockedEuler40,
    fermatTestedK5,
    proofAnswer,
    foundY1,
    foundY16,
    stage4Complete,
    immmQuiz,
  ]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const trackSummary = {
    algo: {
      badge: 'Вычислительная теория чисел',
      lab: 'ulam' as LabId,
      role: 'Аналитик простых структур и алгоритмических гипотез',
      mentorHint:
        'Изучение распределения простых чисел, полиномиальных диагоналей и L-функций с помощью алгоритмов на Python.',
    },
    ml: {
      badge: 'Алгебраическая геометрия × ML',
      lab: 'elliptic' as LabId,
      role: 'Исследователь математических паттернов и нейросетей',
      mentorHint:
        'Поиск закономерностей в следах Фробениуса эллиптических кривых и физически-информированных моделях.',
    },
    crypto: {
      badge: 'Эллиптические кривые и поля F_p',
      lab: 'elliptic' as LabId,
      role: 'Специалист по арифметической геометрии и криптографии',
      mentorHint:
        'От группового закона точек кривой Вейерштрасса к криптостойким протоколам и гипотезе Бёрча — Свиннертон-Дайера.',
    },
    modeling: {
      badge: 'Неассоциативные алгебры ИМММ',
      lab: 'algebra' as LabId,
      role: 'Разработчик систем символьной и компьютерной алгебры',
      mentorHint:
        'Автоматическая классификация алгебр Новикова и Ли в традиции алгебраической школы ИМММ (Алматы).',
    },
  }[itFocus];

  const handleFinishQuest = async () => {
    setStage(6);
    setTimerActive(false);
    setLoadingAi(true);
    try {
      const res = await askSocraticMentor({
        labTitle: `Финал 5-минутной экспедиции ИМММ (${trackSummary.badge})`,
        labStateSummary: `Участник: ${playerName || 'Студент IT'}, набрано ${xp}/500 XP за ${formatTime(
          elapsedSec
        )}, выбран фокус: ${trackSummary.role}. Все 5 экспериментальных миссий (Коллатц n=27, контрпримеры Эйлера/Ферма, точки кривой над F_17, алгебра Новикова) успешно пройдены.`,
        history: [],
        userMessage:
          'Поздравь участника с прохождением экспедиции в 3–4 энергичных предложениях, отметь его выбранное направление и задай один вдохновляющий исследовательский вопрос для дальнейшей работы.',
      });
      setAiVerdict(res.reply);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleCopyResult = async () => {
    const shareText = `Экспедиция MathExplorer × ИМММ пройдена!\nУчастник: ${
      playerName || 'Студент КБТУ'
    }\nРезультат: ${xp} / 500 XP (время ${formatTime(elapsedSec)})\nМой профиль в науке: ${
      trackSummary.role
    } (${trackSummary.badge})`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleReset = () => {
    setStage(1);
    setElapsedSec(0);
    setTimerActive(false);
    setGuess7(null);
    setProbedNumbers([26]);
    setActiveProbe(26);
    setEulerN(15);
    setUnlockedEuler40(false);
    setFermatTestedK5(false);
    setSelectedFermatK(0);
    setProofAnswer(null);
    setPickedYs([]);
    setNovA1(2);
    setNovA2(0);
    setNovB1(2);
    setNovB2(0);
    setNovC1(1);
    setNovC2(0);
    setImmmQuiz(null);
    setAiVerdict('');
  };

  const stagesMeta = [
    { num: 1, short: '1. Коллатц' },
    { num: 2, short: '2. Контрпример' },
    { num: 3, short: '3. Кривая F₁₇' },
    { num: 4, short: '4. Алгебра ИМММ' },
    { num: 5, short: '5. Профиль' },
  ];

  const progressPct = stage === 6 ? 100 : ((stage - 1) / 5) * 100 + 12;

  return (
    <section id="expedition" className="section-block p-4 sm:p-8">
      {/* Clean Block Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-sky-600 dark:text-sky-400 font-semibold">
            <span>БЛОК 01</span>
            <span>•</span>
            <span>ИНТЕРАКТИВ ДЛЯ СМАРТФОНА И АУДИТОРИИ (~5 МИН)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-main">
            Научная экспедиция: 5 миссий стажёра ИМММ
          </h2>
          <p className="text-xs sm:text-sm text-sub max-w-2xl">
            Поймай аномалию Коллатца, разрушь две ложные гипотезы, найди точки эллиптической кривой, проверь неассоциативную алгебру и узнай свой научный профиль.
          </p>
        </div>

        {/* Compact Telemetry Pills */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="px-3 py-1.5 rounded-xl surface-nested flex items-center gap-1.5 text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-dim" />
            <span className="font-semibold text-main">{formatTime(elapsedSec)}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl surface-nested text-xs font-mono font-semibold text-sky-600 dark:text-sky-400">
            {xp} / 500 XP
          </div>
        </div>
      </div>

      {/* Slim Linear Progress + Horizontal Touch Stepper */}
      {stage <= 5 && (
        <div className="pt-4 pb-3 space-y-3">
          <div className="h-1.5 w-full rounded-full surface-nested overflow-hidden">
            <div
              className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {stagesMeta.map((s) => {
              const isCurr = stage === s.num;
              const isPast = stage > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    ensureTimer();
                    setStage(s.num as 1 | 2 | 3 | 4 | 5);
                  }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 border ${
                    isCurr
                      ? 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 border-transparent font-semibold'
                      : isPast
                      ? 'surface-solid text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                      : 'surface-nested text-dim hover:text-main border-transparent'
                  }`}
                >
                  {isPast && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  <span>{s.short}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STAGE 1: COLLATZ ANOMALY DETECTOR                                 */}
      {/* ================================================================= */}
      {stage === 1 && (
        <div className="mt-2 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl surface-nested space-y-3">
            <div className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              Миссия 1А • Разминка интуиции (из презентации)
            </div>
            <p className="text-xs sm:text-sm text-main leading-relaxed">
              Правило Коллатца: чётное делим на <code className="font-mono">2</code>, нечётное заменяем на <code className="font-mono">3n + 1</code>. Число <strong className="font-mono">6</strong> доходит до единицы за <strong>8 шагов</strong> (<code className="font-mono">6→3→10→5→16→8→4→2→1</code>). Сколько шагов нужно числу <strong className="font-mono">7</strong>?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { val: 5, txt: '5 шагов (меньше, чем у 6)' },
                { val: 9, txt: '9 шагов (почти столько же)' },
                { val: 16, txt: '16 шагов и взлёт до 52' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    ensureTimer();
                    setGuess7(opt.val);
                  }}
                  className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition cursor-pointer ${
                    guess7 === opt.val
                      ? opt.val === 16
                        ? 'bg-emerald-500/12 border-emerald-500 text-main'
                        : 'bg-amber-500/12 border-amber-500 text-main'
                      : 'surface-solid hover:border-sky-500/50 text-sub'
                  }`}
                >
                  {opt.txt}
                </button>
              ))}
            </div>
            {guess7 !== null && (
              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                {guess7 === 16
                  ? '✓ Верно! Для n = 7 требуется ровно 16 шагов с вершиной 52 (+50 XP).'
                  : 'Факт: для n = 7 требуется в два раза больше — 16 шагов с пиком 52 (+30 XP за гипотезу).'}
              </div>
            )}
          </div>

          {/* Part 1B: Interactive Radar Grid 20..31 */}
          <div className="p-4 sm:p-5 rounded-2xl surface-nested space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  Миссия 1Б • Найди «скрытого гиганта» среди чисел 20..31
                </div>
                <p className="text-xs text-sub mt-0.5">
                  Одно из этих чисел не падает к 1 больше <strong>100 шагов</strong> и взлетает выше <strong>9 000</strong>. Нажимай на клетки:
                </p>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded-lg surface-solid text-dim">
                Проб: {probedNumbers.length}
              </span>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {Array.from({ length: 12 }, (_, i) => 20 + i).map((num) => {
                const wasProbed = probedNumbers.includes(num);
                const isMonster = num === 27 && wasProbed;
                const isCurrent = activeProbe === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      ensureTimer();
                      setActiveProbe(num);
                      if (!probedNumbers.includes(num)) {
                        setProbedNumbers((prev) => [...prev, num]);
                      }
                    }}
                    className={`min-h-[52px] rounded-xl font-mono text-sm font-bold border transition cursor-pointer flex flex-col items-center justify-center ${
                      isMonster
                        ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 border-transparent'
                        : isCurrent
                        ? 'border-sky-500 bg-sky-500/10 text-main'
                        : wasProbed
                        ? 'surface-solid text-dim opacity-80'
                        : 'surface-solid hover:border-sky-500/50 text-main'
                    }`}
                  >
                    <span>{num}</span>
                    {wasProbed && (
                      <span className="text-[10px] font-normal">
                        {computeCollatz(num).steps} ш.
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="p-3 rounded-xl surface-solid flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                Число <strong className="font-mono text-sky-600 dark:text-sky-400">n = {activeProbe}</strong>:{' '}
                <strong>{probeRun.steps} шагов</strong>, пик ={' '}
                <strong className="font-mono">{probeRun.peak}</strong>
              </div>
              {foundMonster27 ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Найден n = 27 (111 шагов, пик 9 232)
                </span>
              ) : (
                <span className="text-dim">Подсказка: проверь нечётные рядом с 26</span>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              disabled={!stage1Complete}
              onClick={() => setStage(2)}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 disabled:opacity-35 text-white dark:text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>Далее: Миссия 2 (Контрпримеры)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STAGE 2: COUNTEREXAMPLE LAB (EULER + FERMAT)                      */}
      {/* ================================================================= */}
      {stage === 2 && (
        <div className="mt-2 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl surface-nested space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                Миссия 2А • Сломай формулу простых чисел Эйлера
              </span>
              {unlockedEuler40 && (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  ✓ Контрпример найден (+60 XP)
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-sub">
              Многочлен <MathTex tex="f(n) = n^2 + n + 41" /> выдаёт простые числа при <code className="font-mono">n = 0..39</code> (40 раз подряд). Найди <code className="font-mono">n</code>, на котором формула даёт составное число:
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  ensureTimer();
                  setEulerN((v) => Math.max(0, v - 1));
                }}
                className="min-h-[44px] min-w-[44px] rounded-xl surface-solid font-mono text-sm font-bold cursor-pointer"
              >
                −
              </button>
              <input
                type="range"
                min={0}
                max={43}
                value={eulerN}
                onChange={(e) => {
                  ensureTimer();
                  setEulerN(Number(e.target.value));
                }}
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => {
                  ensureTimer();
                  setEulerN((v) => Math.min(43, v + 1));
                }}
                className="min-h-[44px] min-w-[44px] rounded-xl surface-solid font-mono text-sm font-bold cursor-pointer"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => {
                  ensureTimer();
                  setEulerN(40);
                }}
                className="min-h-[44px] px-3 rounded-xl surface-solid text-xs font-semibold text-sky-600 dark:text-sky-400 cursor-pointer shrink-0"
              >
                n = 40
              </button>
            </div>

            <div
              className={`p-3 rounded-xl font-mono text-xs font-semibold ${
                eulerPrime
                  ? 'surface-solid text-main'
                  : 'bg-rose-500/12 text-rose-600 dark:text-rose-300 border border-rose-500/35'
              }`}
            >
              {eulerPrime
                ? `n = ${eulerN} → f(${eulerN}) = ${eulerVal} (простое число, тяни дальше)`
                : `Контрпример! При n = ${eulerN}: f(${eulerN}) = ${eulerVal} = ${factorize(eulerVal)} — составное`}
            </div>
          </div>

          {/* Trap 2: Fermat Primes */}
          <div className="p-4 sm:p-5 rounded-2xl surface-nested space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                Миссия 2Б • Гипотеза Пьера Ферма: <MathTex tex="F_k = 2^{2^k} + 1" />
              </span>
              {fermatTestedK5 && (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  ✓ Проверено (+50 XP)
                </span>
              )}
            </div>
            <p className="text-xs text-sub">
              При <code className="font-mono">k = 0..4</code> все числа Ферма простые. Нажми <strong className="text-main">k = 5</strong>, чтобы проверить следующее число:
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {FERMAT_CASES.map((fc) => (
                <button
                  key={fc.k}
                  type="button"
                  onClick={() => {
                    ensureTimer();
                    setSelectedFermatK(fc.k);
                    if (fc.k === 5) setFermatTestedK5(true);
                  }}
                  className={`min-h-[46px] p-2 rounded-xl border font-mono text-xs font-bold transition cursor-pointer ${
                    selectedFermatK === fc.k
                      ? fc.isPrime
                        ? 'border-sky-500 bg-sky-500/10 text-main'
                        : 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300'
                      : 'surface-solid text-main hover:border-sky-500/40'
                  }`}
                >
                  k = {fc.k}
                </button>
              ))}
            </div>
            <div className="p-3 rounded-xl surface-solid text-xs font-mono">
              F_{selectedFermatK} = {FERMAT_CASES[selectedFermatK].val} →{' '}
              <strong
                className={
                  FERMAT_CASES[selectedFermatK].isPrime
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }
              >
                {FERMAT_CASES[selectedFermatK].decomposition}
              </strong>
            </div>
          </div>

          {/* Scientific conclusion check */}
          <div className="p-4 rounded-2xl surface-nested space-y-2.5">
            <div className="text-xs font-semibold text-main">
              Вывод: что даёт компьютерный перебор в математике?
            </div>
            <div className="grid grid-cols-1 gap-2">
              {[
                {
                  id: 'wrong1' as const,
                  label: 'Если программа проверила 1 000 000 чисел без ошибок, теорема доказана.',
                },
                {
                  id: 'correct' as const,
                  label:
                    'Перебор конечного числа случаев не заменяет доказательство, но один контрпример строго опровергает гипотезу.',
                },
                {
                  id: 'wrong2' as const,
                  label: 'Программирование вообще не нужно в чистой математике.',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProofAnswer(opt.id)}
                  className={`min-h-[46px] p-3 rounded-xl border text-left text-xs font-medium transition cursor-pointer ${
                    proofAnswer === opt.id
                      ? opt.id === 'correct'
                        ? 'bg-emerald-500/12 border-emerald-500 text-main font-semibold'
                        : 'bg-rose-500/12 border-rose-500 text-main'
                      : 'surface-solid text-sub hover:text-main'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setStage(1)}
              className="min-h-[48px] px-4 rounded-xl surface-nested text-xs font-semibold text-sub hover:text-main flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Назад
            </button>
            <button
              type="button"
              disabled={!stage2Complete}
              onClick={() => setStage(3)}
              className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 disabled:opacity-35 text-white dark:text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>Далее: Миссия 3 (Кривая)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STAGE 3: ALGEBRAIC GEOMETRY OVER F_17                             */}
      {/* ================================================================= */}
      {stage === 3 && (
        <div className="mt-2 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl surface-nested space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                Миссия 3 • Алгебраическая геометрия над полем F₁₇
              </span>
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                Найдено: {(foundY1 ? 1 : 0) + (foundY16 ? 1 : 0)} / 2
              </span>
            </div>

            <div className="p-3 rounded-xl surface-solid text-center overflow-x-auto">
              <MathTex tex="y^2 \equiv x^3 + 2x + 2 \pmod{17}" />
            </div>

            <p className="text-xs sm:text-sm text-main leading-relaxed">
              При <code className="font-mono font-semibold">x = 5</code> правая часть равна <code className="font-mono">137 ≡ 1 (mod 17)</code>. Отметь <strong>оба</strong> значения <code className="font-mono">y</code> от <code className="font-mono">0</code> до <code className="font-mono">16</code>, где <MathTex tex="y^2 \bmod 17 = 1" />:
            </p>

            <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
              {Array.from({ length: 17 }, (_, y) => {
                const picked = pickedYs.includes(y);
                const isRight = correctYs.includes(y);
                return (
                  <button
                    key={y}
                    type="button"
                    onClick={() => {
                      ensureTimer();
                      if (!pickedYs.includes(y)) {
                        setPickedYs((prev) => [...prev, y]);
                      }
                    }}
                    className={`min-h-[48px] rounded-xl font-mono text-xs font-bold border transition cursor-pointer flex flex-col items-center justify-center ${
                      picked
                        ? isRight
                          ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 border-transparent'
                          : 'bg-rose-500/12 border-rose-500/40 text-rose-500'
                        : 'surface-solid hover:border-sky-500/50 text-main'
                    }`}
                  >
                    <span>y={y}</span>
                    {picked && (
                      <span className="text-[9px] font-normal">
                        ≡{(y * y) % 17}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {stage3Complete ? (
              <div className="p-3.5 rounded-xl surface-solid border-l-4 border-l-emerald-500 text-xs space-y-1">
                <div className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Обе точки найдены: (5, 1) и (5, 16), так как 16 ≡ −1 (mod 17).
                </div>
                <p className="text-sub">
                  Всего на кривой над <code className="font-mono">F_17</code> ровно <strong className="text-main">{ecF17.totalWithInfinity} точек</strong> (интервал Хассе <code className="font-mono">[{ecF17.hasseMin}..{ecF17.hasseMax}]</code>). На таких группах строится криптография HTTPS и SSH.
                </p>
              </div>
            ) : (
              <div className="text-xs text-dim">
                Подсказка: первое значение <code className="font-mono">y = 1</code>, а второе равно <code className="font-mono">17 − 1</code>.
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setStage(2)}
              className="min-h-[48px] px-4 rounded-xl surface-nested text-xs font-semibold text-sub hover:text-main flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Назад
            </button>
            <button
              type="button"
              disabled={!stage3Complete}
              onClick={() => setStage(4)}
              className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 disabled:opacity-35 text-white dark:text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>Далее: Миссия 4 (Алгебра ИМММ)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STAGE 4: BREAK ASSOCIATIVITY IN NOVIKOV ALGEBRA                   */}
      {/* ================================================================= */}
      {stage === 4 && (
        <div className="mt-2 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl surface-nested space-y-3.5">
            <div className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              Миссия 4 • Неассоциативная алгебра (область исследований К. М. Туленбаева)
            </div>
            <p className="text-xs sm:text-sm text-sub leading-relaxed">
              Включи координаты вдоль <code className="font-mono">e₂</code> кнопками <code className="font-mono">+ / −</code>, чтобы нарушить равенство скобок <MathTex tex="(a \circ b) \circ c \neq a \circ (b \circ c)" /> и поднять норму ассоциатора выше <strong className="text-main font-mono">0.50</strong>:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {[
                { title: 'Вектор a', v1: novA1, set1: setNovA1, v2: novA2, set2: setNovA2 },
                { title: 'Вектор b', v1: novB1, set1: setNovB1, v2: novB2, set2: setNovB2 },
                { title: 'Вектор c', v1: novC1, set1: setNovC1, v2: novC2, set2: setNovC2 },
              ].map((item) => (
                <div key={item.title} className="p-3.5 rounded-xl surface-solid space-y-2.5">
                  <div className="font-semibold text-main">{item.title}</div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-dim">e₁ = {item.v1}</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => item.set1((v) => Math.max(-3, v - 1))}
                        className="w-9 h-9 rounded-lg surface-nested font-bold cursor-pointer"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => item.set1((v) => Math.min(3, v + 1))}
                        className="w-9 h-9 rounded-lg surface-nested font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sky-600 dark:text-sky-400 font-semibold">
                      e₂ = {item.v2}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          ensureTimer();
                          item.set2((v) => Math.max(-3, v - 1));
                        }}
                        className="w-9 h-9 rounded-lg surface-nested text-sky-600 dark:text-sky-400 font-bold cursor-pointer"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          ensureTimer();
                          item.set2((v) => Math.min(3, v + 1));
                        }}
                        className="w-9 h-9 rounded-lg surface-nested text-sky-600 dark:text-sky-400 font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3.5 rounded-xl surface-solid font-mono space-y-1">
                <div>(a ∘ b) ∘ c = {novRes.ab_c}</div>
                <div>a ∘ (b ∘ c) = {novRes.a_bc}</div>
                <div
                  className={
                    stage4Complete
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'text-dim'
                  }
                >
                  Норма разницы = {novRes.associatorNorm} (нужно ≥ 0.5)
                </div>
              </div>
              <div className="p-3.5 rounded-xl surface-solid space-y-1">
                <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Тождество Новикова сохраняется:
                </div>
                <div className="font-mono text-[11px]">
                  (a,b,c) − (b,a,c) = {novRes.definingIdentityResidual}
                </div>
                <div className="text-[11px] text-sub">
                  Скобки дают разный ответ, но закон левой симметрии выполняется строго.
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setStage(3)}
              className="min-h-[48px] px-4 rounded-xl surface-nested text-xs font-semibold text-sub hover:text-main flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Назад
            </button>
            <button
              type="button"
              disabled={!stage4Complete}
              onClick={() => setStage(5)}
              className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 disabled:opacity-35 text-white dark:text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>Далее: Миссия 5 (Финал)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STAGE 5: FINAL IMMM BRIEFING & RESEARCHER PROFILE                 */}
      {/* ================================================================= */}
      {stage === 5 && (
        <div className="mt-2 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl surface-nested space-y-4">
            <div className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              Миссия 5 • Итоговый вопрос по интервью в ИМММ и твой профиль
            </div>

            <div className="space-y-2">
              <div className="text-xs sm:text-sm font-semibold text-main">
                С чего, по словам Кайсара Маратовича Туленбаева, всегда начинается путь студента в математическую науку?
              </div>
              <div className="grid grid-cols-1 gap-2">
                {[
                  {
                    id: 'a' as const,
                    txt: 'С заучивания всех академических монографий перед написанием кода.',
                  },
                  {
                    id: 'b' as const,
                    txt: 'С живого любопытства к задаче («просто интересно, как её решить») и работы с научным руководителем.',
                  },
                  {
                    id: 'c' as const,
                    txt: 'С отказа от программирования ради исключительно ручных вычислений.',
                  },
                ].map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setImmmQuiz(q.id)}
                    className={`min-h-[46px] p-3 rounded-xl border text-left text-xs font-medium transition cursor-pointer ${
                      immmQuiz === q.id
                        ? q.id === 'b'
                          ? 'bg-emerald-500/12 border-emerald-500 text-main font-semibold'
                          : 'bg-rose-500/12 border-rose-500 text-main'
                        : 'surface-solid text-sub hover:text-main'
                    }`}
                  >
                    {q.txt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-medium text-sub mb-1">
                  Твоё имя (для карточки результата)
                </label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Введи имя..."
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl surface-solid text-xs sm:text-sm text-main focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-sub mb-1">
                  Любимое направление в IT
                </label>
                <select
                  value={itFocus}
                  onChange={(e) =>
                    setItFocus(e.target.value as 'algo' | 'ml' | 'crypto' | 'modeling')
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl surface-solid text-xs sm:text-sm text-main focus:outline-none"
                >
                  <option value="algo">Python, алгоритмы и структуры данных</option>
                  <option value="ml">AI / Machine Learning / Data Science</option>
                  <option value="crypto">Кибербезопасность и криптография</option>
                  <option value="modeling">Символьная математика и моделирование</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setStage(4)}
              className="min-h-[48px] px-4 rounded-xl surface-nested text-xs font-semibold text-sub hover:text-main flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Назад
            </button>
            <button
              type="button"
              disabled={!stage5Complete}
              onClick={handleFinishQuest}
              className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 disabled:opacity-35 text-white dark:text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
              <span>Получить научный профиль</span>
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STAGE 6: PERSONAL CERTIFICATE + AI MENTOR VERDICT                 */}
      {/* ================================================================= */}
      {stage === 6 && (
        <div className="mt-4 space-y-4">
          <div className="p-5 sm:p-6 rounded-2xl surface-nested space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                <Trophy className="w-3.5 h-3.5" />
                Экспедиция пройдена
              </span>
              <span className="font-mono text-xs font-semibold text-main">
                {xp} / 500 XP • {formatTime(elapsedSec)}
              </span>
            </div>

            <div>
              <div className="text-xs text-dim">Участник:</div>
              <div className="text-lg sm:text-xl font-bold text-main">
                {playerName.trim() || 'Студент IT-направления КБТУ'}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3.5 rounded-xl surface-solid">
                <div className="text-dim text-[11px]">Рекомендованная роль</div>
                <div className="font-semibold text-main mt-0.5">{trackSummary.role}</div>
              </div>
              <div className="p-3.5 rounded-xl surface-solid">
                <div className="text-dim text-[11px]">Направление ИМММ</div>
                <div className="font-semibold text-sky-600 dark:text-sky-400 mt-0.5">
                  {trackSummary.badge}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl surface-solid border-l-3 border-l-sky-500 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
                <Bot className="w-4 h-4" />
                Комментарий ИИ-научрука:
              </div>
              {loadingAi ? (
                <div className="text-xs text-dim animate-pulse">
                  Формулирую персональный комментарий...
                </div>
              ) : (
                <div className="text-xs text-main">
                  <RichMathText text={aiVerdict || trackSummary.mentorHint} />
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyResult}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedShare ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedShare ? 'Результат скопирован' : 'Скопировать результат'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenLab(trackSummary.lab);
                document.getElementById('labs')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="min-h-[46px] px-4 py-2.5 rounded-xl surface-nested hover:border-sky-500/50 text-main font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <FlaskConical className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Открыть мою лабораторию</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[46px] px-4 py-2.5 rounded-xl surface-nested text-xs font-medium text-sub hover:text-main flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Заново</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
