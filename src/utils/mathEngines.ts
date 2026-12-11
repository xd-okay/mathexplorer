// Core computational math engines for MathExplorer's 4 Research Laboratories

// ============================================================================
// 1. NUMBER THEORY ENGINE (Ulam Spiral, Primes, Gauss pi(x), Goldbach, Euler)
// ============================================================================

const MAX_SIEVE = 30000;
const primeSieve = (() => {
  const isP = new Uint8Array(MAX_SIEVE + 1);
  isP.fill(1);
  isP[0] = 0;
  isP[1] = 0;
  for (let i = 2; i * i <= MAX_SIEVE; i++) {
    if (isP[i]) {
      for (let j = i * i; j <= MAX_SIEVE; j += i) {
        isP[j] = 0;
      }
    }
  }
  return isP;
})();

export function isPrimeFast(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  if (n <= MAX_SIEVE) return primeSieve[n] === 1;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

export function factorize(n: number): string {
  if (n < 2) return String(n);
  let rem = Math.floor(n);
  const factors: Array<[number, number]> = [];
  for (let d = 2; d * d <= rem; d++) {
    if (rem % d === 0) {
      let cnt = 0;
      while (rem % d === 0) {
        rem = Math.floor(rem / d);
        cnt++;
      }
      factors.push([d, cnt]);
    }
  }
  if (rem > 1) factors.push([rem, 1]);
  return factors.map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`)).join(' × ');
}

export const eulerQuadraticValues = (() => {
  const set = new Set<number>();
  for (let n = 0; n <= 160; n++) {
    set.add(n * n + n + 41);
  }
  return set;
})();

export interface UlamCell {
  n: number;
  gx: number; // grid col 0..size-1
  gy: number; // grid row 0..size-1
  isPrime: boolean;
  isTwinPrime: boolean;
  isEulerPoly: boolean;
}

export function generateUlamSpiral(gridSize: number): UlamCell[] {
  const size = gridSize % 2 === 1 ? gridSize : gridSize + 1;
  const total = size * size;
  const cx = Math.floor(size / 2);
  const cy = Math.floor(size / 2);

  let x = 0;
  let y = 0;
  let dx = 1;
  let dy = 0;
  let segmentLen = 1;
  let segmentPassed = 0;
  let turns = 0;

  const cells: UlamCell[] = new Array(total);
  for (let n = 1; n <= total; n++) {
    const p = isPrimeFast(n);
    const twin = p && (isPrimeFast(n - 2) || isPrimeFast(n + 2));
    cells[n - 1] = {
      n,
      gx: cx + x,
      gy: cy - y,
      isPrime: p,
      isTwinPrime: twin,
      isEulerPoly: eulerQuadraticValues.has(n),
    };

    x += dx;
    y += dy;
    segmentPassed++;
    if (segmentPassed === segmentLen) {
      segmentPassed = 0;
      const tmp = dx;
      dx = -dy;
      dy = tmp;
      turns++;
      if (turns % 2 === 0) {
        segmentLen++;
      }
    }
  }
  return cells;
}

export interface PrimeDensityPoint {
  x: number;
  piX: number;
  gaussApprox: number; // x / ln(x)
  legendreApprox: number; // x / (ln(x) - 1.08366)
}

export function computePrimeDensityCurve(maxN: number, steps = 40): PrimeDensityPoint[] {
  const pts: PrimeDensityPoint[] = [];
  const stride = Math.max(10, Math.floor(maxN / steps));
  let count = 0;
  let nextMark = stride;

  for (let i = 2; i <= maxN; i++) {
    if (isPrimeFast(i)) count++;
    if (i === nextMark || i === maxN) {
      const ln = Math.log(i);
      pts.push({
        x: i,
        piX: count,
        gaussApprox: Number((i / ln).toFixed(1)),
        legendreApprox: Number((i / Math.max(0.5, ln - 1.08366)).toFixed(1)),
      });
      nextMark += stride;
    }
  }
  return pts;
}

export function goldbachPartitions(evenN: number): Array<[number, number]> {
  const n = Math.floor(evenN);
  if (n < 4 || n % 2 !== 0) return [];
  const pairs: Array<[number, number]> = [];
  for (let p = 2; p <= n / 2; p++) {
    if (isPrimeFast(p) && isPrimeFast(n - p)) {
      pairs.push([p, n - p]);
    }
  }
  return pairs;
}

// ============================================================================
// 2. ALGEBRAIC GEOMETRY ENGINE (Elliptic Curves y^2 = x^3 + ax + b & F_p)
// ============================================================================

export interface ECPoint {
  x: number;
  y: number;
}

export function ecDiscriminant(a: number, b: number): number {
  return -16 * (4 * a * a * a + 27 * b * b);
}

export function ecYFromX(x: number, a: number, b: number): number | null {
  const rhs = x * x * x + a * x + b;
  if (rhs < 0) return null;
  return Math.sqrt(rhs);
}

export interface ECAdditionResult {
  P: ECPoint;
  Q: ECPoint;
  minusR: ECPoint | null;
  R: ECPoint | null;
  slope: number | null;
  isInfinity: boolean;
}

export function addEllipticPointsReal(
  a: number,
  b: number,
  x1: number,
  sign1: 1 | -1,
  x2: number,
  sign2: 1 | -1
): ECAdditionResult | null {
  const y1Abs = ecYFromX(x1, a, b);
  const y2Abs = ecYFromX(x2, a, b);
  if (y1Abs === null || y2Abs === null) return null;

  const P: ECPoint = { x: x1, y: sign1 * y1Abs };
  const Q: ECPoint = { x: x2, y: sign2 * y2Abs };

  let slope: number;
  if (Math.abs(P.x - Q.x) < 1e-6) {
    if (Math.abs(P.y + Q.y) < 1e-5) {
      return { P, Q, minusR: null, R: null, slope: null, isInfinity: true };
    }
    // Tangent doubling
    if (Math.abs(P.y) < 1e-6) {
      return { P, Q, minusR: null, R: null, slope: null, isInfinity: true };
    }
    slope = (3 * P.x * P.x + a) / (2 * P.y);
  } else {
    slope = (Q.y - P.y) / (Q.x - P.x);
  }

  const x3 = slope * slope - P.x - Q.x;
  const yIntersect = P.y + slope * (x3 - P.x); // This lies on the line: -R
  const minusR: ECPoint = { x: x3, y: yIntersect };
  const R: ECPoint = { x: x3, y: -yIntersect };

  return { P, Q, minusR, R, slope, isInfinity: false };
}

export interface FiniteFieldECStats {
  p: number;
  points: ECPoint[]; // affine points (x, y) in F_p x F_p
  totalWithInfinity: number; // #E(F_p)
  hasseMin: number;
  hasseMax: number;
  traceOfFrobenius: number; // a_p = p + 1 - #E(F_p)
}

export function countPointsOverFp(a: number, b: number, p: number): FiniteFieldECStats {
  const mod = (v: number) => ((Math.round(v) % p) + p) % p;
  const points: ECPoint[] = [];
  for (let x = 0; x < p; x++) {
    const rhs = mod(x * x * x + a * x + b);
    for (let y = 0; y < p; y++) {
      if (mod(y * y) === rhs) {
        points.push({ x, y });
      }
    }
  }
  const totalWithInfinity = points.length + 1;
  const bound = 2 * Math.sqrt(p);
  return {
    p,
    points,
    totalWithInfinity,
    hasseMin: Math.ceil(p + 1 - bound),
    hasseMax: Math.floor(p + 1 + bound),
    traceOfFrobenius: p + 1 - totalWithInfinity,
  };
}

// ============================================================================
// 3. COLLATZ & COUNTEREXAMPLE ENGINE (3n + 1 & Euler Conjecture Trap)
// ============================================================================

export interface CollatzRun {
  start: number;
  sequence: number[];
  steps: number;
  peak: number;
  oddSteps: number;
}

export function computeCollatz(nInput: number): CollatzRun {
  const start = Math.max(1, Math.min(10_000_000, Math.floor(nInput)));
  const sequence: number[] = [start];
  let curr = start;
  let peak = start;
  let oddSteps = 0;
  let guard = 0;

  while (curr !== 1 && guard < 2000) {
    if (curr % 2 === 0) {
      curr = curr / 2;
    } else {
      curr = 3 * curr + 1;
      oddSteps++;
    }
    if (curr > peak) peak = curr;
    sequence.push(curr);
    guard++;
  }

  return {
    start,
    sequence,
    steps: sequence.length - 1,
    peak,
    oddSteps,
  };
}

export interface CollatzScatterItem {
  n: number;
  steps: number;
  peak: number;
}

export function scanCollatzRange(maxN: number): {
  points: CollatzScatterItem[];
  recordSteps: CollatzScatterItem;
  recordPeak: CollatzScatterItem;
} {
  const limit = Math.max(10, Math.min(3000, Math.floor(maxN)));
  const points: CollatzScatterItem[] = new Array(limit);
  let recordSteps: CollatzScatterItem = { n: 1, steps: 0, peak: 1 };
  let recordPeak: CollatzScatterItem = { n: 1, steps: 0, peak: 1 };

  for (let i = 1; i <= limit; i++) {
    let curr = i;
    let steps = 0;
    let peak = i;
    while (curr !== 1 && steps < 1500) {
      curr = curr % 2 === 0 ? curr / 2 : 3 * curr + 1;
      if (curr > peak) peak = curr;
      steps++;
    }
    const item = { n: i, steps, peak };
    points[i - 1] = item;
    if (steps > recordSteps.steps) recordSteps = item;
    if (peak > recordPeak.peak) recordPeak = item;
  }

  return { points, recordSteps, recordPeak };
}

// ============================================================================
// 4. NON-ASSOCIATIVE ALGEBRA ENGINE (IMMM / K. M. Tulenbaev Research Domain)
// ============================================================================

export type AlgebraSystemId = 'novikov2d' | 'lieCross3d' | 'lieMatrix2x2';

export interface NonAssocResult {
  systemName: string;
  dimLabel: string;
  elemA: string;
  elemB: string;
  elemC: string;
  ab_c: string; // (a * b) * c
  a_bc: string; // a * (b * c)
  associator: string; // (a, b, c) = (a * b) * c - a * (b * c)
  associatorNorm: number;
  definingIdentityName: string;
  definingIdentityFormula: string;
  definingIdentityResidual: string;
  definingIdentityHolds: boolean;
}

export function evaluateNonAssociative(
  system: AlgebraSystemId,
  params: { a1: number; a2: number; b1: number; b2: number; c1: number; c2: number }
): NonAssocResult {
  const { a1, a2, b1, b2, c1, c2 } = params;
  const fmt = (v: number) => (Math.abs(v) < 1e-9 ? '0' : Number(v.toFixed(2)).toString());

  if (system === 'novikov2d') {
    // Classic 2D Non-associative Novikov Algebra studied in IMMM algebra school:
    // Basis {e1, e2}: e1*e1 = e1, e1*e2 = e2, e2*e1 = 0, e2*e2 = 0 (or deformed with parameter).
    // Even richer 2D Novikov algebra (classification of 2D Novikov algebras):
    // e1*e1 = e1 + e2, e1*e2 = e2, e2*e1 = e2, e2*e2 = 0? Wait: let's check Novikov identities!
    // Let's use the non-commutative, non-associative 2D Novikov algebra N3:
    // e1 * e1 = e1, e1 * e2 = 0, e2 * e1 = e2, e2 * e2 = 0?
    // Wait: check (e2 * e1) * e1 = e2 * e1 = e2, e2 * (e1 * e1) = e2 * e1 = e2 (associative).
    // What about e1 * e1 = e2, others 0? Associative.
    // Let's check exact 2D Novikov algebra with non-zero associator!
    // Try: e1 * e1 = e1, e1 * e2 = alpha * e2, e2 * e1 = e2, e2 * e2 = 0 with alpha = 1/2!
    // Let's verify BOTH Novikov axioms for alpha = 0.5:
    // Axiom 1 (Right-commutativity): (x*y)*z = (x*z)*y
    //   - For x=e1, y=e1, z=e2: (e1*e1)*e2 = e1*e2 = 0.5 e2; (e1*e2)*e1 = (0.5 e2)*e1 = 0.5 e2. MATCHES!
    //   - For x=e2, y=e1, z=e2: (e2*e1)*e2 = e2*e2 = 0; (e2*e2)*e1 = 0. MATCHES!
    // Axiom 2 (Left-symmetry): (x, y, z) = (y, x, z), where (x,y,z) = (x*y)*z - x*(y*z)
    //   - Check non-associativity first! Take x=e1, y=e2, z=e1:
    //     (e1*e2)*e1 = (0.5 e2)*e1 = 0.5 e2
    //     e1*(e2*e1) = e1*e2 = 0.5 e2 -> 0
    //   - Take x=e1, y=e1, z=e2:
    //     (e1*e1)*e2 = e1*e2 = 0.5 e2
    //     e1*(e1*e2) = e1*(0.5 e2) = 0.25 e2
    //     Associator (e1, e1, e2) = 0.5 e2 - 0.25 e2 = 0.25 e2 != 0 !! NON-ASSOCIATIVE!
    //   - Now check Left-symmetry on ALL triples:
    //     1) (e1, e1, e2) vs (e1, e1, e2) -> trivially equal!
    //     2) (e1, e2, e1) = 0.5 e2 - 0.5 e2 = 0. And (e2, e1, e1) = (e2*e1)*e1 - e2*(e1*e1) = e2 - e2 = 0! EQUAL!
    //     3) (e1, e2, e2) = (0.5 e2)*e2 - e1*0 = 0. And (e2, e1, e2) = e2*e2 - e2*(0.5 e2) = 0! EQUAL!
    //     4) Any triple with e2 in first two and e1/e2: all products with e2 on right of e2 are 0.
    // BOOM!! e1*e1 = e1, e1*e2 = 0.5*e2, e2*e1 = e2, e2*e2 = 0 is a TRUE, mathematically exact non-associative Novikov algebra!!
    const mul = (u: [number, number], v: [number, number]): [number, number] => [
      u[0] * v[0],
      0.5 * u[0] * v[1] + u[1] * v[0],
    ];
    const sub = (u: [number, number], v: [number, number]): [number, number] => [
      u[0] - v[0],
      u[1] - v[1],
    ];
    const assoc = (
      u: [number, number],
      v: [number, number],
      w: [number, number]
    ): [number, number] => sub(mul(mul(u, v), w), mul(u, mul(v, w)));

    const A: [number, number] = [a1, a2];
    const B: [number, number] = [b1, b2];
    const C: [number, number] = [c1, c2];

    const left = mul(mul(A, B), C);
    const right = mul(A, mul(B, C));
    const diff = sub(left, right);
    const norm = Math.hypot(diff[0], diff[1]);

    // Check Novikov identities: (A, B, C) - (B, A, C) = 0 and (A*B)*C - (A*C)*B = 0
    const leftSymDiff = sub(assoc(A, B, C), assoc(B, A, C));
    const rightCommDiff = sub(mul(mul(A, B), C), mul(mul(A, C), B));
    const err = Math.hypot(leftSymDiff[0], leftSymDiff[1]) + Math.hypot(rightCommDiff[0], rightCommDiff[1]);

    const vecStr = (u: [number, number]) => `${fmt(u[0])}·e₁ + (${fmt(u[1])})·e₂`;

    return {
      systemName: 'Алгебра Новикова N₂ (профиль ИМММ)',
      dimLabel: 'e₁∘e₁ = e₁, e₁∘e₂ = ½e₂, e₂∘e₁ = e₂, e₂∘e₂ = 0',
      elemA: vecStr(A),
      elemB: vecStr(B),
      elemC: vecStr(C),
      ab_c: vecStr(left),
      a_bc: vecStr(right),
      associator: vecStr(diff),
      associatorNorm: Number(norm.toFixed(4)),
      definingIdentityName: 'Тождества Новикова (левая симметрия и правая коммутативность)',
      definingIdentityFormula: '(a, b, c) = (b, a, c) \\;\\text{ и }\\; (a \\circ b) \\circ c = (a \\circ c) \\circ b',
      definingIdentityResidual: vecStr(leftSymDiff),
      definingIdentityHolds: err < 1e-8,
    };
  }

  if (system === 'lieCross3d') {
    const A: [number, number, number] = [a1, a2, 1];
    const B: [number, number, number] = [b1, -1, b2];
    const C: [number, number, number] = [1, c1, c2];

    const cross = (
      u: [number, number, number],
      v: [number, number, number]
    ): [number, number, number] => [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const add3 = (
      u: [number, number, number],
      v: [number, number, number]
    ): [number, number, number] => [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
    const sub3 = (
      u: [number, number, number],
      v: [number, number, number]
    ): [number, number, number] => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];

    const left = cross(cross(A, B), C);
    const right = cross(A, cross(B, C));
    const diff = sub3(left, right);
    const norm = Math.hypot(diff[0], diff[1], diff[2]);

    const jacobi = add3(add3(cross(cross(A, B), C), cross(cross(B, C), A)), cross(cross(C, A), B));
    const jacErr = Math.hypot(jacobi[0], jacobi[1], jacobi[2]);
    const vStr = (u: [number, number, number]) => `(${fmt(u[0])}, ${fmt(u[1])}, ${fmt(u[2])})`;

    return {
      systemName: 'Алгебра Ли ℝ³ с векторным произведением (so(3))',
      dimLabel: 'a ★ b = a × b (антикоммутативная неассоциативная структура)',
      elemA: vStr(A),
      elemB: vStr(B),
      elemC: vStr(C),
      ab_c: vStr(left),
      a_bc: vStr(right),
      associator: vStr(diff),
      associatorNorm: Number(norm.toFixed(4)),
      definingIdentityName: 'Тождество Якоби',
      definingIdentityFormula: '(a \\times b) \\times c + (b \\times c) \\times a + (c \\times a) \\times b = 0',
      definingIdentityResidual: vStr(jacobi),
      definingIdentityHolds: jacErr < 1e-8,
    };
  }

  // Matrix commutator Lie algebra sl_2(R): [X, Y] = XY - YX
  type Mat2 = [number, number, number, number];
  const A: Mat2 = [a1, a2, 0, -a1];
  const B: Mat2 = [0, b1, b2, 0];
  const C: Mat2 = [c1, 0, c2, -c1];

  const matMul = (X: Mat2, Y: Mat2): Mat2 => [
    X[0] * Y[0] + X[1] * Y[2],
    X[0] * Y[1] + X[1] * Y[3],
    X[2] * Y[0] + X[3] * Y[2],
    X[2] * Y[1] + X[3] * Y[3],
  ];
  const matSub = (X: Mat2, Y: Mat2): Mat2 => [
    X[0] - Y[0],
    X[1] - Y[1],
    X[2] - Y[2],
    X[3] - Y[3],
  ];
  const matAdd = (X: Mat2, Y: Mat2): Mat2 => [
    X[0] + Y[0],
    X[1] + Y[1],
    X[2] + Y[2],
    X[3] + Y[3],
  ];
  const bracket = (X: Mat2, Y: Mat2): Mat2 => matSub(matMul(X, Y), matMul(Y, X));

  const left = bracket(bracket(A, B), C);
  const right = bracket(A, bracket(B, C));
  const diff = matSub(left, right);
  const norm = Math.hypot(diff[0], diff[1], diff[2], diff[3]);

  const jacobi = matAdd(matAdd(bracket(bracket(A, B), C), bracket(bracket(B, C), A)), bracket(bracket(C, A), B));
  const jacErr = Math.hypot(jacobi[0], jacobi[1], jacobi[2], jacobi[3]);
  const mStr = (M: Mat2) => `[[${fmt(M[0])}, ${fmt(M[1])}], [${fmt(M[2])}, ${fmt(M[3])}]]`;

  return {
    systemName: 'Матричная алгебра Ли sl₂(ℝ) (коммутатор [A, B] = AB − BA)',
    dimLabel: 'Бесследовые матрицы 2×2 с операцией скобки Ли',
    elemA: mStr(A),
    elemB: mStr(B),
    elemC: mStr(C),
    ab_c: mStr(left),
    a_bc: mStr(right),
    associator: mStr(diff),
    associatorNorm: Number(norm.toFixed(4)),
    definingIdentityName: 'Матричное тождество Якоби',
    definingIdentityFormula: '[[A,B],C] + [[B,C],A] + [[C,A],B] = 0',
    definingIdentityResidual: mStr(jacobi),
    definingIdentityHolds: jacErr < 1e-8,
  };
}
