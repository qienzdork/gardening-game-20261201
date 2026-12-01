// render.js — every pixel of Sunnypatch Garden, drawn on one canvas.
// No image files: beds, crops, the gardener and the watering can are all
// canvas shapes, so the game loads nothing over the network.

import {
  CANVAS_W, CANVAS_H, GARDEN_X, plotRect, SEED_PANEL, HARVEST_PANEL, CALENDAR_PANEL,
  TOOLBAR, TOPBAR, seedRowRect, seedBuyButtonRect, toolButtonRect,
  END_DAY_BUTTON, MUSIC_BUTTON, calendarCellRect, PLAY_AGAIN_BUTTON, inside,
} from './layout.js';
import { CROPS, cropById, visualStage, harvestValue } from './crops.js';
import { SEASON_NAME, SEASON_DAYS, SEASON_STAR_ID } from './calendar.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A tiny weather glyph drawn with shapes (no emoji — headless fonts vary). */
export function drawWeatherGlyph(ctx, weather, x, y, s) {
  ctx.save();
  if (weather === 'sunny') {
    ctx.strokeStyle = '#f7b731';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * s * 0.75, y + Math.sin(a) * s * 0.75);
      ctx.lineTo(x + Math.cos(a) * s * 1.1, y + Math.sin(a) * s * 1.1);
      ctx.stroke();
    }
    ctx.fillStyle = '#f7c948';
    circle(ctx, x, y, s * 0.55);
  } else if (weather === 'cloudy') {
    ctx.fillStyle = '#e8eef2';
    circle(ctx, x - s * 0.35, y + s * 0.1, s * 0.45);
    circle(ctx, x + s * 0.3, y + s * 0.05, s * 0.55);
    circle(ctx, x, y - s * 0.3, s * 0.5);
    ctx.fillStyle = '#f7c948';
    circle(ctx, x - s * 0.55, y - s * 0.45, s * 0.35);
  } else {
    ctx.fillStyle = '#b8c7d1';
    circle(ctx, x - s * 0.3, y - s * 0.1, s * 0.45);
    circle(ctx, x + s * 0.3, y - s * 0.15, s * 0.5);
    circle(ctx, x, y - s * 0.4, s * 0.45);
    ctx.fillStyle = '#4a90d9';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(x + i * s * 0.45, y + s * 0.75, s * 0.12, s * 0.28, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** One crop at a growth stage, centred at (cx, cy) with height ~h. */
export function drawCrop(ctx, crop, stage, cx, cy, h) {
  const s = h / 60;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (stage === 0) {
    leaf(ctx, -4, -2, 12, -0.7, crop.leaf);
    leaf(ctx, 4, -2, 12, 0.7, crop.leaf);
    ctx.fillStyle = crop.stem;
    ctx.fillRect(-1, -4, 2, 6);
  } else if (stage === 1) {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, -14);
    ctx.stroke();
    leaf(ctx, -3, -8, 14, -0.9, crop.leaf);
    leaf(ctx, 3, -10, 14, 0.9, crop.leaf);
    leaf(ctx, 0, -16, 12, 0, crop.leaf);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -20);
    ctx.stroke();
    leaf(ctx, -6, -10, 18, -1.0, crop.leaf);
    leaf(ctx, 6, -12, 18, 1.0, crop.leaf);
    leaf(ctx, -2, -20, 16, -0.4, crop.leaf);
    leaf(ctx, 2, -22, 16, 0.4, crop.leaf);
    ctx.fillStyle = crop.fruit;
    circle(ctx, 0, -24, 4);
  } else {
    drawMatureCrop(ctx, crop);
  }
  ctx.restore();
}

