// layout.js — every on-screen rectangle of Sunnypatch Garden, in one place.
// render.js draws these regions; input.js hit-tests them. Canvas is 1280x720.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Garden beds: 4 rows x 6 columns of plots, centred between the side panels.
export const PLOT_W = 96;
export const PLOT_H = 74;
export const PLOT_GAP_X = 14;
export const PLOT_GAP_Y = 16;
export const GARDEN_X = 300;
export const GARDEN_Y = 128;
export const BED_ROWS = 4;
export const BED_COLS = 6;

export function plotRect(row, col) {
  return {
    x: GARDEN_X + col * (PLOT_W + PLOT_GAP_X),
    y: GARDEN_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAt(px, py) {
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) {
      const rect = plotRect(r, c);
      if (px >= rect.x && px < rect.x + rect.w && py >= rect.y && py < rect.y + rect.h) {
        return { row: r, col: c, index: r * BED_COLS + c };
      }
    }
  }
  return null;
}

// Side panels.
export const SEED_PANEL = { x: 16, y: 108, w: 264, h: 470 };
export const HARVEST_PANEL = { x: 1000, y: 108, w: 264, h: 258 };
export const CALENDAR_PANEL = { x: 1000, y: 372, w: 264, h: 206 };
export const TOOLBAR = { x: 300, y: 648, w: 680, h: 56 };
export const TOPBAR = { x: 0, y: 0, w: 1280, h: 96 };

// Seed shop rows inside SEED_PANEL (one per crop, in CROPS order).
export const SEED_ROW_H = 62;
export const SEED_ROW_GAP = 6;
export function seedRowRect(i) {
  return {
    x: SEED_PANEL.x + 10,
    y: SEED_PANEL.y + 46 + i * (SEED_ROW_H + SEED_ROW_GAP),
    w: SEED_PANEL.w - 20,
    h: SEED_ROW_H,
  };
}
export function seedBuyButtonRect(i) {
  const row = seedRowRect(i);
  return { x: row.x + row.w - 62, y: row.y + 14, w: 54, h: 34 };
}

// Toolbar buttons.
export function toolButtonRect(i) {
  return { x: TOOLBAR.x + 12 + i * 118, y: TOOLBAR.y + 8, w: 108, h: 40 };
}
export const END_DAY_BUTTON = { x: TOOLBAR.x + 12 + 3 * 118 + 8, y: TOOLBAR.y + 8, w: 150, h: 40 };
export const MUSIC_BUTTON = { x: 1212, y: 14, w: 52, h: 34 };

// Calendar cells: 14 day cells in two rows of seven.
export function calendarCellRect(dayIndex) {
  const col = dayIndex % 7;
  const row = Math.floor(dayIndex / 7);
  return {
    x: CALENDAR_PANEL.x + 12 + col * 35,
    y: CALENDAR_PANEL.y + 96 + row * 44,
    w: 31,
    h: 40,
  };
}

// Season-over overlay buttons.
export const PLAY_AGAIN_BUTTON = { x: 540, y: 470, w: 200, h: 52 };

export function inside(rect, px, py) {
  return px >= rect.x && px < rect.x + rect.w && py >= rect.y && py < rect.y + rect.h;
}
