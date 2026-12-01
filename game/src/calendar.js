// calendar.js — the season: 14 days of Spring, its weather and its star crop.
// The whole season's weather is rolled up front from one seed, so the forecast
// on the calendar never changes and rain really does water the beds that day.

export const SEASON_NAME = 'Spring';
export const SEASON_DAYS = 14;
export const SEASON_STAR_ID = 'sunberry';

/** Tiny deterministic RNG so the forecast is stable across re-renders. */
export function seededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Roll one weather per season day: sunny, cloudy or rain. */
export function rollSeasonWeather(seed) {
  const rand = seededRandom(seed);
  const days = [];
  for (let i = 0; i < SEASON_DAYS; i++) {
    const r = rand();
    days.push(r < 0.3 ? 'rain' : r < 0.5 ? 'cloudy' : 'sunny');
  }
  // Guarantee at least two rainy days so watering is never the only path.
  if (!days.includes('rain')) {
    days[3] = 'rain';
    days[9] = 'rain';
  }
  return days;
}

export function weatherLabel(weather) {
  if (weather === 'rain') return 'Rainy — beds watered free!';
  if (weather === 'cloudy') return 'Cloudy — soil stays damp longer.';
  return 'Sunny — water often, soil dries fast.';
}

export function weatherIcon(weather) {
  if (weather === 'rain') return '🌧';
  if (weather === 'cloudy') return '⛅';
  return '☀️';
}

export function dayLabel(day) {
  return `Day ${day} of ${SEASON_DAYS} — ${SEASON_NAME}`;
}