function drawMatureCrop(ctx, crop) {
  if (crop.id === 'radish') {
    leaf(ctx, -8, -14, 20, -0.8, crop.leaf);
    leaf(ctx, 8, -14, 20, 0.8, crop.leaf);
    leaf(ctx, 0, -18, 20, 0, crop.leaf);
    ctx.fillStyle = crop.fruit;
    circle(ctx, 0, 2, 13);
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.35;
    circle(ctx, -4, -3, 4);
    ctx.globalAlpha = 1;
  } else if (crop.id === 'lettuce') {
    ctx.fillStyle = crop.leaf;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.5;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 10, -6 + Math.sin(a) * 8, 9, 14, a + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    circle(ctx, 0, -8, 9);
  } else if (crop.id === 'carrot') {
    leaf(ctx, -8, -16, 22, -0.7, crop.leaf);
    leaf(ctx, 8, -16, 22, 0.7, crop.leaf);
    leaf(ctx, 0, -20, 22, 0, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(-9, -4);
    ctx.lineTo(9, -4);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c96a10';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-5, 2);
    ctx.lineTo(5, 2);
    ctx.moveTo(-3, 8);
    ctx.lineTo(3, 8);
    ctx.stroke();
  } else if (crop.id === 'sunberry') {
    ctx.fillStyle = crop.leaf;
    circle(ctx, -10, -6, 11);
    circle(ctx, 10, -6, 11);
    circle(ctx, 0, -14, 12);
    ctx.fillStyle = crop.fruit;
    circle(ctx, -9, -4, 5);
    circle(ctx, 9, -8, 5);
    circle(ctx, 2, -16, 5);
    circle(ctx, -2, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.4;
    circle(ctx, -10, -6, 1.6);
    circle(ctx, 8, -10, 1.6);
    ctx.globalAlpha = 1;
  } else if (crop.id === 'starflower') {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -16);
    ctx.stroke();
    leaf(ctx, -5, -2, 14, -1.0, crop.leaf);
    leaf(ctx, 5, -4, 14, 1.0, crop.leaf);
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 13, -22 + Math.sin(a) * 13, 6, 10, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a21';
    circle(ctx, 0, -22, 8);
    ctx.fillStyle = '#f7c948';
    circle(ctx, -3, -24, 1.5);
    circle(ctx, 3, -20, 1.5);
  } else if (crop.id === 'moonmelon') {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, 6);
    ctx.quadraticCurveTo(0, -6, 16, 6);
    ctx.stroke();
    leaf(ctx, -12, -2, 14, -0.8, crop.leaf);
    leaf(ctx, 12, -2, 14, 0.8, crop.leaf);
    ctx.fillStyle = crop.fruit;
    circle(ctx, 0, -2, 14);
    ctx.strokeStyle = '#2f7d3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -2, 14, -1.2, 1.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -2, 9, -1.0, 1.0);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.3;
    circle(ctx, -5, -8, 4);
    ctx.globalAlpha = 1;
  }
}

/** Small crop icon for the seed shop rows. */
export function drawCropIcon(ctx, crop, x, y, size) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2 + 4);
  ctx.scale(size / 56, size / 56);
  drawMatureCrop(ctx, crop);
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -14, -8, 26, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#3a78b8';
  ctx.fillRect(12, -4, 14, 6);
  ctx.beginPath();
  ctx.moveTo(26, -1);
  ctx.lineTo(34, 2);
  ctx.lineTo(26, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fb8e8';
  circle(ctx, 35, 3, 3);
  ctx.strokeStyle = '#3a78b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, 1, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#f7c948';
  circle(ctx, -2, -11, 3);
  ctx.restore();
}

export function render(ctx, state, t) {
  drawBackground(ctx, state, t);
  drawTopBar(ctx, state);
  drawSeedPanel(ctx, state);
  drawHarvestPanel(ctx, state);
  drawCalendarPanel(ctx, state);
  drawGarden(ctx, state, t);
  drawToolbar(ctx, state);
  drawGardener(ctx, state, t);
  drawMessage(ctx, state);
  drawStarCard(ctx, state);
  drawFloatingTexts(ctx, state);
  if (state.seasonOver) drawSeasonOver(ctx, state);
  drawCursor(ctx, state);
}

