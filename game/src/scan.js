// scan.js — what a scan sweep can see from the ship, for the HUD hint line:
// the nearest unscanned world or undiscovered anomaly inside scan range.
import { CONFIG } from './config.js';

export function scanHint(state) {
  const ship = state.ship;
  for (const a of state.anomalies) {
    if (!a.found && Math.hypot(ship.x - a.x, ship.y - a.y) <= CONFIG.scanRange) {
      return `SCAN READY — anomaly signature near ${a.name}`;
    }
  }
  for (const p of state.planets) {
    if (p.kind === 'star' || p.scanned) continue;
    const gap = Math.hypot(ship.x - p.x, ship.y - p.y) - p.radius;
    if (gap <= CONFIG.scanRange) return `SCAN READY — uncharted world ${p.name} in range`;
  }
  return 'SPACE — no scan target in range. Fly to a world.';
}

export function nearestObjective(state) {
  const ship = state.ship;
  let best = null;
  let bestD = Infinity;
  for (const p of state.planets) {
    if (p.kind === 'star' || p.scanned) continue;
    const d = Math.hypot(ship.x - p.x, ship.y - p.y);
    if (d < bestD) { bestD = d; best = { name: p.name, x: p.x, y: p.y, kind: 'world' }; }
  }
  for (const a of state.anomalies) {
    if (a.found) continue;
    const d = Math.hypot(ship.x - a.x, ship.y - a.y);
    if (d < bestD) { bestD = d; best = { name: a.name, x: a.x, y: a.y, kind: 'anomaly' }; }
  }
  return best;
}
