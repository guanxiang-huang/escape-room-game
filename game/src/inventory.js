// inventory.js — the always-visible inventory bar along the bottom of the frame.
// Three slots (brass key, magnifying glass, winding gear); an unfilled slot shows
// a grey silhouette of what belongs there, a filled slot shows the item drawn in
// brass with its name, and the selected item is ringed. Clicking a slot selects
// it and reads its blurb; using an item is contextual — click the thing it fits.

import { INVENTORY_Y, ITEMS, PALETTE, VIEW } from './config.js';

export const SLOT_W = 196;
export const SLOT_H = 76;
const SLOT_GAP = 16;

export function slotRect(index) {
  const total = ITEMS.length * SLOT_W + (ITEMS.length - 1) * SLOT_GAP;
  const x0 = (VIEW.width - total) / 2;
  return { x: x0 + index * (SLOT_W + SLOT_GAP), y: INVENTORY_Y + 12, w: SLOT_W, h: SLOT_H };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Item glyphs, drawn (not emoji) so they match the room's brass-and-wood look.
export function drawItemGlyph(ctx, id, cx, cy, scale, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (id === 'key') {
    ctx.beginPath(); ctx.arc(-14, 0, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 10); ctx.moveTo(24, 0); ctx.lineTo(24, 13); ctx.stroke();
  } else if (id === 'lens') {
    ctx.beginPath(); ctx.arc(-6, -6, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, 5); ctx.lineTo(20, 20); ctx.lineWidth = 6; ctx.stroke();
    ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.arc(-6, -6, 12, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (id === 'gear') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save(); ctx.rotate(a); ctx.fillRect(11, -4, 8, 8); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}

export function drawInventoryBar(ctx, game) {
  const y = INVENTORY_Y;
  const grad = ctx.createLinearGradient(0, y, 0, VIEW.height);
  grad.addColorStop(0, '#1a3a3a');
  grad.addColorStop(1, '#0d2426');
  ctx.fillStyle = grad;
  ctx.fillRect(0, y, VIEW.width, VIEW.height - y);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, y, VIEW.width, 2);

  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('I N V E N T O R Y', 28, y + 34);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('click an item, then the', 28, y + 56);
  ctx.fillText('thing it belongs to', 28, y + 74);

  ctx.textAlign = 'right';
  ctx.fillText('Tab + Enter · H hint', VIEW.width - 28, y + 34);
  ctx.fillText('M sound · R restart', VIEW.width - 28, y + 56);
  ctx.fillText('Esc closes a panel', VIEW.width - 28, y + 74);

  ITEMS.forEach((item, i) => {
    const r = slotRect(i);
    const owned = game.inventory.has(item.id);
    const selected = game.selectedItem === item.id;
    const hovered = game.hoverId === 'slot:' + item.id;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fillStyle = owned ? '#24484a' : '#16302f';
    ctx.fill();
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.strokeStyle = selected ? PALETTE.brassPale : hovered && owned ? PALETTE.brass : '#3d6462';
    ctx.stroke();
    if (selected) {
      ctx.save();
      ctx.shadowColor = PALETTE.brass;
      ctx.shadowBlur = 14;
      roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.stroke();
      ctx.restore();
    }
    drawItemGlyph(ctx, item.id, r.x + 42, r.y + r.h / 2, 1.05,
      owned ? PALETTE.brassPale : 'rgba(160,170,160,0.38)');
    ctx.textAlign = 'left';
    ctx.fillStyle = owned ? PALETTE.ink : 'rgba(190,200,190,0.45)';
    ctx.font = `600 ${item.name.length > 12 ? 14.5 : 16}px Georgia, serif`;
    ctx.fillText(owned ? item.name : '· · ·', r.x + 76, r.y + 34);
    ctx.font = '12.5px Georgia, serif';
    ctx.fillStyle = owned ? PALETTE.inkDim : 'rgba(170,180,170,0.4)';
    ctx.fillText(owned ? (selected ? 'selected — use it' : 'click to select') : 'not found yet',
      r.x + 78, r.y + 56);
    if (owned && game.usedItems.has(item.id)) {
      ctx.fillStyle = PALETTE.good;
      ctx.font = '700 15px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('✓ used', r.x + r.w - 10, r.y + 68);
    }
  });
}