function drawBackground(ctx, state, t) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, '#bfe6f2');
  g.addColorStop(0.45, '#dff3d8');
  g.addColorStop(1, '#cfe8b0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Sun.
  ctx.fillStyle = '#ffd94d';
  circle(ctx, 1180, 60, 34);
  ctx.fillStyle = '#ffe98a';
  circle(ctx, 1180, 60, 26);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const drift = (t * 0.008) % 200;
  for (const [cx, cy, s] of [[220 + drift, 44, 1], [640 - drift * 0.6, 66, 0.8], [980 + drift * 0.4, 36, 1.1]]) {
    circle(ctx, cx, cy, 18 * s);
    circle(ctx, cx + 20 * s, cy + 4, 14 * s);
    circle(ctx, cx - 20 * s, cy + 5, 13 * s);
  }
  // Grass.
  ctx.fillStyle = '#8fc96a';
  ctx.fillRect(0, 100, CANVAS_W, CANVAS_H - 100);
  ctx.fillStyle = '#7fb95c';
  for (let i = 0; i < 40; i++) {
    const gx = (i * 137) % CANVAS_W;
    const gy = 620 + ((i * 53) % 80);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 3, gy - 8);
    ctx.lineTo(gx + 6, gy);
    ctx.fill();
  }
  // Picket fence along the top of the grass.
  ctx.fillStyle = '#f3e2c7';
  ctx.fillRect(0, 96, CANVAS_W, 6);
  for (let x = 8; x < CANVAS_W; x += 34) {
    ctx.fillRect(x, 78, 16, 24);
    ctx.beginPath();
    ctx.moveTo(x, 78);
    ctx.lineTo(x + 8, 70);
    ctx.lineTo(x + 16, 78);
    ctx.fill();
  }
}

function panel(ctx, rect, title) {
  ctx.fillStyle = 'rgba(255,251,240,0.94)';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, rect.x + 12, rect.y + 26);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(90,70,50,0.92)';
  roundRect(ctx, 12, 10, 1256, 76, 14);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sunnypatch Garden', 30, 58);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Grow the best Spring garden in 14 days', 30, 78);
  // Coins.
  ctx.fillStyle = '#f7c948';
  circle(ctx, 560, 48, 15);
  ctx.fillStyle = '#a86f00';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('¢', 560, 54);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(String(state.coins), 582, 56);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#d8c9a8';
  ctx.fillText('coins', 582, 74);
  // Day.
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`Day ${state.day} / ${SEASON_DAYS} — ${SEASON_NAME}`, 700, 50);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`Season Star: Sunberry pays double!`, 700, 72);
  // Weather.
  drawWeatherGlyph(ctx, state.weather[state.day - 1], 1010, 48, 16);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(state.weather[state.day - 1] === 'rain' ? 'Rain' : state.weather[state.day - 1] === 'cloudy' ? 'Cloudy' : 'Sunny', 1032, 53);
  // Score.
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`Score ${state.coins + state.harvestValue}`, 1190, 50);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#d8c9a8';
  ctx.fillText(`${state.harvestCount} harvested`, 1190, 72);
  ctx.textAlign = 'left';
  // Music toggle.
  ctx.fillStyle = state.sound.musicOn ? '#7fb95c' : '#b0a58e';
  roundRect(ctx, MUSIC_BUTTON.x, MUSIC_BUTTON.y, MUSIC_BUTTON.w, MUSIC_BUTTON.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.sound.musicOn ? '♪ ON' : '♪ OFF', MUSIC_BUTTON.x + 26, MUSIC_BUTTON.y + 23);
  ctx.textAlign = 'left';
}

