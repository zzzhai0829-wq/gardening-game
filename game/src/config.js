// Verdant Acres — every tuning number lives here, so the rules can be
// read at a glance. The garden is 4 columns by 3 rows of beds.

export const CANVAS = { width: 1280, height: 800 };

// The garden beds, in pixels. Plots are 4 across, 3 down.
export const FIELD = {
  x: 90,
  y: 190,
  cols: 4,
  rows: 3,
  plotW: 260,
  plotH: 150,
  gapX: 18,
  gapY: 16,
};

// A day lasts this long in real seconds. Nine days make one season cycle.
export const DAY_SECONDS = 60;
export const DAYS_PER_SEASON = 3;
export const SEASONS = ["Spring", "Summer", "Autumn"];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length;

// Crops: name, days of watering to mature, seed price, sell price,
// and the colour the plant is drawn in at each stage.
export const CROPS = [
  {
    name: "Radish",
    days: 1,
    seedCost: 3,
    sell: 12,
    leaf: "#3fae5a",
    fruit: "#e5484d",
    shape: "radish",
  },
  {
    name: "Carrot",
    days: 2,
    seedCost: 6,
    sell: 25,
    leaf: "#43b581",
    fruit: "#f5820b",
    shape: "carrot",
  },
  {
    name: "Tomato",
    days: 3,
    seedCost: 10,
    sell: 45,
    leaf: "#2f9e44",
    fruit: "#d7263d",
    shape: "tomato",
  },
  {
    name: "Pumpkin",
    days: 4,
    seedCost: 18,
    sell: 80,
    leaf: "#2b8a3e",
    fruit: "#f08c00",
    shape: "pumpkin",
  },
];

// Which crop each season favours: it matures one watered day sooner
// (never below one) and sells for half again as much.
export const SEASON_FAVOURITE = [0, 2, 3]; // Spring: Radish, Summer: Tomato, Autumn: Pumpkin
export const SEASON_BONUS_DAYS = 1;
export const SEASON_SELL_MULTIPLIER = 1.5;

// A crop left dry for this many day-ends in a row wilts. Water revives it.
export const WILT_DRY_DAYS = 2;

// What the gardener starts with.
export const START = {
  coins: 20,
  seeds: [4, 3, 2, 1],
};

// The gardener walks this fast between plots, in pixels per second.
export const WALK_SPEED = 420;

// Growth stages, for drawing: 0 seed, 1 sprout, 2 growing, 3 mature.
export const STAGES = 4;
