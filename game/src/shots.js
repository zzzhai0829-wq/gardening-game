// Verdant Acres — deterministic screenshot scenes, staged from the same
// world the player plays in. ?shot=start|play|harvest|end&seed=1.
// Each scene sets the garden up by hand so the picture is the same on
// every run: the title screen, a mid-game garden with crops at several
// stages, a harvest moment, and the season-complete summary.

import { createWorld, harvestPlot, placeGardener, plantSeed, waterPlot } from "./world.js";

function sow(world, plot, type, wateredDays) {
  world.selectedSeed = type;
  plantSeed(world, plot);
  const crop = world.plots[plot].crop;
  if (crop) crop.wateredDays = wateredDays;
}

export function stageShot(world, shot) {
  // Start from a fresh garden every time.
  const fresh = createWorld();
  Object.assign(world, fresh);
  world.plots = fresh.plots;

  if (shot === "start") {
    // Title screen over a garden already growing: beds at every stage,
    // one bed wet from the can, so the cover shows the whole game.
    // Seeds are topped up so every planned sowing succeeds.
    world.seeds = [4, 3, 2, 2];
    sow(world, 0, 0, 1); // radish, mature
    sow(world, 1, 1, 1); // carrot, growing
    sow(world, 2, 2, 2); // tomato, growing
    sow(world, 3, 3, 3); // pumpkin, growing
    sow(world, 4, 1, 2); // carrot, mature
    sow(world, 5, 0, 0); // radish, seed
    sow(world, 6, 2, 1); // tomato, sprout
    sow(world, 8, 3, 4); // pumpkin, mature
    sow(world, 9, 0, 1); // radish, mature
    waterPlot(world, 6);
    placeGardener(world, 6);
    return "title";
  }

  if (shot === "play") {
    // Mid-game, day 4 of Summer: the gardener waters a tomato bed while
    // crops at several stages fill the garden, coins and harvest in hand.
    world.day = 4;
    world.dayLeft = 38;
    world.coins = 64;
    world.score = 128;
    world.seeds = [4, 4, 3, 2];
    world.harvest = [3, 2, 0, 0];
    world.harvestedTotal = 5;
    sow(world, 0, 0, 1); // radish mature
    sow(world, 1, 1, 2); // carrot mature
    sow(world, 2, 2, 2); // tomato growing (Summer favourite)
    sow(world, 3, 3, 2); // pumpkin growing
    sow(world, 4, 1, 1); // carrot sprout
    sow(world, 5, 0, 0); // radish seed
    sow(world, 6, 2, 3); // tomato mature
    sow(world, 7, 3, 1); // pumpkin sprout
    sow(world, 8, 0, 1); // radish mature
    sow(world, 9, 1, 2); // carrot mature
    sow(world, 10, 2, 0); // tomato seed
    waterPlot(world, 2);
    waterPlot(world, 6);
    placeGardener(world, 2);
    return "play";
  }

  if (shot === "harvest") {
    // The harvest moment, day 6 of Summer: three mature beds just picked
    // is too late — so instead the gardener stands on a mature tomato
    // bed, coins popping, basket full, two more beds ready behind it.
    world.day = 6;
    world.dayLeft = 21;
    world.coins = 142;
    world.score = 231;
    world.seeds = [3, 2, 3, 2];
    world.harvest = [5, 4, 2, 1];
    world.harvestedTotal = 12;
    sow(world, 0, 2, 2); // tomato mature (Summer favourite)
    sow(world, 1, 0, 1); // radish mature
    sow(world, 2, 3, 3); // pumpkin growing
    sow(world, 3, 1, 2); // carrot mature
    sow(world, 4, 2, 1); // tomato sprout
    sow(world, 5, 2, 2); // tomato mature
    sow(world, 6, 0, 0); // radish seed
    sow(world, 8, 1, 1); // carrot growing
    sow(world, 9, 3, 4); // pumpkin mature
    sow(world, 10, 0, 1); // radish mature
    waterPlot(world, 2);
    placeGardener(world, 0);
    // Pick the tomato in front of the gardener, so the coins fly now.
    const before = world.coins;
    harvestPlot(world, 0);
    world.floaters.push({
      x: 220,
      y: 195,
      text: `+${world.coins - before}`,
      color: "#ffd94d",
      life: 1.2,
      maxLife: 1.2,
    });
    return "play";
  }

  // "end": the season is over — day 9 done, summary on screen.
  world.day = 9;
  world.dayLeft = 0;
  world.coins = 210;
  world.score = 486;
  world.seeds = [2, 2, 2, 2];
  world.harvest = [8, 6, 5, 2];
  world.harvestedTotal = 21;
  sow(world, 0, 0, 1);
  sow(world, 1, 1, 2);
  sow(world, 2, 2, 3);
  sow(world, 3, 3, 4);
  sow(world, 4, 1, 1);
  sow(world, 5, 0, 0);
  sow(world, 8, 3, 2);
  sow(world, 9, 2, 2);
  placeGardener(world, 5);
  world.over = true;
  return "over";
}