function drawSeedPanel(ctx, state) {
  panel(ctx, SEED_PANEL, 'Seed Shop — pick a seed (keys 1–6)');
  CROPS.forEach((crop, i) => {
    const row = seedRowRect(i);
    const selected = state.selectedSeed === crop.id && state.tool === 'seed';
    ctx.fillStyle = selected ? '#ffe9a8' : '#f6ecd7';
    roundRect(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8a13c' : '#d9c9a8';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.stroke();
    drawCropIcon(ctx, crop, row.x + 8, row.y + 6, 48);
    ctx.fillStyle = '#5a4632';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(crop.name + (crop.seasonStar ? ' ★' : ''), row.x + 62, row.y + 22);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#8a7a5f';
    ctx.fillText(`${crop.days}d • sell ${crop.sell}${crop.seasonStar ? '×2' : ''} • have ${state.seeds[crop.id] || 0}`, row.x + 62, row.y + 42);
    const buy = seedBuyButtonRect(i);
    ctx.fillStyle = state.coins >= crop.cost ? '#7fb95c' : '#b0a58e';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Buy ${crop.cost}¢`, buy.x + buy.w / 2, buy.y + 22);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#8a7a5f';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Click a row to plant it, Buy to stock up.', SEED_PANEL.x + 12, SEED_PANEL.y + SEED_PANEL.h - 10);
}

function drawHarvestPanel(ctx, state) {
  panel(ctx, HARVEST_PANEL, 'Harvest Basket');
  let y = HARVEST_PANEL.y + 52;
  CROPS.forEach((crop) => {
    const n = state.harvest[crop.id] || 0;
    drawCropIcon(ctx, crop, HARVEST_PANEL.x + 12, y - 6, 26);
    ctx.fillStyle = '#5a4632';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(crop.name, HARVEST_PANEL.x + 46, y + 12);
    ctx.textAlign = 'right';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(n > 0 ? `× ${n}` : '—', HARVEST_PANEL.x + HARVEST_PANEL.w - 16, y + 12);
    ctx.textAlign = 'left';
    y += 28;
  });
  ctx.strokeStyle = '#d9c9a8';
  ctx.beginPath();
  ctx.moveTo(HARVEST_PANEL.x + 12, y + 2);
  ctx.lineTo(HARVEST_PANEL.x + HARVEST_PANEL.w - 12, y + 2);
  ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`Harvest value: ${state.harvestValue} coins`, HARVEST_PANEL.x + 12, y + 24);
}

function drawCalendarPanel(ctx, state) {
  panel(ctx, CALENDAR_PANEL, `${SEASON_NAME} Calendar — 14 days`);
  ctx.fillStyle = '#8a7a5f';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Rain waters every bed for free.', CALENDAR_PANEL.x + 12, CALENDAR_PANEL.y + 46);
  ctx.fillText('★ Sunberry pays double all season.', CALENDAR_PANEL.x + 12, CALENDAR_PANEL.y + 64);
  for (let d = 0; d < SEASON_DAYS; d++) {
    const cell = calendarCellRect(d);
    const isToday = d === state.day - 1;
    const isPast = d < state.day - 1;
    ctx.fillStyle = isToday ? '#ffe9a8' : isPast ? '#e8ddc8' : '#f6ecd7';
    roundRect(ctx, cell.x, cell.y, cell.w, cell.h, 6);
    ctx.fill();
    ctx.strokeStyle = isToday ? '#e8a13c' : '#d9c9a8';
    ctx.lineWidth = isToday ? 2.5 : 1;
    roundRect(ctx, cell.x, cell.y, cell.w, cell.h, 6);
    ctx.stroke();
    ctx.fillStyle = isPast ? '#a89a7c' : '#5a4632';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d + 1), cell.x + cell.w / 2, cell.y + 16);
    drawWeatherGlyph(ctx, state.weather[d], cell.x + cell.w / 2, cell.y + 29, 7);
    ctx.textAlign = 'left';
  }
}

function drawGarden(ctx, state, t) {
  // Bed frame.
  ctx.fillStyle = '#8a6b4a';
  roundRect(ctx, GARDEN_X - 12, 116, 670, 368, 14);
  ctx.fill();
  ctx.fillStyle = '#a08058';
  roundRect(ctx, GARDEN_X - 12, 116, 670, 368, 14);
  ctx.stroke();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      const rect = plotRect(r, c);
      const plot = state.plots[r * 6 + c];
      const hover = state.mouse.inside && state.hoverPlot === r * 6 + c;
      ctx.fillStyle = plot.moisture === 2 ? '#5d3f27' : plot.moisture === 1 ? '#7a5233' : '#9c7448';
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
      ctx.fill();
      ctx.strokeStyle = hover ? '#ffe9a8' : '#6b4a2f';
      ctx.lineWidth = hover ? 3 : 1.5;
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
      ctx.stroke();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 1;
      for (let f = 1; f <= 2; f++) {
        ctx.beginPath();
        ctx.moveTo(rect.x + 8, rect.y + (rect.h / 3) * f);
        ctx.lineTo(rect.x + rect.w - 8, rect.y + (rect.h / 3) * f);
        ctx.stroke();
      }
      // Moisture drops.
      if (plot.moisture > 0) {
        ctx.fillStyle = plot.moisture === 2 ? '#6db3e8' : '#9cc8e8';
        for (let i = 0; i < plot.moisture; i++) {
          circle(ctx, rect.x + 14 + i * 12, rect.y + rect.h - 10, 3);
        }
      }
      if (plot.crop) {
        const crop = cropById(plot.crop);
        const stage = visualStage(crop, plot.stage);
        drawCrop(ctx, crop, stage, rect.x + rect.w / 2, rect.y + rect.h - 12, 52);
        if (stage === 3) {
          // Ripe sparkle.
          const tw = 0.6 + 0.4 * Math.sin(t * 0.006 + r + c);
          ctx.fillStyle = `rgba(255,233,138,${tw})`;
          const sx = rect.x + rect.w - 14;
          const sy = rect.y + 12;
          ctx.beginPath();
          ctx.moveTo(sx, sy - 6);
          ctx.lineTo(sx + 2, sy - 2);
          ctx.lineTo(sx + 6, sy);
          ctx.lineTo(sx + 2, sy + 2);
          ctx.lineTo(sx, sy + 6);
          ctx.lineTo(sx - 2, sy + 2);
          ctx.lineTo(sx - 6, sy);
          ctx.lineTo(sx - 2, sy - 2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#5a4632';
          ctx.font = 'bold 11px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('RIPE!', rect.x + rect.w / 2, rect.y + 14);
          ctx.textAlign = 'left';
        } else {
          ctx.fillStyle = 'rgba(255,251,240,0.9)';
          ctx.font = '11px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${plot.stage}/${crop.days}d`, rect.x + rect.w / 2, rect.y + 13);
          ctx.textAlign = 'left';
        }
      }
    }
  }
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('— The Garden Beds — click a bed to plant, water or harvest', 300 + 646 / 2, 500);
  ctx.textAlign = 'left';
}

