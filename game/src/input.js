// input.js — mouse and keyboard for Sunnypatch Garden.
// Clicks hit-test the layout: seed rows, buy buttons, garden plots, toolbar,
// calendar is display-only. Keys: 1-6 seeds, W water, S shovel, N end day, R replay, M music.

import {
  plotAt, seedRowRect, seedBuyButtonRect, toolButtonRect, END_DAY_BUTTON,
  MUSIC_BUTTON, PLAY_AGAIN_BUTTON, inside,
} from './layout.js';
import { CROPS } from './crops.js';
import { plantSeed, waterPlot, clearPlot, harvestPlot, buySeed } from './soil.js';
import { SEASON_STAR_ID } from './calendar.js';

export function canvasPos(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height),
  };
}

function setMessage(state, msg) {
  state.message = msg;
}

function useToolOnPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return;
  if (state.tool === 'seed') {
    if (plot.crop) {
      const crop = plot.crop;
      const res = harvestPlot(state, index, SEASON_STAR_ID);
      if (res.ok) {
        state.sound.play('harvest');
        state.sound.play('coin');
        addFloater(state, index, `+${res.value} coins`);
      } else {
        state.sound.play('error');
      }
      setMessage(state, res.msg);
      return;
    }
    const res = plantSeed(state, index);
    state.sound.play(res.ok ? 'plant' : 'error');
    setMessage(state, res.msg);
  } else if (state.tool === 'water') {
    const res = waterPlot(state, index);
    state.sound.play(res.ok ? 'water' : 'error');
    if (res.ok) addDroplets(state, index);
    setMessage(state, res.msg);
  } else if (state.tool === 'shovel') {
    const res = clearPlot(state, index);
    state.sound.play(res.ok ? 'dig' : 'error');
    setMessage(state, res.msg);
  }
}

function addFloater(state, index, text) {
  const col = index % 6;
  const row = Math.floor(index / 6);
  state.floaters.push({
    x: 300 + col * 110 + 48,
    y: 128 + row * 90 + 20,
    text,
    life: 60,
  });
}

function addDroplets(state, index) {
  const col = index % 6;
  const row = Math.floor(index / 6);
  for (let i = 0; i < 6; i++) {
    state.splashes.push({
      x: 300 + col * 110 + 16 + i * 13,
      y: 128 + row * 90 + 24,
      life: 30,
    });
  }
}

export function handleClick(state, x, y) {
  state.sound.ensure();
  state.sound.startMusic();
  if (state.seasonOver) {
    if (inside(PLAY_AGAIN_BUTTON, x, y)) state.restart();
    return;
  }
  if (inside(MUSIC_BUTTON, x, y)) {
    const on = state.sound.toggleMusic();
    setMessage(state, on ? 'Music on.' : 'Music off.');
    return;
  }
  // Seed shop rows and buy buttons.
  for (let i = 0; i < CROPS.length; i++) {
    if (inside(seedBuyButtonRect(i), x, y)) {
      const res = buySeed(state, CROPS[i].id);
      state.sound.play(res.ok ? 'coin' : 'error');
      setMessage(state, res.msg);
      return;
    }
    if (inside(seedRowRect(i), x, y)) {
      state.selectedSeed = CROPS[i].id;
      state.tool = 'seed';
      setMessage(state, `Selected ${CROPS[i].name} seeds — click an empty bed to plant.`);
      return;
    }
  }
  // Toolbar.
  const tools = ['seed', 'water', 'shovel'];
  for (let i = 0; i < tools.length; i++) {
    if (inside(toolButtonRect(i), x, y)) {
      state.tool = tools[i];
      setMessage(state, toolHint(state));
      return;
    }
  }
  if (inside(END_DAY_BUTTON, x, y)) {
    state.endDay();
    return;
  }
  // Garden plots.
  const hit = plotAt(x, y);
  if (hit) {
    state.hoverPlot = hit.index;
    useToolOnPlot(state, hit.index);
  }
}

export function toolHint(state) {
  if (state.tool === 'water') return 'Watering can in hand — click a bed to water it.';
  if (state.tool === 'shovel') return 'Shovel ready — click a planted bed to dig it up.';
  return 'Seed tool — click an empty bed to plant, a ripe crop to harvest.';
}

export function handleMove(state, x, y) {
  state.mouse.x = x;
  state.mouse.y = y;
  state.mouse.inside = true;
  const hit = plotAt(x, y);
  state.hoverPlot = hit ? hit.index : -1;
}

export function handleKey(state, key) {
  state.sound.ensure();
  if (key >= '1' && key <= '6') {
    const crop = CROPS[Number(key) - 1];
    if (crop) {
      state.selectedSeed = crop.id;
      state.tool = 'seed';
      setMessage(state, `Selected ${crop.name} seeds.`);
    }
    return;
  }
  const k = key.toLowerCase();
  if (k === 'w') {
    state.tool = 'water';
    setMessage(state, toolHint(state));
  } else if (k === 's') {
    state.tool = 'shovel';
    setMessage(state, toolHint(state));
  } else if (k === 'n' || k === ' ') {
    if (!state.seasonOver) state.endDay();
  } else if (k === 'r') {
    if (state.seasonOver) state.restart();
  } else if (k === 'm') {
    const on = state.sound.toggleMusic();
    setMessage(state, on ? 'Music on.' : 'Music off.');
  }
}
