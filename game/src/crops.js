// crops.js — the six original crops of Sunnypatch Garden.
// Each crop pays off on its own schedule: fast cheap radishes vs slow rich moonmelons,
// and one crop is the Season Star, worth double while its season lasts.

export const CROPS = [
  {
    id: 'radish',
    name: 'Quick Radish',
    blurb: 'Ready tomorrow. Small coin, fast turn.',
    days: 1,
    cost: 3,
    sell: 7,
    leaf: '#3f9e4d',
    fruit: '#d94f5c',
    stem: '#2f7d3a',
  },
  {
    id: 'lettuce',
    name: 'Crisp Lettuce',
    blurb: 'Two days of leafy crunch.',
    days: 2,
    cost: 4,
    sell: 9,
    leaf: '#7cc24a',
    fruit: '#a8d94e',
    stem: '#4d8a35',
  },
  {
    id: 'carrot',
    name: 'Golden Carrot',
    blurb: 'Sweet roots, two days down.',
    days: 2,
    cost: 5,
    sell: 11,
    leaf: '#3f9e4d',
    fruit: '#f08a1d',
    stem: '#2f7d3a',
  },
  {
    id: 'sunberry',
    name: 'Sunberry',
    blurb: 'Season Star! Plump red berries, double coin.',
    days: 3,
    cost: 6,
    sell: 14,
    leaf: '#2f7d3a',
    fruit: '#e23b3b',
    stem: '#27632f',
    seasonStar: true,
  },
  {
    id: 'starflower',
    name: 'Starflower',
    blurb: 'A tall golden bloom bees adore.',
    days: 3,
    cost: 7,
    sell: 16,
    leaf: '#3f9e4d',
    fruit: '#f7c948',
    stem: '#2f7d3a',
  },
  {
    id: 'moonmelon',
    name: 'Moonmelon',
    blurb: 'Four slow days, the richest harvest.',
    days: 4,
    cost: 10,
    sell: 26,
    leaf: '#2f7d3a',
    fruit: '#4caf6d',
    stem: '#27632f',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function cropIndex(id) {
  return CROPS.findIndex((c) => c.id === id);
}

/** Visual growth stage 0..3 from planted progress (0 = sprout, 3 = mature). */
export function visualStage(crop, stage) {
  if (stage <= 0) return 0;
  if (stage >= crop.days) return 3;
  if (crop.days <= 2) return stage >= 1 ? 2 : 1;
  return stage === 1 ? 1 : 2;
}

/** Coins a harvest pays: the Season Star doubles while its season lasts. */
export function harvestValue(crop, isSeasonStar) {
  return isSeasonStar && crop.seasonStar ? crop.sell * 2 : crop.sell;
}