function drawToolbar(ctx, state) {
  ctx.fillStyle = 'rgba(255,251,240,0.94)';
  roundRect(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  roundRect(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h, 12);
  ctx.stroke();
  const tools = [
    { id: 'seed', label: 'Seeds (1-6)' },
    { id: 'water', label: 'Water Can (W)' },
    { id: 'shovel', label: 'Shovel (S)' },
  ];
  tools.forEach((tool, i) => {
    const b = toolButtonRect(i);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#e8a13c' : '#f6ecd7';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#b97d1e' : '#d9c9a8';
    ctx.lineWidth = active ? 2.5 : 1.5;
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.stroke();
    ctx.fillStyle = active ? '#fff' : '#5a4632';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(tool.label, b.x + b.w / 2, b.y + 25);
    ctx.textAlign = 'left';
  });
  const active = !state.seasonOver;
  ctx.fillStyle = active ? '#5a9e4b' : '#b0a58e';
  roundRect(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.day >= SEASON_DAYS ? 'Finish Season (N)' : 'End Day (N)', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 26);
  ctx.textAlign = 'left';
}

function drawGardener(ctx, state, t) {
  const x = 120;
  const y = 640;
  const bob = Math.sin(t * 0.003) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // Straw hat.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(0, -52, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath();
  ctx.arc(0, -54, 15, Math.PI, 0);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#f2c9a0';
  circle(ctx, 0, -38, 14);
  // Smile + eyes.
  ctx.fillStyle = '#3a2e22';
  circle(ctx, -5, -40, 1.8);
  circle(ctx, 5, -40, 1.8);
  ctx.strokeStyle = '#3a2e22';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -34, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Body: green overalls.
  ctx.fillStyle = '#5a9e4b';
  roundRect(ctx, -16, -24, 32, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#7fb95c';
  ctx.fillRect(-16, -24, 32, 10);
  // Arm holding the watering can out.
  ctx.strokeStyle = '#5a9e4b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(12, -16);
  ctx.lineTo(30, -8);
  ctx.stroke();
  drawWateringCan(ctx, 52, -6, 1.0, 0.15);
  // Water drops from the can when the water tool is on.
  if (state.tool === 'water') {
    ctx.fillStyle = '#6db3e8';
    const fall = (t * 0.15) % 26;
    circle(ctx, 86, 6 + fall, 2.5);
    circle(ctx, 90, 12 + ((fall + 12) % 26), 2);
  }
  ctx.restore();
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Pip the gardener', x, y + 30);
  ctx.textAlign = 'left';
}

function drawMessage(ctx, state) {
  ctx.fillStyle = 'rgba(255,251,240,0.9)';
  roundRect(ctx, 300, 596, 680, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.message || 'Welcome to Sunnypatch! Plant seeds, water them, harvest at dusk.', 640, 618);
  ctx.textAlign = 'left';
}

function drawStarCard(ctx, state) {
  ctx.fillStyle = 'rgba(255,251,240,0.94)';
  roundRect(ctx, 1000, 596, 264, 108, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  roundRect(ctx, 1000, 596, 264, 108, 12);
  ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('Season Star — Sunberry ★', 1012, 620);
  drawCropIcon(ctx, cropById(SEASON_STAR_ID), 1012, 628, 40);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#8a7a5f';
  ctx.fillText('3 days • sell 14¢, but 28¢', 1064, 646);
  ctx.fillText('while Spring lasts. Plant', 1064, 664);
  ctx.fillText('early, water daily!', 1064, 682);
}

function drawFloatingTexts(ctx, state) {
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / 60);
    ctx.fillStyle = '#2f7d3a';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(f.text, f.x, f.y - (60 - f.life) * 0.6);
  }
  for (const s of state.splashes) {
    ctx.globalAlpha = Math.max(0, s.life / 30);
    ctx.fillStyle = '#4a90d9';
    circle(ctx, s.x, s.y + (30 - s.life) * 0.8, 3);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawSeasonOver(ctx, state) {
  ctx.fillStyle = 'rgba(40,30,20,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 340, 130, 600, 400, 16);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  roundRect(ctx, 340, 130, 600, 400, 16);
  ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Spring Season Complete!', 640, 190);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`You harvested ${state.harvestCount} crops worth ${state.harvestValue} coins.`, 640, 235);
  ctx.fillText(`Final coins: ${state.coins}  •  Garden Score: ${state.coins + state.harvestValue}`, 640, 268);
  const best = [...CROPS].sort((a, b) => (state.harvest[b.id] || 0) - (state.harvest[a.id] || 0))[0];
  ctx.fillText(`Favourite crop: ${best.name} (×${state.harvest[best.id] || 0})`, 640, 301);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#8a7a5f';
  ctx.fillText('Thanks for playing Sunnypatch Garden — plant again for a bigger harvest!', 640, 340);
  ctx.fillStyle = '#5a9e4b';
  roundRect(ctx, PLAY_AGAIN_BUTTON.x, PLAY_AGAIN_BUTTON.y, PLAY_AGAIN_BUTTON.w, PLAY_AGAIN_BUTTON.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Play Again (R)', 640, PLAY_AGAIN_BUTTON.y + 34);
  ctx.textAlign = 'left';
}

function drawCursor(ctx, state) {
  if (!state.mouse.inside || state.seasonOver) return;
  const { x, y } = state.mouse;
  ctx.save();
  if (state.tool === 'water') {
    drawWateringCan(ctx, x + 6, y - 6, 1.1, -0.35);
    ctx.fillStyle = '#4a90d9';
    const drip = (Date.now() / 300) % 1;
    circle(ctx, x + 34, y + 14 + drip * 10, 2);
  } else if (state.tool === 'shovel') {
    ctx.strokeStyle = '#8a6b4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 14, y + 14);
    ctx.stroke();
    ctx.fillStyle = '#b0b8c0';
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 14);
    ctx.lineTo(x + 26, y + 10);
    ctx.lineTo(x + 22, y + 24);
    ctx.closePath();
    ctx.fill();
  } else {
    const crop = cropById(state.selectedSeed);
    if (crop) {
      ctx.fillStyle = 'rgba(255,251,240,0.95)';
      circle(ctx, x, y, 14);
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 1.5;
      circle(ctx, x, y, 14);
      drawCropIcon(ctx, crop, x - 11, y - 11, 22);
    }
  }
  ctx.restore();
}

export { inside };
