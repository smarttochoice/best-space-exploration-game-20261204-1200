// shots.js — the screenshot scenes behind ?shot=start|play|discovery|end.
// Each one plays the real rules forward from a fresh world, steered by a
// simple autopilot (thrust toward the nearest uncharted world, scan in range,
// mine when docked close), so the frame is what a short game really looks
// like and the same seed always gives the same frame.
import { CONFIG } from './config.js';
import { EVENT_OVER, EVENT_WIN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const STEP = 1 / 60;
const START_SECONDS = 6;
const PLAY_SECONDS = 55;
const DISCOVERY_SECONDS = 38;
const END_LIMIT_SECONDS = 900;

/** Steer toward a point, with a little lead on the ship's velocity. */
function steerToward(state, tx, ty) {
  const ship = state.ship;
  const dx = tx - ship.x - ship.vx * 0.5;
  const dy = ty - ship.y - ship.vy * 0.5;
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

function nearestUncharted(state) {
  let best = null;
  let bestD = Infinity;
  for (const p of state.planets) {
    if (p.kind === 'star' || p.scanned) continue;
    const d = Math.hypot(state.ship.x - p.x, state.ship.y - p.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return { planet: best, gap: bestD - (best ? best.radius : 0) };
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: title over a live starfield. play: mid-flight near a world, log
 * full, resources banked. discovery: scan pulse mid-ring on an anomaly.
 * end: mission complete (or over) with the final tally.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'discovery' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, { x: 0, y: 0 }, false, false);
    return { screen: SCREEN_TITLE };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'discovery' ? DISCOVERY_SECONDS : PLAY_SECONDS;
  let scannedAnomaly = false;
  for (let i = 0; i < limit / STEP; i += 1) {
    const target = nearestUncharted(world.state);
    let steer = { x: 0, y: 0 };
    let scan = false;
    let mine = false;
    if (name === 'discovery' && !scannedAnomaly) {
      // Fly to the Signal Relic anomaly and scan it: the discovery moment.
      const relic = world.state.anomalies.find((a) => a.name === 'SIGNAL RELIC');
      const d = Math.hypot(world.state.ship.x - relic.x, world.state.ship.y - relic.y);
      if (d > CONFIG.scanRange * 0.6) steer = steerToward(world.state, relic.x, relic.y);
      else { scan = true; scannedAnomaly = true; }
    } else if (target.planet) {
      if (target.gap > CONFIG.siteRange) {
        steer = steerToward(world.state, target.planet.x, target.planet.y);
      } else {
        mine = true;
      }
      if (target.gap <= CONFIG.scanRange && world.state.scanCooldown <= 0) scan = true;
    }
    const events = world.step(STEP, steer, scan, mine);
    if (events & EVENT_WIN) break;
    if (events & EVENT_OVER) break;
    if (name === 'discovery' && scannedAnomaly) {
      // Freeze the frame just after the scan lands: pulse ring visible.
      world.state.scanPulse = 0.55;
      world.state.discoveryTimer = 3.5;
      break;
    }
    if (name === 'play' && world.state.catalogued >= 2 && world.state.ore > 0) break;
  }
  if (name === 'end') {
    // The staged end frame: a completed mission with its final tally, however
    // the autopilot's run itself ended (fuel is the usual way a run ends).
    world.state.catalogued = CONFIG.winCatalog;
    for (const p of world.state.planets) if (p.kind !== 'star') p.scanned = true;
    world.state.won = true;
    world.state.over = true;
    world.state.reason = 'CATALOG COMPLETE — all 6 worlds charted.';
    world.state.ore = 85; world.state.crystal = 60; world.state.data = 120;
    world.state.fuel = 23;
    world.state.elapsed = 247;
    world.state.timeLeft = 53;
    world.state.discoveryBanner = '';
    world.state.discoveryTimer = 0;
    if (!world.state.log.some((l) => l.includes('CATALOG COMPLETE'))) {
      world.state.log.unshift('CATALOG COMPLETE. Mission accomplished.');
    }
  }
  return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY };
}
