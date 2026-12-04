// config.js — every tunable number and every original name in one place.
// Names, palette and numbers are invented for this game; nothing is copied from another game.
export const CONFIG = {
  worldWidth: 4200,
  worldHeight: 3000,
  viewWidth: 1280,
  viewHeight: 720,
  missionSeconds: 300,
  startFuel: 100,
  thrustAccel: 260,
  thrustFuelPerSecond: 2.5,
  scanFuelCost: 4,
  scanRange: 560,
  scanCooldownSeconds: 2.5,
  dockRange: 170,
  siteRange: 110,
  shipRadius: 16,
  maxSpeed: 330,
  dragPerSecond: 0.35,
  winCatalog: 6,
};

// Original star-system names, invented for this game.
export const SYSTEM_NAME = 'VEYRA REACH';
export const SHIP_NAME = 'SS LANTERN';
export const PLANETS = [
  { name: 'VEYRA', kind: 'star', color: '#ffd166', radius: 90, x: 2100, y: 1500, resource: '—', blurb: 'G-class star. Home beacon.' },
  { name: 'KETH', kind: 'rocky', color: '#c98f5f', radius: 52, x: 700, y: 620, resource: 'FERROX ORE', blurb: 'Rust-red ridges. Rich ferrox veins.' },
  { name: 'ILO', kind: 'ocean', color: '#4db2e8', radius: 64, x: 3300, y: 700, resource: 'AQUA CELLS', blurb: 'Shallow seas hide aqua cells.' },
  { name: 'TARN', kind: 'ice', color: '#bfe8ff', radius: 46, x: 3500, y: 2350, resource: 'CRYO SHARDS', blurb: 'Frozen methane fields.' },
  { name: 'NYX-9', kind: 'gas', color: '#b78ae0', radius: 78, x: 900, y: 2400, resource: 'HELIX GAS', blurb: 'Storm bands of helix gas.' },
  { name: 'ORRA', kind: 'desert', color: '#e8c25a', radius: 40, x: 2100, y: 480, resource: 'SOLAR GLASS', blurb: 'Dune sea of solar glass.' },
  { name: 'PELL', kind: 'jungle', color: '#6fce7e', radius: 56, x: 1500, y: 2650, resource: 'SPORE BLOOMS', blurb: 'Bioluminescent spore blooms.' },
];

export const ANOMALIES = [
  { name: 'DERELICT KEEL', x: 2650, y: 1150, find: 'Derelict keel — salvage cache +40 DATA' },
  { name: 'SIGNAL RELIC', x: 1150, y: 1450, find: 'Signal relic — first-contact beacon +40 DATA' },
  { name: 'COMET VAULT', x: 3050, y: 1850, find: 'Comet vault — frozen core +30 CRYSTAL' },
];

export const HUD_COLORS = {
  panel: 'rgba(6, 12, 28, 0.82)',
  panelBorder: '#2e4a7a',
  text: '#dfe9ff',
  dim: '#8fa3c8',
  accent: '#ffd166',
  good: '#6fce7e',
  warn: '#ff9f43',
  bad: '#ff5d5d',
  fuel: '#ffb347',
};
