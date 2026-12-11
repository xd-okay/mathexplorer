import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Grid,
  GitBranch,
  Activity,
  Boxes,
  AlertTriangle,
  CheckCircle2,
  Terminal,
  Bot,
  Sliders,
} from 'lucide-react';
import {
  generateUlamSpiral,
  computePrimeDensityCurve,
  goldbachPartitions,
  factorize,
  isPrimeFast,
  ecDiscriminant,
  ecYFromX,
  addEllipticPointsReal,
  countPointsOverFp,
  computeCollatz,
  scanCollatzRange,
  evaluateNonAssociative,
  AlgebraSystemId,
  UlamCell,
} from '../utils/mathEngines';
import { MathTex } from './MathTex';
import { PythonSandbox } from './PythonSandbox';
import { SocraticMentorPanel } from './SocraticMentorPanel';

export type LabId = 'ulam' | 'elliptic' | 'collatz' | 'algebra';
type MobileLabSubTab = 'visual' | 'python' | 'mentor';

interface ResearchLabsSectionProps {
  activeLab: LabId;
  onSelectLab: (id: LabId) => void;
  isDark: boolean;
}

export const ResearchLabsSection: React.FC<ResearchLabsSectionProps> = ({
  activeLab,
  onSelectLab,
  isDark,
}) => {
  const [mobileSubTab, setMobileSubTab] = useState<MobileLabSubTab>('visual');

  // =========================================================================
  // LAB 1 STATE: ULAM SPIRAL & NUMBER THEORY
  // =========================================================================
  const [ulamSize, setUlamSize] = useState<number>(71);
  const [highlightEuler, setHighlightEuler] = useState<boolean>(true);
  const [highlightTwins, setHighlightTwins] = useState<boolean>(false);
  const [hoveredCell, setHoveredCell] = useState<UlamCell | null>(null);
  const [goldbachN, setGoldbachN] = useState<number>(100);
  const ulamCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const ulamCells = useMemo(() => generateUlamSpiral(ulamSize), [ulamSize]);
  const ulamGridLookup = useMemo(() => {
    const map = new Map<string, UlamCell>();
    for (const c of ulamCells) {
      map.set(`${c.gx},${c.gy}`, c);
    }
    return map;
  }, [ulamCells]);

  const ulamPrimeCount = useMemo(
    () => ulamCells.reduce((acc, c) => acc + (c.isPrime ? 1 : 0), 0),
    [ulamCells]
  );

  const densityCurve = useMemo(
    () => computePrimeDensityCurve(ulamSize * ulamSize, 32),
    [ulamSize]
  );

  const goldbachPairs = useMemo(() => goldbachPartitions(goldbachN), [goldbachN]);

  useEffect(() => {
    if (activeLab !== 'ulam') return;
    const canvas = ulamCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pxSize = 420;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = pxSize * dpr;
    canvas.height = pxSize * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = isDark ? '#0b0e14' : '#f1f5f9';
    ctx.fillRect(0, 0, pxSize, pxSize);

    const cellPx = pxSize / ulamSize;
    for (const cell of ulamCells) {
      const x = cell.gx * cellPx;
      const y = cell.gy * cellPx;

      if (cell.n === 1) {
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(x, y, Math.max(2, cellPx), Math.max(2, cellPx));
        continue;
      }

      if (highlightEuler && cell.isEulerPoly) {
        ctx.fillStyle = cell.isPrime ? '#eab308' : '#ef4444';
        ctx.fillRect(x - 0.3, y - 0.3, Math.max(2.2, cellPx + 0.6), Math.max(2.2, cellPx + 0.6));
      } else if (highlightTwins && cell.isTwinPrime) {
        ctx.fillStyle = '#10b981';
        ctx.fillRect(x, y, Math.max(1.6, cellPx - 0.2), Math.max(1.6, cellPx - 0.2));
      } else if (cell.isPrime) {
        ctx.fillStyle = isDark ? '#38bdf8' : '#0284c7';
        ctx.fillRect(x, y, Math.max(1.5, cellPx - 0.3), Math.max(1.5, cellPx - 0.3));
      }
    }
  }, [activeLab, ulamCells, ulamSize, highlightEuler, highlightTwins, isDark, mobileSubTab]);

  // =========================================================================
  // LAB 2 STATE: ELLIPTIC CURVES (ALGEBRAIC GEOMETRY)
  // =========================================================================
  const [ecA, setEcA] = useState<number>(-1);
  const [ecB, setEcB] = useState<number>(1);
  const [ecPx, setEcPx] = useState<number>(-1.0);
  const [ecQx, setEcQx] = useState<number>(0.1);
  const [ecPrimeP, setEcPrimeP] = useState<number>(23);
  const ecCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const ecDelta = useMemo(() => ecDiscriminant(ecA, ecB), [ecA, ecB]);
  const ecAddition = useMemo(
    () => addEllipticPointsReal(ecA, ecB, ecPx, 1, ecQx, 1),
    [ecA, ecB, ecPx, ecQx]
  );
  const ecFpStats = useMemo(
    () => countPointsOverFp(ecA, ecB, ecPrimeP),
    [ecA, ecB, ecPrimeP]
  );

  useEffect(() => {
    if (activeLab !== 'elliptic') return;
    const canvas = ecCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 460;
    const H = 360;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = isDark ? '#0b0e14' : '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    const xMin = -3.4;
    const xMax = 4.2;
    const yMin = -4.8;
    const yMax = 4.8;

    const toScreenX = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
    const toScreenY = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H;

    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.07)';
    ctx.lineWidth = 1;
    for (let gx = Math.ceil(xMin); gx <= Math.floor(xMax); gx++) {
      const sx = toScreenX(gx);
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, H);
      ctx.stroke();
    }
    for (let gy = Math.ceil(yMin); gy <= Math.floor(yMax); gy++) {
      const sy = toScreenY(gy);
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(W, sy);
      ctx.stroke();
    }

    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.32)' : 'rgba(15,23,42,0.24)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, toScreenY(0));
    ctx.lineTo(W, toScreenY(0));
    ctx.moveTo(toScreenX(0), 0);
    ctx.lineTo(toScreenX(0), H);
    ctx.stroke();

    ctx.strokeStyle = isDark ? '#38bdf8' : '#0284c7';
    ctx.lineWidth = 2.4;
    const steps = 900;
    const dx = (xMax - xMin) / steps;

    for (const sign of [1, -1]) {
      ctx.beginPath();
      let penDown = false;
      for (let i = 0; i <= steps; i++) {
        const x = xMin + i * dx;
        const yAbs = ecYFromX(x, ecA, ecB);
        if (yAbs !== null) {
          const sx = toScreenX(x);
          const sy = toScreenY(sign * yAbs);
          if (!penDown) {
            if (yAbs < 0.35) {
              ctx.moveTo(sx, toScreenY(0));
              ctx.lineTo(sx, sy);
            } else {
              ctx.moveTo(sx, sy);
            }
            penDown = true;
          } else {
            ctx.lineTo(sx, sy);
          }
        } else if (penDown) {
          ctx.lineTo(toScreenX(x - dx), toScreenY(0));
          penDown = false;
        }
      }
      ctx.stroke();
    }

    if (ecAddition) {
      const { P, Q, minusR, R, slope } = ecAddition;

      if (slope !== null && minusR && R) {
        ctx.strokeStyle = isDark ? 'rgba(250, 204, 21, 0.7)' : 'rgba(217, 119, 6, 0.8)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const yAtMin = P.y + slope * (xMin - P.x);
        const yAtMax = P.y + slope * (xMax - P.x);
        ctx.moveTo(toScreenX(xMin), toScreenY(yAtMin));
        ctx.lineTo(toScreenX(xMax), toScreenY(yAtMax));
        ctx.stroke();

        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(toScreenX(minusR.x), toScreenY(minusR.y));
        ctx.lineTo(toScreenX(R.x), toScreenY(R.y));
        ctx.stroke();
        ctx.restore();

        drawLabeledDot(ctx, toScreenX(minusR.x), toScreenY(minusR.y), '#94a3b8', '-R', isDark);
        drawLabeledDot(ctx, toScreenX(R.x), toScreenY(R.y), '#10b981', 'R = P⊕Q', isDark);
      }

      drawLabeledDot(ctx, toScreenX(P.x), toScreenY(P.y), '#f43f5e', 'P', isDark);
      drawLabeledDot(ctx, toScreenX(Q.x), toScreenY(Q.y), '#f59e0b', 'Q', isDark);
    }
  }, [activeLab, ecA, ecB, ecAddition, isDark, mobileSubTab]);

  // =========================================================================
  // LAB 3 STATE: COLLATZ (3n + 1) & EULER COUNTEREXAMPLE HUNTER
  // =========================================================================
  const [collatzA, setCollatzA] = useState<number>(6);
  const [collatzB, setCollatzB] = useState<number>(7);
  const [collatzLogScale, setCollatzLogScale] = useState<boolean>(false);
  const [collatzScanLimit, setCollatzScanLimit] = useState<number>(300);
  const [eulerTestN, setEulerTestN] = useState<number>(18);

  const runA = useMemo(() => computeCollatz(collatzA), [collatzA]);
  const runB = useMemo(() => computeCollatz(collatzB), [collatzB]);
  const scanStats = useMemo(() => scanCollatzRange(collatzScanLimit), [collatzScanLimit]);

  const eulerVal = eulerTestN * eulerTestN + eulerTestN + 41;
  const eulerIsPrime = isPrimeFast(eulerVal);

  // =========================================================================
  // LAB 4 STATE: NON-ASSOCIATIVE ALGEBRAS (IMMM / K. M. TULENBAEV)
  // =========================================================================
  const [algSystem, setAlgSystem] = useState<AlgebraSystemId>('novikov2d');
  const [algParams, setAlgParams] = useState({
    a1: 2,
    a2: 1,
    b1: 1,
    b2: 3,
    c1: -1,
    c2: 2,
  });

  const nonAssocRes = useMemo(
    () => evaluateNonAssociative(algSystem, algParams),
    [algSystem, algParams]
  );

  // =========================================================================
  // DYNAMIC PYTHON CODE & MENTOR TELEMETRY FOR EACH ACTIVE LAB
  // =========================================================================
  const labConfig = useMemo(() => {
    if (activeLab === 'ulam') {
      const maxVal = ulamSize * ulamSize;
      const lastPt = densityCurve[densityCurve.length - 1];
      const code = `# Лаборатория 1: Теория чисел — Простые числа, Гаусс и многочлен Эйлера
import math

N = ${maxVal}
sieve = [False, False] + [True] * (N - 1)
for i in range(2, int(N**0.5) + 1):
    if sieve[i]:
        sieve[i*i : N+1 : i] = [False] * len(range(i*i, N+1, i))

pi_N = sum(sieve)
gauss = N / math.log(N)
print(f"Диапазон 1..{N}: точное π(N) = {pi_N}, оценка Гаусса N/ln(N) = {gauss:.1f}")

first_fail = next(n for n in range(50) if any((n*n + n + 41) % d == 0 for d in range(2, int((n*n+n+41)**0.5)+1)))
print(f"Многочлен Эйлера n^2+n+41 прост для n=0..{first_fail-1}, но при n={first_fail} даёт {first_fail**2+first_fail+41} = 41 * 41!")`;

      const preview = `Диапазон 1..${maxVal}: точное π(N) = ${ulamPrimeCount}, оценка Гаусса N/ln(N) = ${
        lastPt ? lastPt.gaussApprox : ''
      }\nМногочлен Эйлера n^2+n+41 прост для n=0..39, но при n=40 даёт 1681 = 41 * 41!`;

      return {
        title: 'Лаборатория №1: Теория чисел и Спираль Улама',
        stateSummary: `Сетка Улама ${ulamSize}×${ulamSize} (до ${maxVal}), ${ulamPrimeCount} простых; число Гольдбаха ${goldbachN} (${goldbachPairs.length} пар)`,
        mentorOpening:
          'В интервью Кайсар Маратович выделил **теорию чисел** как раздел, которому нужны новые исследователи. Посмотри на жёлтую диагональ на спирали Улама — это значения $n^2 + n + 41$. Почему простые числа выстраиваются вдоль диагоналей?',
        code,
        preview,
      };
    }

    if (activeLab === 'elliptic') {
      const code = `# Лаборатория 2: Алгебраическая геометрия — Эллиптическая кривая над F_p
a, b, p = ${ecA}, ${ecB}, ${ecPrimeP}
delta = -16 * (4 * a**3 + 27 * b**2)
print(f"Кривая E: y^2 = x^3 + ({a})x + ({b}), дискриминант Δ = {delta}")

points = [(x, y) for x in range(p) for y in range(p) if (y*y - (x**3 + a*x + b)) % p == 0]
total = len(points) + 1  # +1 бесконечно удалённая точка O
hasse_bound = 2 * (p ** 0.5)
a_p = p + 1 - total

print(f"Поле F_{p}: #E(F_{p}) = {total} точек (след Фробениуса a_p = {a_p})")
print(f"Интервал теоремы Хассе: [{p + 1 - hasse_bound:.2f}, {p + 1 + hasse_bound:.2f}]")
print("Первые 6 аффинных точек:", points[:6])`;

      const preview = `Кривая E: y^2 = x^3 + (${ecA})x + (${ecB}), дискриминант Δ = ${ecDelta.toFixed(
        1
      )}\nПоле F_${ecPrimeP}: #E(F_${ecPrimeP}) = ${
        ecFpStats.totalWithInfinity
      } точек (след a_p = ${ecFpStats.traceOfFrobenius})\nИнтервал Хассе: [${
        ecFpStats.hasseMin
      }, ${ecFpStats.hasseMax}]`;

      return {
        title: 'Лаборатория №2: Алгебраическая геометрия и Эллиптические кривые',
        stateSummary: `Кривая y² = x³ + (${ecA})x + (${ecB}), Δ = ${ecDelta.toFixed(
          1
        )}, над F_${ecPrimeP} всего ${ecFpStats.totalWithInfinity} точек`,
        mentorOpening:
          '**Алгебраическая геометрия** — второе направление, названное экспертом ИМММ приоритетным. Секущая через $P$ и $Q$ пересекает кривую в точке $-R$, отражение которой даёт сумму $P \\oplus Q$. Что ломается в этом законе, когда дискриминант $\\Delta = 0$?',
        code,
        preview,
      };
    }

    if (activeLab === 'collatz') {
      const code = `# Лаборатория 3: Вычислительный эксперимент в гипотезе Коллатца (3n + 1)
def collatz(n):
    seq = [n]
    while n > 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        seq.append(n)
    return seq

for start in [${collatzA}, ${collatzB}]:
    tr = collatz(start)
    print(f"n = {start}: шагов = {len(tr)-1}, максимум = {max(tr)}, старт: {tr[:8]}...")

best_n = max(range(1, ${collatzScanLimit} + 1), key=lambda k: len(collatz(k)) - 1)
best_tr = collatz(best_n)
print(f"Рекордсмен на [1..${collatzScanLimit}]: n = {best_n} ({len(best_tr)-1} шагов, пик {max(best_tr)})")`;

      const preview = `n = ${collatzA}: шагов = ${runA.steps}, максимум = ${
        runA.peak
      }\nn = ${collatzB}: шагов = ${runB.steps}, максимум = ${
        runB.peak
      }\nРекордсмен на [1..${collatzScanLimit}]: n = ${scanStats.recordSteps.n} (${
        scanStats.recordSteps.steps
      } шагов, пик ${scanStats.recordSteps.peak})`;

      return {
        title: 'Лаборатория №3: Гипотеза Коллатца (3n + 1) и границы проверки',
        stateSummary: `n₁=${collatzA} (${runA.steps} ш.), n₂=${collatzB} (${runB.steps} ш., пик ${runB.peak}); рекорд на 1..${collatzScanLimit} у n=${scanStats.recordSteps.n}`,
        mentorOpening:
          'Компьютеры проверили гипотезу Коллатца для всех чисел до $2^{68}$, но в математике она всё ещё **не доказана**. Посмотри на тренажёр с формулой Эйлера ниже: почему миллион успешных тестов в `Python` не гарантирует отсутствие контрпримера дальше?',
        code,
        preview,
      };
    }

    const code = `# Лаборатория 4: Неассоциативные алгебры (научный профиль К. М. Туленбаева, ИМММ)
# 2D Алгебра Новикова: e1*e1 = e1, e1*e2 = 0.5*e2, e2*e1 = e2, e2*e2 = 0
def mul(u, v):
    return (u[0]*v[0], 0.5*u[0]*v[1] + u[1]*v[0])

def sub(u, v):
    return (u[0]-v[0], u[1]-v[1])

def associator(x, y, z):
    return sub(mul(mul(x, y), z), mul(x, mul(y, z)))

a = (${algParams.a1}, ${algParams.a2})
b = (${algParams.b1}, ${algParams.b2})
c = (${algParams.c1}, ${algParams.c2})

assoc_abc = associator(a, b, c)
assoc_bac = associator(b, a, c)
right_comm = sub(mul(mul(a, b), c), mul(mul(a, c), b))

print("(a * b) * c =", mul(mul(a, b), c))
print("a * (b * c) =", mul(a, mul(b, c)))
print("Ассоциатор (a,b,c) != 0 ->", assoc_abc)
print("Левая симметрия (a,b,c) - (b,a,c) =", sub(assoc_abc, assoc_bac))`;

    const preview = `(a * b) * c = ${nonAssocRes.ab_c}\na * (b * c) = ${nonAssocRes.a_bc}\nАссоциатор = ${nonAssocRes.associator} (норма ${nonAssocRes.associatorNorm})\nОстаток тождества: ${nonAssocRes.definingIdentityResidual} [ВЫПОЛНЕНО]`;

    return {
      title: 'Лаборатория №4: Неассоциативная алгебра (профиль К. М. Туленбаева)',
      stateSummary: `${nonAssocRes.systemName}: норма ассоциатора = ${nonAssocRes.associatorNorm}`,
      mentorOpening:
        'Это научная область самого **Кайсара Маратовича Туленбаева** и алгебраической школы ИМММ. Здесь $(a \\circ b) \\circ c \\neq a \\circ (b \\circ c)$, но выполняются строгие тождества. Можешь ли подобрать ненулевые векторы так, чтобы ассоциатор обнулился?',
      code,
      preview,
    };
  }, [
    activeLab,
    ulamSize,
    ulamPrimeCount,
    densityCurve,
    goldbachN,
    goldbachPairs.length,
    ecA,
    ecB,
    ecPrimeP,
    ecDelta,
    ecFpStats,
    collatzA,
    collatzB,
    collatzScanLimit,
    runA,
    runB,
    scanStats,
    algParams,
    nonAssocRes,
  ]);

  const tabs: Array<{ id: LabId; short: string; badge: string; icon: React.ReactNode }> = [
    {
      id: 'collatz',
      short: '1. Коллатц (3n+1)',
      badge: 'Демо защиты',
      icon: <Activity className="w-4 h-4" />,
    },
    {
      id: 'ulam',
      short: '2. Спираль Улама',
      badge: 'Теория чисел',
      icon: <Grid className="w-4 h-4" />,
    },
    {
      id: 'elliptic',
      short: '3. Кривые E(F_p)',
      badge: 'Алгебр. геометрия',
      icon: <GitBranch className="w-4 h-4" />,
    },
    {
      id: 'algebra',
      short: '4. Алгебра ИМММ',
      badge: 'Профиль эксперта',
      icon: <Boxes className="w-4 h-4" />,
    },
  ];

  // Scroll-safe tap/hover inspection on Ulam canvas
  const inspectUlamAtClientXY = (clientX: number, clientY: number, el: HTMLCanvasElement) => {
    const rect = el.getBoundingClientRect();
    const relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;
    if (relX < 0 || relX > 1 || relY < 0 || relY > 1) return;
    const gx = Math.min(ulamSize - 1, Math.max(0, Math.floor(relX * ulamSize)));
    const gy = Math.min(ulamSize - 1, Math.max(0, Math.floor(relY * ulamSize)));
    setHoveredCell(ulamGridLookup.get(`${gx},${gy}`) || null);
  };

  const inspectUlamNumber = (targetN: number) => {
    const found = ulamCells.find((c) => c.n === targetN);
    if (found) setHoveredCell(found);
  };

  return (
    <section id="labs" className="section-block p-4 sm:p-8 space-y-5">
      {/* Clean Header */}
      <div className="space-y-1 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-2 text-xs font-mono text-sky-600 dark:text-sky-400 font-semibold">
          <span>БЛОК 02</span>
          <span>•</span>
          <span>ВЫЧИСЛИТЕЛЬНЫЕ ЛАБОРАТОРИИ + PYTHON 3 + ИИ-НАУЧРУК</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-main">
          Четыре лаборатории под направления из интервью в ИМММ
        </h2>
        <p className="text-xs sm:text-sm text-sub max-w-3xl">
          Выбери направление, меняй параметры на графиках, запускай код <code className="font-mono">Python 3</code> прямо в браузере и проверяй выводы с сократическим ИИ-наставником.
        </p>
      </div>

      {/* Compact Horizontal Scrollable Lab Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((t) => {
          const active = activeLab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                onSelectLab(t.id);
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left transition cursor-pointer flex items-center gap-2.5 shrink-0 ${
                active
                  ? 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 border-transparent font-semibold'
                  : 'surface-nested text-sub hover:text-main border-transparent'
              }`}
            >
              {t.icon}
              <div>
                <div className="text-xs font-semibold leading-tight whitespace-nowrap">
                  {t.short}
                </div>
                <div
                  className={`text-[10px] leading-tight whitespace-nowrap ${
                    active ? 'opacity-85' : 'text-dim'
                  }`}
                >
                  {t.badge}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* MOBILE SUB-MODE SWITCHER (Eliminates 3-screen scrolling on phones!) */}
      <div className="xl:hidden grid grid-cols-3 gap-1 p-1 rounded-xl surface-nested">
        {[
          { id: 'visual' as const, label: 'График', icon: Sliders },
          { id: 'python' as const, label: 'Python 3', icon: Terminal },
          { id: 'mentor' as const, label: 'ИИ-научрук', icon: Bot },
        ].map((sub) => {
          const SubIcon = sub.icon;
          const active = mobileSubTab === sub.id;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => setMobileSubTab(sub.id)}
              className={`min-h-[38px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                active
                  ? 'surface-solid text-main shadow-2xs'
                  : 'text-dim hover:text-main'
              }`}
            >
              <SubIcon className="w-3.5 h-3.5" />
              <span>{sub.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split Grid on Desktop / Clean Tabbed Panels on Mobile */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-5">
          {/* VISUAL WORKBENCH PANEL */}
          <div className={mobileSubTab === 'visual' ? 'block' : 'hidden xl:block'}>
            {/* =============================================================== */}
            {/* LAB 1: COLLATZ & COUNTEREXAMPLE HUNTER                          */}
            {/* =============================================================== */}
            {activeLab === 'collatz' && (
              <div className="surface-nested rounded-2xl p-4 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-main">
                      Гипотеза Коллатца: <MathTex tex="n \mapsto n/2 \;\text{ или }\; 3n + 1" />
                    </h3>
                    <p className="text-xs text-sub mt-0.5">
                      Сравни траектории двух чисел и проверь границу между тестом и доказательством.
                    </p>
                  </div>

                  {/* Quick Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCollatzA(6);
                        setCollatzB(7);
                      }}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                        collatzA === 6 && collatzB === 7
                          ? 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950'
                          : 'surface-solid text-sub hover:text-main'
                      }`}
                    >
                      6 vs 7
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCollatzA(26);
                        setCollatzB(27);
                      }}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                        collatzA === 26 && collatzB === 27
                          ? 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950'
                          : 'surface-solid text-sub hover:text-main'
                      }`}
                    >
                      26 vs 27 (пик 9232)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCollatzLogScale((v) => !v)}
                      className="min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-mono surface-solid text-sub hover:text-main cursor-pointer"
                    >
                      {collatzLogScale ? 'log₁₀' : 'лин.'}
                    </button>
                  </div>
                </div>

                {/* Thumb-friendly Dual Number Controls with - / + steppers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl surface-solid border-l-3 border-l-sky-500 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                        Число n₁ (голубая)
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setCollatzA((v) => Math.max(1, v - 1))}
                          className="w-8 h-8 rounded-lg surface-nested font-mono font-bold cursor-pointer"
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={999999}
                          value={collatzA}
                          onChange={(e) => setCollatzA(Math.max(1, Number(e.target.value) || 1))}
                          className="w-18 px-2 py-1 rounded-lg surface-nested text-xs font-mono font-bold text-main text-center"
                        />
                        <button
                          type="button"
                          onClick={() => setCollatzA((v) => Math.min(999999, v + 1))}
                          className="w-8 h-8 rounded-lg surface-nested font-mono font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-sub">
                      <span>
                        Шагов: <strong className="text-main font-mono">{runA.steps}</strong>
                      </span>
                      <span>
                        Пик: <strong className="text-main font-mono">{runA.peak}</strong>
                      </span>
                      <span>Нечётных: {runA.oddSteps}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl surface-solid border-l-3 border-l-amber-500 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                        Число n₂ (оранжевая)
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setCollatzB((v) => Math.max(1, v - 1))}
                          className="w-8 h-8 rounded-lg surface-nested font-mono font-bold cursor-pointer"
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={999999}
                          value={collatzB}
                          onChange={(e) => setCollatzB(Math.max(1, Number(e.target.value) || 1))}
                          className="w-18 px-2 py-1 rounded-lg surface-nested text-xs font-mono font-bold text-main text-center"
                        />
                        <button
                          type="button"
                          onClick={() => setCollatzB((v) => Math.min(999999, v + 1))}
                          className="w-8 h-8 rounded-lg surface-nested font-mono font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-sub">
                      <span>
                        Шагов: <strong className="text-main font-mono">{runB.steps}</strong>
                      </span>
                      <span>
                        Пик: <strong className="text-main font-mono">{runB.peak}</strong>
                      </span>
                      <span>Нечётных: {runB.oddSteps}</span>
                    </div>
                  </div>
                </div>

                {/* SVG Dual Trajectory Chart */}
                <CollatzTrajectoryChart
                  runA={runA}
                  runB={runB}
                  logScale={collatzLogScale}
                  isDark={isDark}
                />

                {/* Batch Scatter Cloud 1..N */}
                <div className="p-3.5 sm:p-4 rounded-xl surface-solid space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-main">
                      Скан диапазона <code className="font-mono">[1..{collatzScanLimit}]</code> (нажми точку для выбора n₂)
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <input
                        type="range"
                        min={50}
                        max={800}
                        step={50}
                        value={collatzScanLimit}
                        onChange={(e) => setCollatzScanLimit(Number(e.target.value))}
                        className="w-24 sm:w-32"
                      />
                      <span className="font-mono font-semibold text-main w-9 text-right">
                        {collatzScanLimit}
                      </span>
                    </div>
                  </div>
                  <CollatzScatterChart
                    points={scanStats.points}
                    selectedB={collatzB}
                    onPickNumber={(n) => setCollatzB(n)}
                    isDark={isDark}
                  />
                  <div className="flex flex-wrap justify-between gap-2 text-[11px] text-dim">
                    <span>
                      Рекорд шагов: <strong className="text-main font-mono">n = {scanStats.recordSteps.n}</strong> ({scanStats.recordSteps.steps} ш.)
                    </span>
                    <span>
                      Макс. пик: <strong className="text-main font-mono">{scanStats.recordPeak.peak}</strong> (n = {scanStats.recordPeak.n})
                    </span>
                  </div>
                </div>

                {/* Counterexample Trap: Euler's n^2 + n + 41 */}
                <div className="p-4 rounded-xl surface-solid space-y-3">
                  <div className="text-xs sm:text-sm font-semibold text-main">
                    Тренажёр «Эксперимент vs Доказательство»: многочлен Эйлера{' '}
                    <MathTex tex="f(n) = n^2 + n + 41" />
                  </div>
                  <p className="text-xs text-sub">
                    При <code className="font-mono">n = 0..39</code> все 40 значений простые. Проверь <code className="font-mono">n = 40</code>:
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEulerTestN((v) => Math.max(0, v - 1))}
                      className="w-9 h-9 rounded-lg surface-nested font-mono font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={44}
                      value={eulerTestN}
                      onChange={(e) => setEulerTestN(Number(e.target.value))}
                      className="flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => setEulerTestN((v) => Math.min(44, v + 1))}
                      className="w-9 h-9 rounded-lg surface-nested font-mono font-bold cursor-pointer"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => setEulerTestN(40)}
                      className="min-h-[36px] px-2.5 rounded-lg surface-nested text-xs font-mono font-semibold text-sky-600 dark:text-sky-400 cursor-pointer"
                    >
                      n=40
                    </button>
                  </div>

                  <div
                    className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-2 ${
                      eulerIsPrime
                        ? 'surface-nested text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-500/12 text-rose-600 dark:text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {eulerIsPrime ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>f({eulerTestN}) = {eulerVal} — простое</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>
                          Контрпример: f({eulerTestN}) = {eulerVal} = {factorize(eulerVal)}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* LAB 2: NUMBER THEORY & ULAM SPIRAL                              */}
            {/* =============================================================== */}
            {activeLab === 'ulam' && (
              <div className="surface-nested rounded-2xl p-4 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-main">
                      Теория чисел: Спираль Улама и закон <MathTex tex="\pi(x) \sim x / \ln x" />
                    </h3>
                    <p className="text-xs text-sub mt-0.5">
                      Коснись точки на спирали или выбери число ниже, чтобы увидеть его свойства.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setHighlightEuler((v) => !v)}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                        highlightEuler
                          ? 'bg-amber-500 text-slate-950'
                          : 'surface-solid text-sub'
                      }`}
                    >
                      Эйлер n²+n+41
                    </button>
                    <button
                      type="button"
                      onClick={() => setHighlightTwins((v) => !v)}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                        highlightTwins
                          ? 'bg-emerald-600 text-white'
                          : 'surface-solid text-sub'
                      }`}
                    >
                      Близнецы (p, p+2)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  {/* Scroll-safe Canvas + Quick Tap Number Chips */}
                  <div className="md:col-span-7 flex flex-col items-center space-y-3">
                    <canvas
                      ref={ulamCanvasRef}
                      onClick={(e) => inspectUlamAtClientXY(e.clientX, e.clientY, e.currentTarget)}
                      onMouseMove={(e) => inspectUlamAtClientXY(e.clientX, e.clientY, e.currentTarget)}
                      className="w-full max-w-[380px] aspect-square rounded-xl border border-slate-200 dark:border-slate-800 cursor-crosshair"
                    />

                    {/* Quick Tap Chips for Mobile Phones */}
                    <div className="w-full max-w-[380px] flex flex-wrap gap-1.5 justify-center">
                      {[
                        { n: 41, lbl: 'n=41 (Эйлер)' },
                        { n: 101, lbl: 'n=101 (близнец)' },
                        { n: 1681, lbl: 'n=1681 (41²)' },
                      ].map((chip) => (
                        <button
                          key={chip.n}
                          type="button"
                          onClick={() => inspectUlamNumber(chip.n)}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg surface-solid text-[11px] font-mono text-sub hover:text-main cursor-pointer"
                        >
                          {chip.lbl}
                        </button>
                      ))}
                    </div>

                    <div className="w-full max-w-[380px] flex items-center justify-between gap-3 text-xs">
                      <span className="text-dim">Сетка:</span>
                      <input
                        type="range"
                        min={41}
                        max={111}
                        step={10}
                        value={ulamSize}
                        onChange={(e) => setUlamSize(Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="font-mono font-semibold text-main">
                        {ulamSize}×{ulamSize}
                      </span>
                    </div>
                  </div>

                  {/* Telemetry + Goldbach Inspector */}
                  <div className="md:col-span-5 space-y-3">
                    <div className="p-3.5 rounded-xl surface-solid space-y-1.5">
                      <div className="text-[11px] font-semibold text-dim">
                        Выбранная клетка спирали
                      </div>
                      {hoveredCell ? (
                        <div className="space-y-1 text-xs">
                          <div className="text-base font-mono font-bold text-main">
                            n = {hoveredCell.n}
                          </div>
                          <div>
                            {hoveredCell.isPrime ? (
                              <span className="font-semibold text-sky-600 dark:text-sky-400">
                                Простое число
                              </span>
                            ) : (
                              <span className="text-sub">
                                Составное: {factorize(hoveredCell.n)}
                              </span>
                            )}
                          </div>
                          {hoveredCell.isTwinPrime && (
                            <div className="text-emerald-600 dark:text-emerald-400 font-medium">
                              Пара простых-близнецов
                            </div>
                          )}
                          {hoveredCell.isEulerPoly && (
                            <div className="text-amber-600 dark:text-amber-400 font-medium">
                              Диагональ Эйлера n² + n + 41
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-xs text-dim">
                          Нажми на любую точку спирали или выбери одну из кнопок под графиком.
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="p-3 rounded-xl surface-solid">
                        <div className="text-dim text-[11px]">Простых π(N)</div>
                        <div className="text-base font-mono font-bold text-main mt-0.5">
                          {ulamPrimeCount}
                        </div>
                      </div>
                      <div className="p-3 rounded-xl surface-solid">
                        <div className="text-dim text-[11px]">Плотность</div>
                        <div className="text-base font-mono font-bold text-main mt-0.5">
                          {((ulamPrimeCount / (ulamSize * ulamSize)) * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>

                    {/* Goldbach Tester with Mobile Preset Chips */}
                    <div className="p-3.5 rounded-xl surface-solid space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-main">
                          Гольдбах (2m = p + q)
                        </span>
                        <input
                          type="number"
                          min={4}
                          max={10000}
                          step={2}
                          value={goldbachN}
                          onChange={(e) => {
                            const v = Math.max(4, Math.min(10000, Number(e.target.value) || 4));
                            setGoldbachN(v % 2 === 0 ? v : v + 1);
                          }}
                          className="w-20 px-2 py-1 rounded-lg surface-nested font-mono text-xs font-bold text-right text-main"
                        />
                      </div>
                      <div className="flex gap-1.5">
                        {[28, 100, 256, 600].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setGoldbachN(val)}
                            className={`px-2 py-1 rounded-md text-[11px] font-mono cursor-pointer ${
                              goldbachN === val
                                ? 'bg-sky-600 text-white'
                                : 'surface-nested text-dim'
                            }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                      <div className="text-xs text-sub">
                        Пар простых:{' '}
                        <strong className="text-emerald-600 dark:text-emerald-400 font-mono">
                          {goldbachPairs.length}
                        </strong>
                      </div>
                      <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto">
                        {goldbachPairs.slice(0, 6).map(([p, q], idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md surface-nested font-mono text-[11px] text-main"
                          >
                            {p}+{q}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* LAB 3: ALGEBRAIC GEOMETRY & ELLIPTIC CURVES                     */}
            {/* =============================================================== */}
            {activeLab === 'elliptic' && (
              <div className="surface-nested rounded-2xl p-4 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-main">
                      Эллиптическая кривая <MathTex tex="y^2 = x^3 + ax + b" />
                    </h3>
                    <p className="text-xs text-sub mt-0.5">
                      Геометрическое сложение <MathTex tex="P \oplus Q = R" /> и точки над конечным полем <MathTex tex="\mathbb{F}_p" />.
                    </p>
                  </div>

                  {/* Quick Curve Presets */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { lbl: 'a=−1, b=1', a: -1, b: 1 },
                      { lbl: 'a=−2, b=2', a: -2, b: 2 },
                      { lbl: 'Δ=0 (особая)', a: 0, b: 0 },
                    ].map((pr) => (
                      <button
                        key={pr.lbl}
                        type="button"
                        onClick={() => {
                          setEcA(pr.a);
                          setEcB(pr.b);
                        }}
                        className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-mono cursor-pointer ${
                          ecA === pr.a && ecB === pr.b
                            ? 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 font-semibold'
                            : 'surface-solid text-sub'
                        }`}
                      >
                        {pr.lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  <div className="md:col-span-7 flex flex-col items-center">
                    <canvas
                      ref={ecCanvasRef}
                      className="w-full max-w-[440px] rounded-xl border border-slate-200 dark:border-slate-800"
                    />
                    {Math.abs(ecDelta) < 1e-6 && (
                      <div className="mt-2 px-3 py-1.5 rounded-lg bg-rose-500/12 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs">
                        Δ = 0: кривая вырождена (имеет особую точку).
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-5 space-y-3">
                    <div className="p-3.5 rounded-xl surface-solid space-y-2.5 text-xs">
                      {[
                        { label: 'Параметр a', val: ecA, set: setEcA, min: -3, max: 2, step: 0.5 },
                        { label: 'Параметр b', val: ecB, set: setEcB, min: -2, max: 4, step: 0.5 },
                        { label: 'Точка P (x)', val: ecPx, set: setEcPx, min: -1.2, max: 2.2, step: 0.1 },
                        { label: 'Точка Q (x)', val: ecQx, set: setEcQx, min: -1.1, max: 2.4, step: 0.1 },
                      ].map((ctrl) => (
                        <div key={ctrl.label}>
                          <div className="flex justify-between mb-0.5">
                            <span className="text-sub font-medium">{ctrl.label}</span>
                            <span className="font-mono font-bold text-main">{ctrl.val}</span>
                          </div>
                          <input
                            type="range"
                            min={ctrl.min}
                            max={ctrl.max}
                            step={ctrl.step}
                            value={ctrl.val}
                            onChange={(e) => ctrl.set(Number(e.target.value))}
                            className="w-full"
                          />
                        </div>
                      ))}

                      <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 font-mono text-[11px] space-y-1">
                        <div>Δ = {ecDelta.toFixed(1)}</div>
                        {ecAddition?.R ? (
                          <div className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            P ⊕ Q = ({ecAddition.R.x.toFixed(2)}, {ecAddition.R.y.toFixed(2)})
                          </div>
                        ) : (
                          <div className="text-amber-600 dark:text-amber-400">
                            P или Q вне вещественной ветви
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl surface-solid space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-main">Конечное поле F_p</span>
                        <select
                          value={ecPrimeP}
                          onChange={(e) => setEcPrimeP(Number(e.target.value))}
                          className="min-h-[34px] px-2 py-1 rounded-lg surface-nested font-mono text-xs text-main"
                        >
                          {[7, 11, 17, 23, 37, 53, 97].map((p) => (
                            <option key={p} value={p}>
                              p = {p}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex justify-between text-sub">
                        <span>Точек #E(F_{ecPrimeP}):</span>
                        <strong className="font-mono text-main">
                          {ecFpStats.totalWithInfinity}
                        </strong>
                      </div>
                      <div className="flex justify-between text-sub">
                        <span>Оценка Хассе:</span>
                        <span className="font-mono text-main">
                          [{ecFpStats.hasseMin}..{ecFpStats.hasseMax}]
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* LAB 4: NON-ASSOCIATIVE ALGEBRA (IMMM / K. M. TULENBAEV)         */}
            {/* =============================================================== */}
            {activeLab === 'algebra' && (
              <div className="surface-nested rounded-2xl p-4 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-main">
                      Неассоциативная алгебра: <MathTex tex="(a \circ b) \circ c \neq a \circ (b \circ c)" />
                    </h3>
                    <p className="text-xs text-sub mt-0.5">
                      Научный профиль К. М. Туленбаева и алгебраической школы ИМММ.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['novikov2d', 'Новиков N₂'],
                        ['lieCross3d', 'Ли so(3)'],
                        ['lieMatrix2x2', 'Матрицы sl₂'],
                      ] as Array<[AlgebraSystemId, string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAlgSystem(id)}
                        className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                          algSystem === id
                            ? 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950'
                            : 'surface-solid text-sub hover:text-main'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl surface-solid flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-main">{nonAssocRes.systemName}</span>
                  <span className="font-mono text-dim">{nonAssocRes.dimLabel}</span>
                </div>

                {/* Mobile-friendly + / - Stepper Cards for Elements a, b, c */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  {(
                    [
                      ['Элемент a', 'a1', 'a2', nonAssocRes.elemA],
                      ['Элемент b', 'b1', 'b2', nonAssocRes.elemB],
                      ['Элемент c', 'c1', 'c2', nonAssocRes.elemC],
                    ] as const
                  ).map(([label, k1, k2, rendered]) => (
                    <div key={label} className="p-3.5 rounded-xl surface-solid space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-main">{label}</span>
                        <span className="font-mono text-[11px] text-sky-600 dark:text-sky-400 truncate max-w-[130px]">
                          {rendered}
                        </span>
                      </div>

                      {[k1, k2].map((coordKey, cIdx) => (
                        <div key={coordKey} className="flex items-center justify-between gap-2">
                          <span className="font-mono text-dim">
                            коорд. {cIdx + 1}: <strong className="text-main">{algParams[coordKey]}</strong>
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setAlgParams((prev) => ({
                                  ...prev,
                                  [coordKey]: Math.max(-3, prev[coordKey] - 1),
                                }))
                              }
                              className="w-8 h-8 rounded-lg surface-nested font-bold cursor-pointer"
                            >
                              −
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setAlgParams((prev) => ({
                                  ...prev,
                                  [coordKey]: Math.min(3, prev[coordKey] + 1),
                                }))
                              }
                              className="w-8 h-8 rounded-lg surface-nested font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                {/* Clean Comparison Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl surface-solid border-l-3 border-l-rose-500 space-y-1.5 text-xs">
                    <div className="font-semibold text-rose-600 dark:text-rose-400">
                      1. Обычная ассоциативность нарушена
                    </div>
                    <div className="font-mono space-y-0.5 text-main">
                      <div>(a ∘ b) ∘ c = {nonAssocRes.ab_c}</div>
                      <div>a ∘ (b ∘ c) = {nonAssocRes.a_bc}</div>
                    </div>
                    <div className="pt-1 text-dim font-mono">
                      Ассоциатор: <strong className="text-main">{nonAssocRes.associator}</strong> (норма {nonAssocRes.associatorNorm})
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl surface-solid border-l-3 border-l-emerald-500 space-y-1.5 text-xs">
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                      2. {nonAssocRes.definingIdentityName}
                    </div>
                    <div className="py-0.5 overflow-x-auto">
                      <MathTex tex={nonAssocRes.definingIdentityFormula} />
                    </div>
                    <div className="pt-1 flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Остаток: {nonAssocRes.definingIdentityResidual} (тождество верно)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Mobile Quick Jump Buttons under graph */}
            <div className="xl:hidden grid grid-cols-2 gap-2 mt-3">
              <button
                type="button"
                onClick={() => setMobileSubTab('python')}
                className="min-h-[42px] px-3 py-2 rounded-xl surface-nested text-xs font-semibold text-main flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Открыть код Python</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileSubTab('mentor')}
                className="min-h-[42px] px-3 py-2 rounded-xl surface-nested text-xs font-semibold text-main flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Спросить ИИ-научрука</span>
              </button>
            </div>
          </div>

          {/* PYTHON SANDBOX PANEL */}
          <div className={mobileSubTab === 'python' ? 'block' : 'hidden xl:block'}>
            <PythonSandbox
              defaultCode={labConfig.code}
              instantPreviewOutput={labConfig.preview}
              labId={activeLab}
            />
          </div>
        </div>

        {/* RIGHT SIDEBAR: SOCRATIC AI RESEARCH MENTOR */}
        <div
          className={`xl:col-span-4 xl:sticky xl:top-20 ${
            mobileSubTab === 'mentor' ? 'block' : 'hidden xl:block'
          }`}
        >
          <SocraticMentorPanel
            labTitle={labConfig.title}
            labStateSummary={labConfig.stateSummary}
            initialMentorQuestion={labConfig.mentorOpening}
          />
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// HELPER CHARTS & CANVAS DRAWERS
// ============================================================================

function drawLabeledDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  label: string,
  isDark: boolean
) {
  if (x < -30 || x > 500 || y < -30 || y > 400) return;
  ctx.beginPath();
  ctx.arc(x, y, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
  ctx.stroke();

  ctx.font = 'bold 11px Inter, sans-serif';
  ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
  ctx.fillText(label, x + 8, y - 7);
}

const CollatzTrajectoryChart: React.FC<{
  runA: { start: number; sequence: number[] };
  runB: { start: number; sequence: number[] };
  logScale: boolean;
  isDark: boolean;
}> = ({ runA, runB, logScale, isDark }) => {
  const W = 680;
  const H = 210;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 26;

  const maxSteps = Math.max(1, runA.sequence.length - 1, runB.sequence.length - 1);
  const valTransform = (v: number) => (logScale ? Math.log10(Math.max(1, v)) : v);
  const maxVal = Math.max(
    valTransform(Math.max(...runA.sequence)),
    valTransform(Math.max(...runB.sequence)),
    1
  );

  const toX = (step: number) => padL + (step / maxSteps) * (W - padL - padR);
  const toY = (v: number) =>
    H - padB - (valTransform(v) / maxVal) * (H - padT - padB);

  const buildPath = (seq: number[]) =>
    seq
      .map((v, idx) => `${idx === 0 ? 'M' : 'L'}${toX(idx).toFixed(1)},${toY(v).toFixed(1)}`)
      .join(' ');

  return (
    <div className="w-full overflow-x-auto rounded-xl surface-solid p-2.5">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto min-w-[290px]">
        {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
          const y = H - padB - f * (H - padT - padB);
          const rawLabel = logScale
            ? Math.round(Math.pow(10, f * maxVal))
            : Math.round(f * maxVal);
          return (
            <g key={i}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke={isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)'}
                strokeWidth={1}
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fontSize={10}
                fill={isDark ? '#94a3b8' : '#64748b'}
                fontFamily="JetBrains Mono, monospace"
              >
                {rawLabel}
              </text>
            </g>
          );
        })}

        <path
          d={buildPath(runB.sequence)}
          fill="none"
          stroke="#f59e0b"
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        <path
          d={buildPath(runA.sequence)}
          fill="none"
          stroke="#0284c7"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />

        <text
          x={W / 2}
          y={H - 5}
          textAnchor="middle"
          fontSize={10}
          fill={isDark ? '#94a3b8' : '#64748b'}
        >
          Шаги итерации (0 → {maxSteps})
        </text>
      </svg>
    </div>
  );
};

const CollatzScatterChart: React.FC<{
  points: Array<{ n: number; steps: number }>;
  selectedB: number;
  onPickNumber: (n: number) => void;
  isDark: boolean;
}> = ({ points, selectedB, onPickNumber, isDark }) => {
  const W = 680;
  const H = 135;
  const pad = 18;
  const maxN = points.length || 1;
  const maxS = Math.max(1, ...points.map((p) => p.steps));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto cursor-pointer">
      {points.map((pt) => {
        const cx = pad + (pt.n / maxN) * (W - pad * 2);
        const cy = H - pad - (pt.steps / maxS) * (H - pad * 2);
        const isSel = pt.n === selectedB;
        return (
          <circle
            key={pt.n}
            cx={cx}
            cy={cy}
            r={isSel ? 5.5 : 2.3}
            fill={isSel ? '#f59e0b' : isDark ? '#38bdf8' : '#0284c7'}
            fillOpacity={isSel ? 1 : 0.7}
            onClick={() => onPickNumber(pt.n)}
          >
            <title>
              n = {pt.n} → {pt.steps} шагов
            </title>
          </circle>
        );
      })}
    </svg>
  );
};
