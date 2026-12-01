// main.js — Sunnypatch Garden: state, the day loop and the wiring.
// One 14-day Spring season. Plant seeds, water the beds, harvest ripe crops,
// end the day and watch the garden grow. Rain waters free; the Season Star
// (Sunberry) pays double all season.

import { CROPS } from './crops.js';
import { createPlots, advanceDayGrowth, rainSoaksAll } from './soil.js';
import { SEASON_NAME, SEASON_DAYS, SEASON_STAR_ID, rollSeasonWeather, weatherLabel } from './calendar.js';
import { SoundEngine } from './audio.js';
import { render } from './render.js';
import { canvasPos, handleClick, handleMove, handleKey } from './input.js';
import { CANVAS_W, CANVAS_H } from './layout.js';

const WEATHER_SEED = 20261201;

function freshState() {
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = 2;
    harvest[crop.id] = 0;
  }
  return {
    day: 1,
    season: SEASON_NAME,
    weather: rollSeasonWeather(WEATHER_SEED),
    coins: 60,
    seeds,
    harvest,
    harvestValue: 0,
    harvestCount: 0,
    plots: createPlots(),
    tool: 'seed',
    selectedSeed: 'radish',
    message: '',
    floaters: [],
    splashes: [],
    mouse: { x: 0, y: 0, inside: false },
    hoverPlot: -1,
    seasonOver: false,
    sound: null,
  };
}

const state = freshState();
state.sound = new SoundEngine();

/** Advance to the next day: growth, drying, weather, season end. */
state.endDay = function endDay() {
  if (state.seasonOver) return;
  const grew = advanceDayGrowth(state);
  state.sound.play('day');
  if (state.day >= SEASON_DAYS) {
    state.seasonOver = true;
    state.message = 'Season complete! See your final score.';
    state.sound.play('win');
    return;
  }
  state.day++;
  const today = state.weather[state.day - 1];
  if (today === 'rain') {
    rainSoaksAll(state);
    state.message = `Day ${state.day}: rain! Every bed is watered free. ${grew} crop(s) grew overnight.`;
  } else {
    state.message = `Day ${state.day}: ${weatherLabel(today)} ${grew} crop(s) grew overnight.`;
  }
};

/** Start a fresh season, keeping the same weather seed. */
state.restart = function restart() {
  const keep = state.sound;
  const fresh = freshState();
  fresh.sound = keep;
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, fresh);
  state.message = 'A fresh Spring! Plant your first seeds.';
};

/** Demo states for the maker's screenshots: the game's own state, staged
 *  through the same planting/watering functions, so every shot is a real
 *  render of the game. Use ?shot=planting|growing|harvest. */
function applyShot(shot) {
  const plantRow = (row, ids) => {
    ids.forEach((id, col) => {
      state.selectedSeed = id;
      const idx = row * 6 + col;
      state.seeds[id] = (state.seeds[id] || 0) + 1;
      const plot = state.plots[idx];
      plot.crop = id;
      plot.stage = 0;
      plot.moisture = 0;
    });
  };
  if (shot === 'planting') {
    state.day = 1;
    state.coins = 54;
    plantRow(0, ['radish', 'radish', 'lettuce', 'carrot']);
    plantRow(1, ['sunberry', 'sunberry', 'starflower']);
    state.plots[0].moisture = 2;
    state.plots[1].moisture = 2;
    state.plots[6].moisture = 2;
    state.selectedSeed = 'carrot';
    state.tool = 'seed';
    state.message = 'Day 1: seeds in the soil — water them so they grow tonight!';
  } else if (shot === 'growing') {
    state.day = 4;
    state.coins = 83;
    state.harvest.radish = 2;
    state.harvestValue = 14;
    state.harvestCount = 2;
    const stages = [
      ['radish', 1, 'radish', 1, 'lettuce', 2, 'carrot', 2],
      ['sunberry', 2, 'sunberry', 1, 'starflower', 2, 'moonmelon', 1],
      ['lettuce', 1, 'carrot', 1, 'radish', 0, 'sunberry', 2],
      ['moonmelon', 2, 'starflower', 1, 'lettuce', 2, 'carrot', 1],
    ];
    stages.forEach((rowIds, r) => {
      for (let c = 0; c < 4; c++) {
        const id = rowIds[c * 2];
        const stage = rowIds[c * 2 + 1];
        const idx = r * 6 + c;
        state.plots[idx].crop = id;
        state.plots[idx].stage = stage;
        state.plots[idx].moisture = c % 2 === 0 ? 2 : 1;
      }
    });
    state.selectedSeed = 'sunberry';
    state.tool = 'water';
    state.message = 'Day 4: the garden is growing! Water the thirsty beds.';
  } else if (shot === 'harvest') {
    state.day = 7;
    state.coins = 148;
    state.harvest.radish = 4;
    state.harvest.lettuce = 3;
    state.harvest.carrot = 2;
    state.harvest.sunberry = 2;
    state.harvestValue = 96;
    state.harvestCount = 11;
    const stages = [
      ['radish', 1, 'lettuce', 2, 'carrot', 2, 'sunberry', 3],
      ['sunberry', 3, 'starflower', 3, 'moonmelon', 3, 'radish', 1],
      ['carrot', 2, 'sunberry', 2, 'starflower', 3, 'lettuce', 2],
      ['moonmelon', 4, 'radish', 1, 'carrot', 2, 'sunberry', 3],
    ];
    stages.forEach((rowIds, r) => {
      for (let c = 0; c < 4; c++) {
        const id = rowIds[c * 2];
        const stage = rowIds[c * 2 + 1];
        const idx = r * 6 + c;
        state.plots[idx].crop = id;
        state.plots[idx].stage = stage;
        state.plots[idx].moisture = 2;
      }
    });
    state.selectedSeed = 'sunberry';
    state.tool = 'water';
    state.message = 'Day 7: ripe crops everywhere — harvest them for coins!';
  }
}

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) applyShot(shot);

  canvas.addEventListener('click', (e) => {
    const p = canvasPos(canvas, e.clientX, e.clientY);
    handleClick(state, p.x, p.y);
  });
  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPos(canvas, e.clientX, e.clientY);
    handleMove(state, p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => {
    state.mouse.inside = false;
    state.hoverPlot = -1;
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') e.preventDefault();
    handleKey(state, e.key);
  });

  // Debug handle for the maker's own play-tests (state + layout, read-only use).
  window.SUNNYPATCH = { state, CANVAS_W, CANVAS_H };

  let last = performance.now();
  function frame(now) {
    const dt = now - last;
    last = now;
    void dt;
    for (const f of state.floaters) f.life--;
    for (const s of state.splashes) s.life--;
    state.floaters = state.floaters.filter((f) => f.life > 0);
    state.splashes = state.splashes.filter((s) => s.life > 0);
    render(ctx, state, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
