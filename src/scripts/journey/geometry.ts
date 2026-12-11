/*
 * Geometry for the journey line. Nothing here touches the DOM except
 * sampleTable, which measures a real <path> once after each layout change.
 * Ported from the squiggle-thread prototype.
 */

export type Point = [x: number, y: number];

/** A slide's box in page pixels, and which half its copy sits in. */
export interface SlideBox {
  top: number;
  height: number;
  side: "left" | "right";
  /** Bottom of the slide's copy, so the line can pass below it */
  copyBottom: number;
}

export interface ThreadLayout {
  /** Page width in px */
  width: number;
  /** Phone layout: the line runs down the left margin */
  small: boolean;
  /** Where the line starts (top of the intro cue) */
  start: Point;
  /** Where the line ends (top of the footer's sun) */
  end: Point;
  slides: SlideBox[];
}

/**
 * Lay out the points the line passes through. It drops straight down from
 * the cue until it reaches the first slide, then bends toward the empty half
 * of each slide (crossing the middle between slides) and drops straight
 * into the top of the sun. Pass the result to smoothPath with { straightStart: true } so the
 * first stretch stays straight.
 */
export function buildThreadPoints({ width, small, start, end, slides }: ThreadLayout): Point[] {
  const cx = small ? 26 : width / 2;
  const swing = small ? 10 : Math.min(width * 0.2, 300); // how far the line bends toward the empty half
  const pts: Point[] = [start];

  slides.forEach((s, i) => {
    const dir = s.side === "left" ? 1 : -1; // copy on the left, line bends right (and vice versa)
    const mid = s.top + s.height / 2;
    const next = slides[i + 1];
    if (i === 0) pts.push([start[0], s.top]); // straight down from the cue; the bending starts here
    pts.push([cx + dir * swing, mid]);
    // cross the middle at the seam with the next slide
    if (next) pts.push([cx, s.top + s.height]);
  });

  // After the last slide, swing over to a point above the sun and drop
  // straight into its top. On a phone the line runs down the margin beside
  // the copy, so it first passes below the copy to avoid crossing the text.
  const lastSlide = slides[slides.length - 1];
  let from = pts[pts.length - 1]![1];
  if (lastSlide && small) {
    from = lastSlide.copyBottom + 48;
    pts.push([cx, from]);
  }
  const drop = Math.min(180, Math.max(30, (end[1] - from) * 0.5));
  if (end[1] - drop > from + 20) pts.push([end[0], end[1] - drop]);
  pts.push(end);
  return pts;
}

/**
 * Join points into one smooth SVG path with centripetal Catmull-Rom curves
 * (the same maths as d3.curveCatmullRom.alpha(0.5)), which don't overshoot or
 * kink where points are unevenly spaced.
 *
 * With straightStart, the first two points are joined by a straight line and
 * the curve leaves the second point heading the same way, so the bend begins
 * smoothly instead of the straight stretch bowing early.
 */
