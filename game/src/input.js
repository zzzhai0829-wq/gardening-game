// Verdant Acres — keyboard and mouse. Arrows or WASD walk the gardener
// between beds, 1-4 pick a seed, Space waters, E harvests, B buys a
// seed, Enter starts, R restarts, P pauses, M mutes. Clicking a bed
// walks the gardener to it.

import { CANVAS, FIELD } from "./config.js";

export function createInput(canvas, handlers) {
  const keys = new Set();

  function plotAt(px, py) {
    const rect = canvas.getBoundingClientRect();
    const x = ((px - rect.left) / rect.width) * CANVAS.width;
    const y = ((py - rect.top) / rect.height) * CANVAS.height;
    for (let row = 0; row < FIELD.rows; row++) {
      for (let col = 0; col < FIELD.cols; col++) {
        const bx = FIELD.x + col * (FIELD.plotW + FIELD.gapX);
        const by = FIELD.y + row * (FIELD.plotH + FIELD.gapY);
        if (x >= bx && x <= bx + FIELD.plotW && y >= by && y <= by + FIELD.plotH) {
          return row * FIELD.cols + col;
        }
      }
    }
    return -1;
  }

  function onKeyDown(e) {
    const k = e.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(k)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    keys.add(k);
    handlers.onKey(k);
  }

  function onKeyUp(e) {
    keys.delete(e.key);
  }

  function onMouse(e) {
    const plot = plotAt(e.clientX, e.clientY);
    if (plot >= 0) handlers.onPlotClick(plot);
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  canvas.addEventListener("mousedown", onMouse);

  return {
    isDown(k) {
      return keys.has(k);
    },
    destroy() {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("mousedown", onMouse);
    },
  };
}
