// Verdant Acres — the rules, pure data, no DOM. A garden is 12 plots.
// Each plot holds soil moisture and, at most, one crop. Crops grow when
// their bed is watered at the end of a day; a dry crop wilts after two
// dry days and watering brings it back. Seasons favour one crop each:
// it matures a day sooner and sells for half again as much.

import {
  CROPS,
  DAY_SECONDS,
  DAYS_PER_SEASON,
  FIELD,
  SEASON_BONUS_DAYS,
  SEASON_FAVOURITE,
  SEASON_SELL_MULTIPLIER,
  SEASONS,
  START,
  TOTAL_DAYS,
  WILT_DRY_DAYS,
  WALK_SPEED,
} from "./config.js";

export const PLOT_COUNT = FIELD.cols * FIELD.rows;

export function seasonOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function seasonName(day) {
  return SEASONS[seasonOf(day)];
}

export function favouriteCrop(day) {
  return SEASON_FAVOURITE[seasonOf(day)];
}

// Watered days a crop needs to mature on this day, with the season bonus.
export function daysToMature(cropIndex, day) {
  const base = CROPS[cropIndex].days;
  const bonus = cropIndex === favouriteCrop(day) ? SEASON_BONUS_DAYS : 0;
  return Math.max(1, base - bonus);
}

// What one harvested crop pays on this day, with the season bonus.
export function sellPrice(cropIndex, day) {
  const base = CROPS[cropIndex].sell;
  if (cropIndex === favouriteCrop(day)) {
    return Math.round(base * SEASON_SELL_MULTIPLIER);
  }
  return base;
}

// Growth stage 0..3 from watered days so far.
export function growthStage(crop, day) {
  const need = daysToMature(crop.type, day);
  const stage = Math.floor((crop.wateredDays / need) * 3);
  return Math.min(3, stage);
}

export function isMature(crop, day) {
  return crop.wateredDays >= daysToMature(crop.type, day);
}

function emptyPlot() {
  return { crop: null, moist: false };
}

export function createWorld() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());
  return {
    plots,
    gardener: { plot: 5, x: 0, y: 0, tx: 0, ty: 0 },
    selectedSeed: 0,
    seeds: [...START.seeds],
    harvest: [0, 0, 0, 0],
    coins: START.coins,
    score: 0,
    day: 1,
    dayLeft: DAY_SECONDS,
    over: false,
    daysWatered: 0,
    harvestedTotal: 0,
    particles: [],
    floaters: [],
  };
}

export function plotCenter(i) {
  const col = i % FIELD.cols;
  const row = Math.floor(i / FIELD.cols);
  return {
    x: FIELD.x + col * (FIELD.plotW + FIELD.gapX) + FIELD.plotW / 2,
    y: FIELD.y + row * (FIELD.plotH + FIELD.gapY) + FIELD.plotH / 2,
  };
}

// Place the gardener on a plot at once (used at start and by screenshots).
export function placeGardener(world, plot) {
  const c = plotCenter(plot);
  world.gardener.plot = plot;
  world.gardener.x = c.x;
  world.gardener.y = c.y;
  world.gardener.tx = c.x;
  world.gardener.ty = c.y;
}

export function moveGardener(world, plot) {
  if (plot < 0 || plot >= PLOT_COUNT) return false;
  const c = plotCenter(plot);
  world.gardener.plot = plot;
  world.gardener.tx = c.x;
  world.gardener.ty = c.y;
  return true;
}

// Walk the gardener toward the target plot; dt is seconds.
export function updateGardener(world, dt) {
  const g = world.gardener;
  const dx = g.tx - g.x;
  const dy = g.ty - g.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) {
    g.x = g.tx;
    g.y = g.ty;
    return;
  }
  const step = Math.min(dist, WALK_SPEED * dt);
  g.x += (dx / dist) * step;
  g.y += (dy / dist) * step;
}

export function plantSeed(world, plot) {
  const p = world.plots[plot];
  if (!p || p.crop) return "occupied";
  const type = world.selectedSeed;
  if (world.seeds[type] <= 0) return "no-seed";
  world.seeds[type] -= 1;
  p.crop = { type, wateredDays: 0, dryDays: 0, wilted: false };
  return "planted";
}

export function waterPlot(world, plot) {
  const p = world.plots[plot];
  if (!p) return "bad-plot";
  if (p.moist) return "already-moist";
  p.moist = true;
  world.daysWatered += 1;
  if (p.crop && p.crop.wilted) {
    p.crop.wilted = false;
    p.crop.dryDays = 0;
  }
  return "watered";
}

export function harvestPlot(world, plot) {
  const p = world.plots[plot];
  if (!p || !p.crop) return "empty";
  if (!isMature(p.crop, world.day)) return "not-ready";
  const type = p.crop.type;
  const pay = sellPrice(type, world.day);
  world.harvest[type] += 1;
  world.harvestedTotal += 1;
  world.coins += pay;
  world.score += pay;
  p.crop = null;
  return "harvested";
}

export function buySeed(world) {
  const type = world.selectedSeed;
  const cost = CROPS[type].seedCost;
  if (world.coins < cost) return "no-coins";
  world.coins -= cost;
  world.seeds[type] += 1;
  return "bought";
}

// End the day: watered crops grow, dry crops edge toward wilting,
// all soil dries out. Returns "next-day" or "season-over".
export function endDay(world) {
  for (const p of world.plots) {
    if (p.crop) {
      if (p.moist) {
        p.crop.wateredDays += 1;
        p.crop.dryDays = 0;
        if (p.crop.wilted) p.crop.wilted = false;
      } else {
        p.crop.dryDays += 1;
        if (p.crop.dryDays >= WILT_DRY_DAYS) p.crop.wilted = true;
      }
    }
    p.moist = false;
  }
  if (world.day >= TOTAL_DAYS) {
    world.over = true;
    return "season-over";
  }
  world.day += 1;
  world.dayLeft = DAY_SECONDS;
  return "next-day";
}

// Tick the day clock; dt is seconds. Returns true when the day ended.
export function tick(world, dt) {
  if (world.over) return false;
  world.dayLeft -= dt;
  if (world.dayLeft <= 0) {
    world.dayLeft = DAY_SECONDS;
    endDay(world);
    return true;
  }
  return false;
}

// A small snapshot for tests and the play-test hook.
export function readState(world) {
  return {
    day: world.day,
    season: seasonName(world.day),
    coins: world.coins,
    score: world.score,
    seeds: [...world.seeds],
    harvest: [...world.harvest],
    over: world.over,
    gardenerPlot: world.gardener.plot,
    selectedSeed: world.selectedSeed,
    plots: world.plots.map((p) => ({
      moist: p.moist,
      crop: p.crop
        ? {
            type: p.crop.type,
            stage: growthStage(p.crop, world.day),
            mature: isMature(p.crop, world.day),
            wilted: p.crop.wilted,
            wateredDays: p.crop.wateredDays,
          }
        : null,
    })),
  };
}