export function smoothPath(
  p: Point[],
  { alpha = 0.5, straightStart = false }: { alpha?: number; straightStart?: boolean } = {},
): string {
  if (p.length < 2) return "";
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(p[0]![0])} ${f(p[0]![1])}`;
  let from = 0;
  if (straightStart) {
    d += ` L${f(p[1]![0])} ${f(p[1]![1])}`;
    from = 1;
  }
  for (let i = from; i < p.length - 1; i++) {
    const p1 = p[i]!;
    const p0 = p[i - 1] ?? p1;
    const p2 = p[i + 1]!;
    const p3 = p[i + 2] ?? p2;
    const [c1Default, c2] = controlPoints(p0, p1, p2, p3, alpha);
    let c1 = c1Default;
    if (straightStart && i === 1) {
      // carry on in the straight stretch's direction
      const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
      const reach = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 3;
      c1 = [p1[0] + ((p1[0] - p0[0]) / len) * reach, p1[1] + ((p1[1] - p0[1]) / len) * reach];
    }
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

function controlPoints(p0: Point, p1: Point, p2: Point, p3: Point, a: number): [Point, Point] {
  const dist = (u: Point, v: Point) => Math.hypot(u[0] - v[0], u[1] - v[1]);
  const l01 = dist(p0, p1);
  const l12 = dist(p1, p2);
  const l23 = dist(p2, p3);
  const l01a = l01 ** a;
  const l12a = l12 ** a;
  const l23a = l23 ** a;
  const l01_2a = l01 ** (2 * a);
  const l12_2a = l12 ** (2 * a);
  const l23_2a = l23 ** (2 * a);
  let c1: Point = [p1[0], p1[1]];
  let c2: Point = [p2[0], p2[1]];
  if (l01a > 1e-6) {
    const A = 2 * l01_2a + 3 * l01a * l12a + l12_2a;
    const n = 3 * l01a * (l01a + l12a);
    c1 = [
      (p1[0] * A - p0[0] * l12_2a + p2[0] * l01_2a) / n,
      (p1[1] * A - p0[1] * l12_2a + p2[1] * l01_2a) / n,
    ];
  }
  if (l23a > 1e-6) {
    const B = 2 * l23_2a + 3 * l23a * l12a + l12_2a;
    const m = 3 * l23a * (l23a + l12a);
    c2 = [
      (p2[0] * B + p1[0] * l23_2a - p3[0] * l12_2a) / m,
      (p2[1] * B + p1[1] * l23_2a - p3[1] * l12_2a) / m,
    ];
  }
  return [c1, c2];
}

/** The path sampled every few px: length, position, and the lowest point reached so far. */
export interface SampleTable {
  total: number;
  len: Float32Array;
  x: Float32Array;
  y: Float32Array;
  /** Running maximum of y, so the table stays sorted by height */
  yMax: Float32Array;
  n: number;
}

/**
 * Sample the path every `step` px, so "how much line goes with this scroll
 * position" is a binary search instead of walking the path every frame.
 */
export function sampleTable(pathEl: SVGPathElement, step = 6): SampleTable {
  const total = pathEl.getTotalLength();
  const n = Math.max(2, Math.ceil(total / step));
  const len = new Float32Array(n + 1);
  const x = new Float32Array(n + 1);
  const y = new Float32Array(n + 1);
  const yMax = new Float32Array(n + 1);
  let top = -Infinity;
  for (let i = 0; i <= n; i++) {
    const L = (total * i) / n;
    const pt = pathEl.getPointAtLength(L);
    len[i] = L;
    x[i] = pt.x;
    y[i] = pt.y;
    top = Math.max(top, pt.y);
    yMax[i] = top;
  }
  return { total, len, x, y, yMax, n };
}

/** Length of line whose lowest point so far sits at or above `targetY`. */
export function lengthAtY(t: SampleTable, targetY: number): number {
  if (targetY <= t.yMax[0]!) return 0;
  if (targetY >= t.yMax[t.n]!) return t.total;
  let lo = 0;
  let hi = t.n;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (t.yMax[mid]! <= targetY) lo = mid;
    else hi = mid;
  }
  const span = t.yMax[hi]! - t.yMax[lo]!;
  const frac = span > 0 ? (targetY - t.yMax[lo]!) / span : 1;
  return t.len[lo]! + (t.len[hi]! - t.len[lo]!) * frac;
}

/** Point on the line at length L, read from the table. */
export function pointAt(t: SampleTable, L: number): Point {
  const pos = (Math.min(Math.max(L, 0), t.total) / t.total) * t.n;
  const i = Math.min(Math.floor(pos), t.n - 1);
  const f = pos - i;
  return [t.x[i]! + (t.x[i + 1]! - t.x[i]!) * f, t.y[i]! + (t.y[i + 1]! - t.y[i]!) * f];
}
