// Verdant Acres — the frame loop and the four screens (title, play,
// pause, season over). Keyboard and mouse feed the world; the world
// ticks the day clock; the renderer draws it all. ?shot= stages a
// fixed scene for screenshots, seeded for determinism.

import { CANVAS } from "./config.js";
import { createAudio } from "./audio.js";
import { createInput } from "./input.js";
import { render } from "./render.js";
import { stageShot } from "./shots.js";
import {
  buySeed,
  createWorld,
  endDay,
  harvestPlot,
  moveGardener,
  placeGardener,
  plantSeed,
  plotCenter,
  readState,
  tick,
  updateGardener,
  waterPlot,
} from "./world.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;

const audio = createAudio();
let world = createWorld();
placeGardener(world, 5);
let screen = "title";
let wateringFlash = 0;
let lastTime = performance.now();
let elapsed = 0;

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) {
  screen = stageShot(world, shot);
  if (screen === "title") {
    // The title scene shows the garden behind the title card.
  }
}

function addFloater(x, y, text, color) {
  world.floaters.push({ x, y, text, color, life: 1.2, maxLife: 1.2 });
}

function addDrops(x, y) {
  for (let i = 0; i < 10; i++) {
    world.particles.push({
      x: x - 20 + Math.random() * 40,
      y: y - 30 + Math.random() * 10,
      vx: (Math.random() - 0.5) * 30,
      vy: 60 + Math.random() * 60,
      r: 2 + Math.random() * 2,
      color: "#7fb3d5",
      life: 0.5,
      maxLife: 0.5,
    });
  }
}

function updateParticles(dt) {
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const f of world.floaters) {
    f.y -= 30 * dt;
    f.life -= dt;
  }
  world.floaters = world.floaters.filter((f) => f.life > 0);
}

function plotXY(plot) {
  // The centre of a plot, for floaters and droplets.
  return plotCenter(plot);
}

function doWater() {
  const plot = world.gardener.plot;
  const result = waterPlot(world, plot);
  if (result === "watered") {
    audio.water();
    wateringFlash = 0.4;
    const c = plotXY(plot);
    addDrops(c.x, c.y);
  } else {
    audio.error();
  }
}

function doHarvest() {
  const plot = world.gardener.plot;
  const before = world.coins;
  const result = harvestPlot(world, plot);
  if (result === "harvested") {
    audio.harvest();
    const c = plotXY(plot);
    addFloater(c.x, c.y - 60, `+${world.coins - before}`, "#ffd94d");
  } else {
    audio.error();
  }
}

function doPlant() {
  const plot = world.gardener.plot;
  const result = plantSeed(world, plot);
  if (result === "planted") {
    audio.plant();
    const c = plotXY(plot);
    addFloater(c.x, c.y - 60, "Planted!", "#3fae5a");
  } else {
    audio.error();
  }
}

function doBuy() {
  const result = buySeed(world);
  if (result === "bought") {
    audio.coin();
  } else {
    audio.error();
  }
}

function stepPlot(dCol, dRow) {
  const col = world.gardener.plot % 4;
  const row = Math.floor(world.gardener.plot / 4);
  const nc = Math.max(0, Math.min(3, col + dCol));
  const nr = Math.max(0, Math.min(2, row + dRow));
  moveGardener(world, nr * 4 + nc);
}

function onKey(key) {
  if (screen === "title") {
    if (key === "Enter") {
      screen = "play";
      audio.plant();
    }
    return;
  }
  if (screen === "over") {
    if (key === "r" || key === "R") {
      world = createWorld();
      placeGardener(world, 5);
      screen = "play";
    }
    return;
  }
  if (key === "p" || key === "P") {
    screen = screen === "pause" ? "play" : "pause";
    return;
  }
  if (key === "m" || key === "M") {
    audio.toggleMute();
    return;
  }
  if (screen !== "play") return;
  if (key === "ArrowLeft" || key === "a" || key === "A") stepPlot(-1, 0);
  else if (key === "ArrowRight" || key === "d" || key === "D") stepPlot(1, 0);
  else if (key === "ArrowUp" || key === "w" || key === "W") stepPlot(0, -1);
  else if (key === "ArrowDown" || key === "s" || key === "S") stepPlot(0, 1);
  else if (key === " ") doWater();
  else if (key === "e" || key === "E") doHarvest();
  else if (key === "b" || key === "B") doBuy();
  else if (key >= "1" && key <= "4") {
    world.selectedSeed = Number(key) - 1;
    doPlant();
  } else if (key === "Enter") {
    doPlant();
  }
}

function onPlotClick(plot) {
  if (screen !== "play") return;
  moveGardener(world, plot);
}

createInput(canvas, { onKey, onPlotClick });

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  elapsed += dt;
  if (wateringFlash > 0) wateringFlash -= dt;
  if (screen === "play") {
    updateGardener(world, dt);
    const ended = tick(world, dt);
    if (ended) {
      audio.dayEnd();
      if (world.over) screen = "over";
    }
  }
  updateParticles(dt);
  render(ctx, world, screen, elapsed, wateringFlash > 0);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: the play-test reads the world and the screen through this.
window.__verdantAcres = {
  get world() {
    return world;
  },
  get screen() {
    return screen;
  },
  state: () => readState(world),
  newGame() {
    world = createWorld();
    placeGardener(world, 5);
    screen = "play";
  },
  endDayNow() {
    return endDay(world);
  },
  setDayLeft(s) {
    world.dayLeft = s;
  },
};
