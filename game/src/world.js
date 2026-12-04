// world.js — the game's rules and state, with no drawing and no browser in it:
// the ship, the planets and anomalies, fuel, the mission clock, scanning, mining,
// the discovery log and the win/lose conditions. step() advances one fixed step
// and returns what happened as bit flags.
import { ANOMALIES, CONFIG, PLANETS } from './config.js';
import { applyDrag, clampSpeed } from './physics.js';

export const EVENT_SCAN = 1;
export const EVENT_MINE = 2;
export const EVENT_DISCOVER = 4;
export const EVENT_OVER = 8;
export const EVENT_WIN = 16;

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

export function createWorld(random) {
  const stars = [];
  for (let i = 0; i < 340; i += 1) {
    stars.push({
      x: random() * CONFIG.worldWidth,
      y: random() * CONFIG.worldHeight,
      size: 0.6 + random() * 1.8,
      twinkle: random() * Math.PI * 2,
    });
  }
  const planets = PLANETS.map((p) => ({ ...p, mined: false, scanned: false }));
  const anomalies = ANOMALIES.map((a) => ({ ...a, found: false }));

  const ship = {
    x: 2100, y: 1830, vx: 0, vy: 0, angle: -Math.PI / 2,
    thrusting: false, trail: [],
  };
  const state = {
    ship, planets, anomalies, stars,
    fuel: CONFIG.startFuel,
    ore: 0, crystal: 0, data: 0,
    catalogued: 0,
    timeLeft: CONFIG.missionSeconds,
    elapsed: 0,
    scanCooldown: 0,
    scanPulse: 0,
    scanPulseX: 0, scanPulseY: 0,
    discoveryBanner: '',
    discoveryTimer: 0,
    log: [],
    over: false,
    won: false,
    reason: '',
  };

  function addLog(text) {
    state.log.unshift(text);
    if (state.log.length > 6) state.log.length = 6;
  }

  function reset() {
    ship.x = 2100; ship.y = 1830; ship.vx = 0; ship.vy = 0;
    ship.angle = -Math.PI / 2; ship.thrusting = false; ship.trail.length = 0;
    for (const p of planets) { p.mined = false; p.scanned = false; }
    for (const a of anomalies) a.found = false;
    state.fuel = CONFIG.startFuel;
    state.ore = 0; state.crystal = 0; state.data = 0;
    state.catalogued = 0;
    state.timeLeft = CONFIG.missionSeconds;
    state.elapsed = 0;
    state.scanCooldown = 0; state.scanPulse = 0;
    state.discoveryBanner = ''; state.discoveryTimer = 0;
    state.log.length = 0;
    state.over = false; state.won = false; state.reason = '';
    addLog('Launched from Veyra beacon. Chart 6 worlds.');
    addLog('WASD / arrows thrust. SPACE scan. E mine.');
  }

  function nearestPlanet() {
    let best = null;
    let bestD = Infinity;
    for (const p of planets) {
      if (p.kind === 'star') continue;
      const d = distance(ship.x, ship.y, p.x, p.y) - p.radius;
      if (d < bestD) { bestD = d; best = p; }
    }
    return { planet: best, gap: bestD };
  }

  function mineYield(planet) {
    if (planet.kind === 'ocean') return { ore: 10, crystal: 0, data: 15 };
    if (planet.kind === 'ice') return { ore: 5, crystal: 25, data: 5 };
    if (planet.kind === 'gas') return { ore: 0, crystal: 10, data: 30 };
    if (planet.kind === 'desert') return { ore: 15, crystal: 15, data: 0 };
    if (planet.kind === 'jungle') return { ore: 5, crystal: 5, data: 25 };
    return { ore: 20, crystal: 5, data: 0 };
  }

  function checkWinLose() {
    if (state.catalogued >= CONFIG.winCatalog && !state.won) {
      state.won = true; state.over = true;
      state.reason = 'CATALOG COMPLETE — all 6 worlds charted.';
      addLog('CATALOG COMPLETE. Mission accomplished.');
      return EVENT_WIN;
    }
    if (state.fuel <= 0 && !state.over) {
      state.over = true;
      state.reason = 'OUT OF FUEL — the Lantern drifts dark.';
      addLog('Fuel exhausted. Mission over.');
      return EVENT_OVER;
    }
    if (state.timeLeft <= 0 && !state.over) {
      state.over = true;
      state.reason = 'MISSION CLOCK EXPIRED — window closed.';
      addLog('Mission clock expired.');
      return EVENT_OVER;
    }
    return 0;
  }

  /**
   * One fixed step. `steer` is {x, y} thrust direction (-1..1 each, normalised
   * by the caller), `scan` and `mine` are one-shot requests. Returns EVENT_* flags.
   */
  function step(dt, steer, scan, mine) {
    if (state.over) return 0;
    let events = 0;
    state.elapsed += dt;
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.scanCooldown > 0) state.scanCooldown -= dt;
    if (state.scanPulse > 0) state.scanPulse -= dt * 1.4;
    if (state.discoveryTimer > 0) state.discoveryTimer -= dt;

    const mag = Math.hypot(steer.x, steer.y);
    ship.thrusting = mag > 0.1 && state.fuel > 0;
    if (ship.thrusting) {
      const nx = steer.x / mag;
      const ny = steer.y / mag;
      ship.vx += nx * CONFIG.thrustAccel * dt;
      ship.vy += ny * CONFIG.thrustAccel * dt;
      ship.angle = Math.atan2(ny, nx);
      state.fuel = Math.max(0, state.fuel - CONFIG.thrustFuelPerSecond * dt);
      ship.trail.push({ x: ship.x, y: ship.y, life: 0.5 });
    }
    const dragged = applyDrag(ship.vx, ship.vy, dt);
    const clamped = clampSpeed(dragged.vx, dragged.vy, CONFIG.maxSpeed);
    ship.vx = clamped.vx;
    ship.vy = clamped.vy;
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    ship.x = Math.max(40, Math.min(CONFIG.worldWidth - 40, ship.x));
    ship.y = Math.max(40, Math.min(CONFIG.worldHeight - 40, ship.y));
    for (let i = ship.trail.length - 1; i >= 0; i -= 1) {
      ship.trail[i].life -= dt;
      if (ship.trail[i].life <= 0) ship.trail.splice(i, 1);
    }

    // Bounce softly off planets instead of passing through them.
    for (const p of planets) {
      const d = distance(ship.x, ship.y, p.x, p.y);
      const min = p.radius + CONFIG.shipRadius;
      if (d < min && d > 0.01) {
        const nx = (ship.x - p.x) / d;
        const ny = (ship.y - p.y) / d;
        ship.x = p.x + nx * min;
        ship.y = p.y + ny * min;
        const dot = ship.vx * nx + ship.vy * ny;
        if (dot < 0) { ship.vx -= 1.6 * dot * nx; ship.vy -= 1.6 * dot * ny; }
      }
    }

    if (scan && state.scanCooldown <= 0 && state.fuel >= CONFIG.scanFuelCost) {
      state.fuel -= CONFIG.scanFuelCost;
      state.scanCooldown = CONFIG.scanCooldownSeconds;
      state.scanPulse = 1;
      state.scanPulseX = ship.x;
      state.scanPulseY = ship.y;
      events |= EVENT_SCAN;
      let hit = null;
      for (const a of anomalies) {
        if (!a.found && distance(ship.x, ship.y, a.x, a.y) <= CONFIG.scanRange) { hit = a; break; }
      }
      if (hit) {
        hit.found = true;
        state.data += 40;
        state.discoveryBanner = `DISCOVERY — ${hit.name}`;
        state.discoveryTimer = 3.5;
        addLog(hit.find);
        events |= EVENT_DISCOVER;
      } else {
        const near = nearestPlanet();
        if (near.planet && near.gap <= CONFIG.scanRange && !near.planet.scanned) {
          near.planet.scanned = true;
          state.catalogued += 1;
          state.discoveryBanner = `CHARTED — ${near.planet.name}`;
          state.discoveryTimer = 3;
          addLog(`Charted ${near.planet.name}: ${near.planet.blurb}`);
          events |= EVENT_DISCOVER;
        } else if (near.planet && near.gap <= CONFIG.scanRange) {
          addLog(`Scan: ${near.planet.name} already charted. ${near.planet.resource} here.`);
        } else {
          addLog('Scan: empty space. Fly closer to a world.');
        }
      }
    }

    if (mine) {
      const near = nearestPlanet();
      if (near.planet && near.gap <= CONFIG.siteRange && !near.planet.mined) {
        near.planet.mined = true;
        const y = mineYield(near.planet);
        state.ore += y.ore; state.crystal += y.crystal; state.data += y.data;
        addLog(`Mined ${near.planet.name}: +${y.ore} ORE +${y.crystal} CRYSTAL +${y.data} DATA`);
        events |= EVENT_MINE;
      } else if (near.planet && near.gap <= CONFIG.siteRange) {
        addLog(`${near.planet.name} already mined out.`);
      } else if (near.planet && near.gap <= CONFIG.siteRange * 2) {
        addLog('Nothing to mine here — dock close to a world.');
      }
    }

    // Docking at the Veyra beacon refuels slowly: going home is a real decision.
    if (distance(ship.x, ship.y, 2100, 1500) <= CONFIG.dockRange) {
      state.fuel = Math.min(100, state.fuel + 12 * dt);
    }

    return events | checkWinLose();
  }

  reset();
  return { state, reset, step, nearestPlanet };
}
