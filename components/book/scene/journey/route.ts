// A road through a journey world: a smoothed polyline on the page, parametrised by distance travelled.

import type { Pt } from "../paper";

function catmull(pts: Pt[], samples: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < samples; k++) {
      const t = k / samples, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export class Route {
  readonly pts: Pt[];
  readonly cum: number[];
  readonly length: number;

  constructor(control: Pt[], samples = 14) {
    this.pts = catmull(control, samples);
    this.cum = [0];
    for (let i = 1; i < this.pts.length; i++) {
      const [ax, az] = this.pts[i - 1], [bx, bz] = this.pts[i];
      this.cum.push(this.cum[i - 1] + Math.hypot(bx - ax, bz - az));
    }
    this.length = this.cum[this.cum.length - 1];
  }

  private seg(s: number) {
    const d = Math.min(Math.max(s, 0), this.length);
    let lo = 0, hi = this.cum.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (this.cum[mid] <= d) lo = mid;
      else hi = mid;
    }
    const span = this.cum[hi] - this.cum[lo] || 1;
    return { i: lo, t: (d - this.cum[lo]) / span };
  }

  /** Point on the road at distance s. */
  at(s: number): Pt {
    const { i, t } = this.seg(s);
    const a = this.pts[i], b = this.pts[Math.min(i + 1, this.pts.length - 1)];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }

  /** Heading (radians about +y, 0 = travelling toward +x) at distance s. */
  heading(s: number) {
    const a = this.at(s - 0.25), b = this.at(s + 0.25);
    return Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  }

  /** Distance along the road of the point nearest to x (the road runs left to right). */
  sAtX(x: number) {
    let best = 0, bestD = Infinity;
    for (let i = 0; i < this.pts.length; i++) {
      const d = Math.abs(this.pts[i][0] - x);
      if (d < bestD) {
        bestD = d;
        best = this.cum[i];
      }
    }
    return best;
  }
}
