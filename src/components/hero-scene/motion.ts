/** Mutable state shared by the scene's animation loops (never drives React renders). */
export class SceneMotion {
  /** Extra spin speed in rad/s, added by scrolling and clicks, decays to 0. */
  boost = 0;
  /** 0–1 burst of glow after an interaction, decays to 0. */
  energy = 0;
  reducedMotion = false;
  private lastScroll: number | null = null;

  /** A click on the helix: spin faster and glow for a moment. */
  kick() {
    this.boost += 2.2;
    this.energy = 1;
  }

  setReducedMotion(reduced: boolean) {
    this.reducedMotion = reduced;
  }

  /** Called once per frame: turns scroll velocity into spin and lets everything settle. */
  update(delta: number, scrollY: number) {
    if (!this.reducedMotion && this.lastScroll !== null) this.boost += (scrollY - this.lastScroll) * 0.0025;
    this.lastScroll = scrollY;
    this.boost *= Math.exp(-1.6 * delta);
    this.energy *= Math.exp(-1.2 * delta);
  }
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
