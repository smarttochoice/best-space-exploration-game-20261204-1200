// physics.js — the ship's motion helpers, kept apart from the rules so the
// world stays about decisions and this file stays about movement.
import { CONFIG } from './config.js';

export function clampSpeed(vx, vy, max) {
  const speed = Math.hypot(vx, vy);
  if (speed <= max) return { vx, vy };
  return { vx: (vx / speed) * max, vy: (vy / speed) * max };
}

export function applyDrag(vx, vy, dt) {
  const factor = Math.max(0, 1 - CONFIG.dragPerSecond * dt);
  return { vx: vx * factor, vy: vy * factor };
}

/** Angle (radians) the ship should face for a thrust direction. */
export function angleForSteer(x, y) {
  return Math.atan2(y, x);
}
