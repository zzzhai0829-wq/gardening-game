// Verdant Acres — everything the player sees, drawn on one canvas.
// The beds are the hero: soil darkens when watered, crops grow through
// four visible stages, mature crops sparkle. The gardener carries a
// watering can in hand. The top of the screen holds coins, the season
// calendar, the seed shelf and the harvest basket.

import { CANVAS, CROPS, DAY_SECONDS, FIELD, SEASONS, TOTAL_DAYS } from "./config.js";
import { growthStage, isMature, plotCenter, seasonOf } from "./world.js";

const SEASON_COLORS = ["#7ec850", "#f2b705", "#e07840"];
const SEASON_PALE = ["#e7f6df", "#fdf3d0", "#fbe7d9"];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len / 4, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop, drawn at (x, y) — the soil line — at a given stage (0..3).
function drawCrop(ctx, crop, day, x, y, t) {
  const def = CROPS[crop.type];
  const stage = growthStage(crop, day);
  const wilted = crop.wilted;
  const leaf = wilted ? "#8a7f63" : def.leaf;
  const fruit = wilted ? "#9c8a7a" : def.fruit;
  const sway = wilted ? 0 : Math.sin(t * 1.6 + x * 0.05) * 0.08;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  if (stage === 0) {
    // Seeds: three dots in a row on the soil.
    ctx.fillStyle = wilted ? "#7a6a55" : "#5b4632";
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(dx, -4, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two small leaves.
    drawLeaf(ctx, -5, -6, 18, -0.5, leaf);
    drawLeaf(ctx, 5, -6, 18, 0.5, leaf);
  } else if (stage === 2) {
    // Growing: a tuft of leaves, a hint of the fruit below.
    drawLeaf(ctx, -10, -8, 26, -0.6, leaf);
    drawLeaf(ctx, 0, -12, 30, 0, leaf);
    drawLeaf(ctx, 10, -8, 26, 0.6, leaf);
    ctx.fillStyle = fruit;
    ctx.beginPath();
    ctx.arc(0, -2, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Mature: the full plant, fruit showing, ready to pick.
    if (def.shape === "radish") {
      drawLeaf(ctx, -12, -22, 30, -0.5, leaf);
      drawLeaf(ctx, 0, -28, 34, 0, leaf);
      drawLeaf(ctx, 12, -22, 30, 0.5, leaf);
      ctx.fillStyle = fruit;
      ctx.beginPath();
      ctx.arc(0, -8, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.arc(-4, -12, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (def.shape === "carrot") {
      drawLeaf(ctx, -10, -26, 30, -0.5, leaf);
      drawLeaf(ctx, 0, -32, 34, 0, leaf);
      drawLeaf(ctx, 10, -26, 30, 0.5, leaf);
      ctx.fillStyle = fruit;
      ctx.beginPath();
      ctx.moveTo(-9, -10);
      ctx.lineTo(9, -10);
      ctx.lineTo(0, 16);
      ctx.closePath();
      ctx.fill();
    } else if (def.shape === "tomato") {
      ctx.strokeStyle = leaf;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-8, -22, 0, -40);
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(14, -22, 18, -34);
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(-14, -24, -18, -36);
      ctx.stroke();
      drawLeaf(ctx, -8, -18, 18, -0.8, leaf);
      drawLeaf(ctx, 8, -24, 18, 0.8, leaf);
      ctx.fillStyle = fruit;
      for (const [fx, fy, r] of [[-12, -34, 9], [10, -38, 10], [0, -24, 8]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Pumpkin: wide leaves and one big ribbed fruit.
      drawLeaf(ctx, -22, -12, 26, -0.9, leaf);
      drawLeaf(ctx, 0, -18, 30, 0, leaf);
      drawLeaf(ctx, 22, -12, 26, 0.9, leaf);
      ctx.fillStyle = fruit;
      ctx.beginPath();
      ctx.ellipse(0, -4, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#c96a00";
      ctx.lineWidth = 2;
      for (const dx of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.ellipse(dx, -4, 5, 17, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 200);
  g.addColorStop(0, "#aee2ff");
  g.addColorStop(1, "#e8f7d9");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS.width, 200);
  // Sun.
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath();
  ctx.arc(1180, 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,217,77,0.25)";
  ctx.beginPath();
  ctx.arc(1180, 62, 52, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 6 + i * 430) % 1400) - 60;
    const cy = 40 + i * 38;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The gardener, Pip, with a watering can in hand. `watering` tilts the can.
function drawGardener(ctx, gx, gy, watering, t) {
  const bob = Math.sin(t * 6) * 1.5;
  ctx.save();
  ctx.translate(gx, gy + bob);
  // Body: green apron over a shirt.
  ctx.fillStyle = "#4c9a4c";
  roundRect(ctx, -13, -34, 26, 30, 8);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = "#f2c89b";
  ctx.beginPath();
  ctx.arc(0, -44, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8b64c";
  ctx.beginPath();
  ctx.ellipse(0, -52, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c98f2e";
  ctx.beginPath();
  ctx.arc(0, -52, 10, Math.PI, 0);
  ctx.fill();
  // Watering can in the right hand, tilted while watering.
  ctx.save();
  ctx.translate(16, -22);
  ctx.rotate(watering ? -0.7 : -0.15);
  ctx.fillStyle = "#7fb3d5";
  roundRect(ctx, -8, -8, 18, 14, 4);
  ctx.fill();
  ctx.strokeStyle = "#5b8fb0";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -4);
  ctx.lineTo(22, -12);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawHud(ctx, world, t) {
  // Top bar.
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  roundRect(ctx, 16, 10, CANVAS.width - 32, 168, 16);
  ctx.fill();
  ctx.fillStyle = "#2e5d23";
  ctx.font = "bold 30px sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Verdant Acres", 36, 48);
  ctx.font = "16px sans-serif";
  ctx.fillStyle = "#5b7a4a";
  ctx.fillText("a little garden game", 36, 72);

  // Coins and score.
  ctx.fillStyle = "#7a5a17";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(`Coins  ${world.coins}`, 300, 48);
  ctx.fillStyle = "#2e5d23";
  ctx.fillText(`Score  ${world.score}`, 300, 76);

  // Day, season and the day clock.
  const season = seasonOf(world.day);
  ctx.fillStyle = SEASON_COLORS[season];
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`Day ${world.day} of ${TOTAL_DAYS}  ·  ${SEASONS[season]}`, 640, 48);
  ctx.textAlign = "left";
  const barX = 470;
  const barW = 340;
  ctx.fillStyle = "#d8e8c8";
  roundRect(ctx, barX, 58, barW, 12, 6);
  ctx.fill();
  ctx.fillStyle = "#7ec850";
  const frac = Math.max(0, Math.min(1, world.dayLeft / DAY_SECONDS));
  roundRect(ctx, barX, 58, barW * frac, 12, 6);
  ctx.fill();
  ctx.fillStyle = "#5b7a4a";
  ctx.font = "14px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${Math.ceil(world.dayLeft)}s left today`, 640, 92);

  // Season calendar: nine day cells, the current one lit.
  const calX = 880;
  const cell = 34;
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const s = seasonOf(d);
    const x = calX + (d - 1) * (cell + 4);
    ctx.fillStyle = d === world.day ? SEASON_COLORS[s] : SEASON_PALE[s];
    roundRect(ctx, x, 22, cell, cell, 7);
    ctx.fill();
    ctx.strokeStyle = SEASON_COLORS[s];
    ctx.lineWidth = d === world.day ? 3 : 1;
    ctx.stroke();
    ctx.fillStyle = d === world.day ? "#ffffff" : "#4a6b35";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(d), x + cell / 2, 45);
  }
  ctx.fillStyle = "#5b7a4a";
  ctx.font = "13px sans-serif";
  ctx.fillText("Season calendar", calX + (TOTAL_DAYS * (cell + 4)) / 2 - 4, 72);

  // Seed shelf: four seed types with price, count and the selected one lit.
  const shelfY = 108;
  ctx.fillStyle = "#2e5d23";
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Seeds — press 1-4 to pick, B to buy", 36, shelfY + 4);
  for (let i = 0; i < CROPS.length; i++) {
    const x = 36 + i * 168;
    const y = shelfY + 14;
    const sel = world.selectedSeed === i;
    ctx.fillStyle = sel ? "#fff3bf" : "#f4f9ec";
    roundRect(ctx, x, y, 156, 44, 10);
    ctx.fill();
    ctx.strokeStyle = sel ? "#f2b705" : "#bcd6a8";
    ctx.lineWidth = sel ? 3 : 1;
    ctx.stroke();
    ctx.fillStyle = CROPS[i].fruit;
    ctx.beginPath();
    ctx.arc(x + 20, y + 22, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2e5d23";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(`${i + 1} ${CROPS[i].name}`, x + 36, y + 18);
    ctx.fillStyle = "#5b7a4a";
    ctx.font = "13px sans-serif";
    ctx.fillText(`x${world.seeds[i]}  ·  ${CROPS[i].seedCost} coins`, x + 36, y + 36);
  }

  // Harvest basket.
  const bx = 880;
  ctx.fillStyle = "#2e5d23";
  ctx.font = "bold 16px sans-serif";
  ctx.fillText("Harvest basket", bx, shelfY + 4);
  ctx.fillStyle = "#5b7a4a";
  ctx.font = "15px sans-serif";
  const parts = CROPS.map((c, i) => `${c.name} x${world.harvest[i]}`);
  ctx.fillText(parts.join("   "), bx, shelfY + 36);
  ctx.fillText(`Total harvested: ${world.harvestedTotal}`, bx, shelfY + 58);
}

function drawHints(ctx) {
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  roundRect(ctx, 16, CANVAS.height - 52, CANVAS.width - 32, 38, 12);
  ctx.fill();
  ctx.fillStyle = "#4a6b35";
  ctx.font = "15px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "Move: arrows / WASD / click a bed   ·   Plant: 1-4   ·   Water: Space   ·   Harvest: E   ·   Buy seed: B   ·   Pause: P   ·   Mute: M",
    CANVAS.width / 2,
    CANVAS.height - 27,
  );
  ctx.textAlign = "left";
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  for (const f of world.floaters) {
    ctx.fillStyle = f.color;
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
}

export function render(ctx, world, screen, t, watering) {
  ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
  drawSky(ctx, t);
  // Wooden fence along the back of the field.
  ctx.fillStyle = "#a9805a";
  ctx.fillRect(60, FIELD.y - 34, CANVAS.width - 120, 10);
  for (let i = 0; i < 9; i++) {
    const fx = 70 + i * 140;
    ctx.fillRect(fx, FIELD.y - 44, 12, 26);
  }
  // Grass.
  ctx.fillStyle = "#8fce62";
  ctx.fillRect(0, FIELD.y - 24, CANVAS.width, CANVAS.height - FIELD.y + 24);
  ctx.fillStyle = "#7cc24f";
  for (let i = 0; i < 24; i++) {
    const gx = (i * 137) % CANVAS.width;
    const gy = FIELD.y - 18 + ((i * 53) % 12);
    ctx.beginPath();
    ctx.ellipse(gx, gy, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const day = world.day;
  for (let i = 0; i < world.plots.length; i++) {
    const plot = world.plots[i];
    // Draw the bed and its crop with the real day, so maturity shows.
    const col = i % FIELD.cols;
    const row = Math.floor(i / FIELD.cols);
    const x = FIELD.x + col * (FIELD.plotW + FIELD.gapX);
    const y = FIELD.y + row * (FIELD.plotH + FIELD.gapY);
    ctx.fillStyle = plot.moist ? "#6f4a26" : "#b08954";
    roundRect(ctx, x, y, FIELD.plotW, FIELD.plotH, 14);
    ctx.fill();
    ctx.strokeStyle = plot.moist ? "#54371c" : "#8a6a3e";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = plot.moist ? "rgba(0,0,0,0.18)" : "rgba(0,0,0,0.10)";
    ctx.lineWidth = 2;
    for (let k = 1; k <= 3; k++) {
      const fy = y + (FIELD.plotH / 4) * k;
      ctx.beginPath();
      ctx.moveTo(x + 14, fy);
      ctx.lineTo(x + FIELD.plotW - 14, fy);
      ctx.stroke();
    }
    if (plot.crop) {
      const c = plotCenter(i);
      drawCrop(ctx, plot.crop, day, c.x, c.y + 42, t);
      if (isMature(plot.crop, day) && !plot.crop.wilted) {
        // Sparkle ring on a crop ready to pick.
        ctx.strokeStyle = "rgba(255,217,77,0.9)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 10, 52, 26, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (i === world.gardener.plot && screen === "play") {
      ctx.strokeStyle = "#ffd94d";
      ctx.lineWidth = 4;
      roundRect(ctx, x - 4, y - 4, FIELD.plotW + 8, FIELD.plotH + 8, 18);
      ctx.stroke();
    }
  }

  drawGardener(ctx, world.gardener.x, world.gardener.y - 40, watering, t);
  drawParticles(ctx, world);
  drawHud(ctx, world, t);
  drawHints(ctx);

  if (screen === "title") {
    ctx.fillStyle = "rgba(30,60,25,0.55)";
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "bold 72px sans-serif";
    ctx.fillText("Verdant Acres", CANVAS.width / 2, 300);
    ctx.font = "26px sans-serif";
    ctx.fillText("Plant, water, harvest — grow a garden through three seasons.", CANVAS.width / 2, 350);
    ctx.font = "20px sans-serif";
    ctx.fillText("Radishes are quick, pumpkins pay big — plant what the season loves.", CANVAS.width / 2, 388);
    ctx.font = "bold 24px sans-serif";
    ctx.fillStyle = "#ffd94d";
    ctx.fillText("Press Enter to start", CANVAS.width / 2, 460);
    ctx.fillStyle = "#ffffff";
    ctx.font = "17px sans-serif";
    ctx.fillText("Arrows / WASD to walk  ·  1-4 plant  ·  Space water  ·  E harvest  ·  B buy seed", CANVAS.width / 2, 505);
    ctx.textAlign = "left";
  } else if (screen === "pause") {
    ctx.fillStyle = "rgba(30,60,25,0.55)";
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "bold 56px sans-serif";
    ctx.fillText("Paused", CANVAS.width / 2, 360);
    ctx.font = "22px sans-serif";
    ctx.fillText("Press P to keep gardening", CANVAS.width / 2, 410);
    ctx.textAlign = "left";
  } else if (screen === "over") {
    ctx.fillStyle = "rgba(30,60,25,0.6)";
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "bold 60px sans-serif";
    ctx.fillText("Season Complete!", CANVAS.width / 2, 280);
    ctx.font = "bold 34px sans-serif";
    ctx.fillStyle = "#ffd94d";
    ctx.fillText(`Final score  ${world.score}`, CANVAS.width / 2, 350);
    ctx.fillStyle = "#ffffff";
    ctx.font = "22px sans-serif";
    ctx.fillText(`Coins earned: ${world.score}   ·   Harvested: ${world.harvestedTotal} crops`, CANVAS.width / 2, 400);
    const parts = CROPS.map((c, i) => `${c.name} x${world.harvest[i]}`);
    ctx.fillText(parts.join("    "), CANVAS.width / 2, 440);
    ctx.font = "20px sans-serif";
    ctx.fillText("Press R to plant a new season", CANVAS.width / 2, 500);
    ctx.textAlign = "left";
  }
}
