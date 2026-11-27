// The road ahead: a stream of patterns the turkey runs into, generated
// just ahead of the screen and forgotten once they slide past. Stage one
// is the farmyard (fences, hay bales, mud, corn); past 700 metres the
// turkey bursts through the kitchen door and the hazards turn hot — ovens,
// stove burners and carving knives that drop from the ceiling. Difficulty
// is one knob: the run speed grows with distance, and the gaps between
// patterns shrink a little as the bird gets braver.

import { makeSeededRandom, pickFrom, rangeFrom } from './rng.js';
import { GROUND_Y } from './turkey.js';

export const STAGE_FARM_END = 700;
export const ESCAPE_DISTANCE = 1500;
export const PX_PER_METRE = 50;

const FARM_PATTERNS = ['cornArc', 'fence', 'bale', 'mud', 'fenceCorn', 'doubleFence', 'baleCorn', 'cornRow'];
const KITCHEN_PATTERNS = ['oven', 'knives', 'burner', 'ovenCorn', 'knifeOven', 'burnerCorn', 'panKnives'];

export class Level {
  constructor(seed = 20261127) {
    this.random = makeSeededRandom(seed);
    this.seed = seed;
    this.scrollPx = 0;
    this.nextSpawnPx = 900;
    this.obstacles = [];
    this.corns = [];
    this.knives = [];
    this.haystacks = [];
    this.props = [];
    this.spawnPropPx = 300;
    this.knifeId = 0;
  }

  get distance() {
    return this.scrollPx / PX_PER_METRE;
  }

  get stage() {
    return this.distance < STAGE_FARM_END ? 'farm' : 'kitchen';
  }

  get speed() {
    return Math.min(500, 290 + this.distance * 0.12);
  }

  reset(seed) {
    const fresh = new Level(seed === undefined ? this.seed : seed);
    Object.assign(this, fresh);
  }

  // Advance the world by dt seconds at the current run speed.
  advance(dt, speedMultiplier = 1) {
    const step = this.speed * speedMultiplier * dt;
    this.scrollPx += step;
    this.spawnAhead();
    this.spawnProps();
    const cutoff = this.scrollPx - 500;
    this.obstacles = this.obstacles.filter((o) => o.worldX + (o.w || 60) > cutoff);
    this.corns = this.corns.filter((c) => !c.taken && c.worldX > cutoff);
    this.knives = this.knives.filter((k) => k.worldX > cutoff && k.life > 0);
    this.haystacks = this.haystacks.filter((h) => h.worldX + h.w > cutoff);
    this.props = this.props.filter((p) => p.worldX + 400 > cutoff);
    for (const knife of this.knives) this.updateKnife(knife, dt);
    return step;
  }

  updateKnife(knife, dt) {
    if (knife.state === 'hanging') {
      knife.timer -= dt;
      if (knife.timer <= 0) {
        knife.state = 'falling';
        knife.velocityY = 60;
      }
    } else if (knife.state === 'falling') {
      knife.velocityY += 2600 * dt;
      knife.y += knife.velocityY * dt;
      if (knife.y >= GROUND_Y - 8) {
        knife.y = GROUND_Y - 8;
        knife.state = 'stuck';
        knife.timer = 1.3;
      }
    } else if (knife.state === 'stuck') {
      knife.timer -= dt;
      knife.life = knife.timer;
    }
  }

  screenX(worldX) {
    return 300 + (worldX - this.scrollPx);
  }

  spawnProps() {
    while (this.spawnPropPx < this.scrollPx + 1600) {
      const atFarm = this.spawnPropPx / PX_PER_METRE < STAGE_FARM_END;
      const kind = atFarm
        ? pickFrom(this.random, ['tree', 'fencePost', 'pumpkin', 'barn', 'sunflower', 'tree'])
        : pickFrom(this.random, ['table', 'window', 'panRack', 'shelf', 'table']);
      this.props.push({ kind, worldX: this.spawnPropPx, jitter: rangeFrom(this.random, -30, 30) });
      this.spawnPropPx += rangeFrom(this.random, 260, 520);
    }
  }

