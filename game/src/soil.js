// soil.js — plot state: planting, watering, moisture and growth.
// Moisture carries between days: a plot watered today stays damp tomorrow,
// and a crop only grows at the end of a day when its soil is moist.

import { cropById, harvestValue } from './crops.js';

export const BED_ROWS = 4;
export const BED_COLS = 6;
export const PLOT_COUNT = BED_ROWS * BED_COLS;

export function createPlots() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    plots.push({ crop: null, stage: 0, moisture: 0 });
  }
  return plots;
}

/** Plant a seed packet into an empty plot. Returns a result string for the log. */
export function plantSeed(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.crop) return { ok: false, msg: 'That bed is already planted.' };
  const crop = cropById(state.selectedSeed);
  if (!crop) return { ok: false, msg: 'Pick a seed first.' };
  if ((state.seeds[crop.id] || 0) <= 0) {
    return { ok: false, msg: `No ${crop.name} seeds left — buy a packet!` };
  }
  state.seeds[crop.id]--;
  plot.crop = crop.id;
  plot.stage = 0;
  return { ok: true, msg: `Planted ${crop.name}. Water it!`, sound: 'plant' };
}

/** Water a plot: moisture jumps to 2 (soaked) and stays damp tomorrow. */
export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return { ok: false, msg: '' };
  if (plot.moisture >= 2) return { ok: false, msg: 'Already soaked.' };
  plot.moisture = 2;
  return { ok: true, msg: plot.crop ? 'Watered. It will grow tonight.' : 'Soil soaked and ready.', sound: 'water' };
}

/** Dig a plot clear with the shovel. */
export function clearPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop) return { ok: false, msg: 'Nothing to dig up here.' };
  const crop = cropById(plot.crop);
  plot.crop = null;
  plot.stage = 0;
  return { ok: true, msg: `Dug up the ${crop.name}.`, sound: 'dig' };
}

/** Harvest a mature crop: coins in, harvest inventory up. */
export function harvestPlot(state, index, isSeasonStar) {
  const plot = state.plots[index];
  if (!plot || !plot.crop) return { ok: false, msg: '' };
  const crop = cropById(plot.crop);
  if (plot.stage < crop.days) return { ok: false, msg: `Not ripe yet — ${crop.days - plot.stage} day(s) to go.` };
  const value = harvestValue(crop, isSeasonStar);
  state.coins += value;
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  state.harvestValue += value;
  state.harvestCount++;
  plot.crop = null;
  plot.stage = 0;
  plot.moisture = 1;
  return { ok: true, msg: `Harvested ${crop.name} for ${value} coins!`, sound: 'harvest', value };
}

/** Rain soaks every plot at the start of a rainy day. */
export function rainSoaksAll(state) {
  for (const plot of state.plots) plot.moisture = 2;
}

/**
 * End-of-day growth: a planted crop grows one stage when its soil is moist,
 * then every plot dries by one step. Returns how many crops grew.
 */
export function advanceDayGrowth(state) {
  let grew = 0;
  for (const plot of state.plots) {
    if (plot.crop) {
      const crop = cropById(plot.crop);
      if (plot.moisture > 0 && plot.stage < crop.days) {
        plot.stage++;
        grew++;
      }
    }
    if (plot.moisture > 0) plot.moisture--;
  }
  return grew;
}

/** Buy one seed packet of a crop with coins. */
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return { ok: false, msg: '' };
  if (state.coins < crop.cost) return { ok: false, msg: `Need ${crop.cost} coins for ${crop.name} seeds.` };
  state.coins -= crop.cost;
  state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 1;
  return { ok: true, msg: `Bought a ${crop.name} packet.`, sound: 'coin' };
}