  spawnAhead() {
    while (this.nextSpawnPx < this.scrollPx + 1500) {
      const atFarm = this.nextSpawnPx / PX_PER_METRE < STAGE_FARM_END;
      const pattern = atFarm
        ? pickFrom(this.random, FARM_PATTERNS)
        : pickFrom(this.random, KITCHEN_PATTERNS);
      this.buildPattern(pattern, this.nextSpawnPx);
      const gap = rangeFrom(this.random, 150, 300) - Math.min(70, this.distance * 0.05);
      this.nextSpawnPx += gap + rangeFrom(this.random, 120, 260);
    }
  }

  addCorn(worldX, y, golden = false) {
    this.corns.push({ worldX, y, golden, taken: false, spin: this.random() * Math.PI * 2 });
  }

  addCornArc(worldX) {
    const heights = [GROUND_Y - 150, GROUND_Y - 185, GROUND_Y - 195, GROUND_Y - 185, GROUND_Y - 150];
    heights.forEach((y, i) => this.addCorn(worldX + i * 44, y, i === 2 && this.random() < 0.3));
  }

  buildPattern(pattern, x) {
    switch (pattern) {
      case 'cornArc':
        this.addCornArc(x);
        break;
      case 'cornRow':
        for (let i = 0; i < 5; i++) this.addCorn(x + i * 46, GROUND_Y - 46, i === 4);
        break;
      case 'fence':
        this.obstacles.push({ kind: 'fence', worldX: x, w: 26, h: 62 });
        break;
      case 'fenceCorn':
        this.obstacles.push({ kind: 'fence', worldX: x, w: 26, h: 62 });
        this.addCornArc(x - 20);
        break;
      case 'doubleFence':
        this.obstacles.push({ kind: 'fence', worldX: x, w: 26, h: 62 });
        this.obstacles.push({ kind: 'fence', worldX: x + 190, w: 26, h: 62 });
        this.addCorn(x + 95, GROUND_Y - 170);
        break;
      case 'bale':
        this.obstacles.push({ kind: 'bale', worldX: x, w: 74, h: 72 });
        this.haystacks.push({ worldX: x, w: 74 });
        break;
      case 'baleCorn':
        this.obstacles.push({ kind: 'bale', worldX: x, w: 74, h: 72 });
        this.haystacks.push({ worldX: x, w: 74 });
        this.addCornArc(x + 60);
        break;
      case 'mud':
        this.obstacles.push({ kind: 'mud', worldX: x, w: 130, h: 14 });
        this.addCorn(x + 160, GROUND_Y - 60);
        break;
      case 'oven':
        this.obstacles.push({ kind: 'oven', worldX: x, w: 150, h: 108, hot: true });
        break;
      case 'ovenCorn':
        this.obstacles.push({ kind: 'oven', worldX: x, w: 150, h: 108, hot: true });
        this.addCornArc(x - 30);
        break;
      case 'knifeOven':
        this.obstacles.push({ kind: 'oven', worldX: x, w: 150, h: 108, hot: true });
        this.dropKnife(x + 260);
        break;
      case 'burner':
        this.obstacles.push({ kind: 'burner', worldX: x, w: 140, h: 26, hot: true });
        this.addCorn(x + 180, GROUND_Y - 60);
        break;
      case 'burnerCorn':
        this.obstacles.push({ kind: 'burner', worldX: x, w: 140, h: 26, hot: true });
        this.addCornArc(x + 40);
        break;
      case 'knives':
        this.dropKnife(x);
        this.dropKnife(x + 150);
        this.dropKnife(x + 320);
        break;
      case 'panKnives':
        this.dropKnife(x);
        this.dropKnife(x + 220);
        for (let i = 0; i < 3; i++) this.addCorn(x + 60 + i * 46, GROUND_Y - 46);
        break;
      default:
        this.addCornArc(x);
        break;
    }
  }

  dropKnife(worldX) {
    this.knives.push({
      id: this.knifeId++,
      worldX,
      y: 104,
      velocityY: 0,
      state: 'hanging',
      timer: rangeFrom(this.random, 0.45, 0.95),
      life: 99,
    });
  }

  // The nearest haystack the turkey could duck behind, in screen pixels.
  nearestHaystackScreenX() {
    let best = null;
    for (const hay of this.haystacks) {
      const sx = this.screenX(hay.worldX);
      if (sx > 140 && sx < 480 && (best === null || Math.abs(sx - 300) < Math.abs(best - 300))) best = sx;
    }
    return best;
  }
}
