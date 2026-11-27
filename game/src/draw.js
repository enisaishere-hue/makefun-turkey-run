// All of the scenery: the autumn farmyard, the warm kitchen, every
// obstacle and every kernel of corn, drawn with flat canvas shapes in one
// coherent autumn palette. Nothing here loads an image — the whole look
// is code, so the game stays a handful of files that run offline.

import { GROUND_Y } from './turkey.js';

const SKY_TOP = '#f7b267';
const SKY_BOTTOM = '#fbe3b0';
const KITCHEN_TOP = '#8a4b2d';
const KITCHEN_BOTTOM = '#c98a4b';

function roundRectPath(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

export function drawSky(ctx, time, stage) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 720);
  if (stage === 'farm') {
    gradient.addColorStop(0, SKY_TOP);
    gradient.addColorStop(0.7, SKY_BOTTOM);
    gradient.addColorStop(1, '#e8a04c');
  } else {
    gradient.addColorStop(0, KITCHEN_TOP);
    gradient.addColorStop(1, KITCHEN_BOTTOM);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 720);
}

export function drawSunAndClouds(ctx, time, scrollPx) {
  // A low autumn sun, fixed in the sky, and clouds drifting slowly.
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(1080, 110, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 248, 231, 0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 430 - scrollPx * 0.12 + time * 6) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 8, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 48, cy + 8, 46, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawFarmGround(ctx, scrollPx) {
  ctx.fillStyle = '#b97e3e';
  ctx.fillRect(0, GROUND_Y, 1280, 120);
  ctx.fillStyle = '#a06a2e';
  ctx.fillRect(0, GROUND_Y, 1280, 10);
  // Dirt speckles and grass tufts scrolling with the world.
  ctx.fillStyle = '#8a5a26';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 - scrollPx) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 34 + (i % 4) * 20, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#5d8a3c';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const x = ((i * 211 - scrollPx * 1.0) % 1400 + 1400) % 1400 - 60;
    const y = GROUND_Y + 6 + (i % 3) * 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y - 12);
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 9, y - 11);
    ctx.stroke();
  }
}

export function drawKitchenFloor(ctx, scrollPx, time) {
  ctx.fillStyle = '#7a4a30';
  ctx.fillRect(0, GROUND_Y, 1280, 120);
  ctx.fillStyle = '#6b3f26';
  for (let x = 0; x < 1280; x += 128) {
    ctx.fillRect(x, GROUND_Y + 58, 128, 4);
  }
  // Warm checker tiles on the wall above the floor.
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 16; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? 'rgba(255, 220, 170, 0.16)' : 'rgba(120, 50, 20, 0.16)';
      ctx.fillRect(col * 80, 428 + row * 44, 80, 44);
    }
  }
  // Heat shimmer rising from the floor line.
  ctx.strokeStyle = 'rgba(255, 170, 60, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const x = ((i * 173 - scrollPx) % 1400 + 1400) % 1400 - 60;
    const wobble = Math.sin(time * 5 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.quadraticCurveTo(x + wobble, GROUND_Y - 26, x - wobble, GROUND_Y - 52);
    ctx.stroke();
  }
}

export function drawKitchenWall(ctx, scrollPx, time) {
  // Wall dressing that fills the kitchen's upper half: a window with the
  // evening sky, a rail of hanging pans and a shelf of jars, drifting
  // slowly with the world so the room feels deep.
  const windowX = ((0 * 900 - scrollPx * 0.35) % 1500 + 1500) % 1500 - 110;
  ctx.fillStyle = '#2b1a12';
  roundRectPath(ctx, windowX, 150, 150, 170, 10);
  ctx.fill();
  ctx.fillStyle = '#3d2b52';
  roundRectPath(ctx, windowX + 10, 160, 130, 150, 8);
  ctx.fill();
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath();
  ctx.arc(windowX + 44, 196, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 248, 231, 0.9)';
  ctx.beginPath();
  ctx.ellipse(windowX + 92, 240, 34, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(windowX + 70, 226, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(windowX + 75, 160);
  ctx.lineTo(windowX + 75, 310);
  ctx.moveTo(windowX + 10, 235);
  ctx.lineTo(windowX + 140, 235);
  ctx.stroke();

  const railX = ((1 * 900 - scrollPx * 0.35 + 200) % 1500 + 1500) % 1500 - 110;
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(railX - 90, 170);
  ctx.lineTo(railX + 90, 170);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const px = railX - 56 + i * 56;
    const sway = Math.sin(time * 1.4 + i * 1.7) * 2;
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.arc(px + sway, 216, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e2e2e';
    ctx.beginPath();
    ctx.arc(px + sway, 216, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  const shelfX = ((2 * 900 - scrollPx * 0.35 + 1100) % 1500 + 1500) % 1500 - 110;
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(shelfX - 80, 300, 160, 10);
  const jarColors = ['#c96a1e', '#5d8a3c', '#e8dcc0', '#b03a2e'];
  jarColors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(shelfX - 66 + i * 38, 262, 26, 38, 6);
    ctx.fill();
  });
}

// Background props: barns and trees out in the field, tables and windows
// once the turkey is inside the house.
export function drawProp(ctx, prop, screenX, time) {
  switch (prop.kind) {
    case 'barn': {
      ctx.fillStyle = '#a83c2a';
      ctx.fillRect(screenX - 110, 380, 220, 220);
      ctx.fillStyle = '#7e2a1e';
      ctx.beginPath();
      ctx.moveTo(screenX - 130, 384);
      ctx.lineTo(screenX, 300);
      ctx.lineTo(screenX + 130, 384);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fbe3b0';
      ctx.beginPath();
      ctx.moveTo(screenX - 40, 600);
      ctx.lineTo(screenX, 500);
      ctx.lineTo(screenX + 40, 600);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d2318';
      ctx.fillRect(screenX - 34, 540, 68, 60);
      break;
    }
    case 'tree': {
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(screenX - 8, 470, 16, 130);
      const sway = Math.sin(time * 1.2 + screenX) * 4;
      ctx.fillStyle = '#c96a1e';
      ctx.beginPath();
      ctx.arc(screenX + sway, 430, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e07b39';
      ctx.beginPath();
      ctx.arc(screenX - 34 + sway, 462, 40, 0, Math.PI * 2);
      ctx.arc(screenX + 38 + sway, 458, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2a541';
      ctx.beginPath();
      ctx.arc(screenX + 10 + sway, 400, 26, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'pumpkin': {
      ctx.fillStyle = '#e07b39';
      ctx.beginPath();
      ctx.ellipse(screenX, 584, 26, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b35a1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(screenX - 10, 568);
      ctx.quadraticCurveTo(screenX - 12, 584, screenX - 10, 600);
      ctx.moveTo(screenX + 10, 568);
      ctx.quadraticCurveTo(screenX + 12, 584, screenX + 10, 600);
      ctx.stroke();
      ctx.strokeStyle = '#5d8a3c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(screenX, 566);
      ctx.quadraticCurveTo(screenX + 4, 554, screenX + 12, 552);
      ctx.stroke();
      break;
    }
    case 'fencePost': {
      ctx.fillStyle = '#8a6a3b';
      ctx.fillRect(screenX - 4, 540, 8, 60);
      ctx.fillRect(screenX - 40, 552, 80, 8);
      ctx.fillRect(screenX - 40, 574, 80, 8);
      break;
    }
    case 'sunflower': {
      ctx.strokeStyle = '#5d8a3c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(screenX, 600);
      ctx.lineTo(screenX, 520);
      ctx.stroke();
      ctx.fillStyle = '#f2c230';
      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(screenX + Math.cos(angle) * 20, 512 + Math.sin(angle) * 20, 12, 6, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#6b4a2a';
      ctx.beginPath();
      ctx.arc(screenX, 512, 14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'table': {
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(screenX - 90, 500, 180, 16);
      ctx.fillRect(screenX - 78, 516, 12, 84);
      ctx.fillRect(screenX + 66, 516, 12, 84);
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(screenX - 80, 486, 160, 14);
      ctx.fillStyle = '#c96a1e';
      ctx.beginPath();
      ctx.arc(screenX - 30, 478, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a5a26';
      ctx.fillRect(screenX + 20, 462, 34, 24);
      break;
    }
    case 'window': {
      ctx.fillStyle = '#2b1a12';
      roundRectPath(ctx, screenX - 60, 180, 120, 150, 8);
      ctx.fill();
      ctx.fillStyle = '#f7b267';
      roundRectPath(ctx, screenX - 50, 190, 100, 130, 6);
      ctx.fill();
      ctx.fillStyle = '#ffdf6b';
      ctx.beginPath();
      ctx.arc(screenX - 18, 224, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2b1a12';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(screenX, 190);
      ctx.lineTo(screenX, 320);
      ctx.moveTo(screenX - 50, 255);
      ctx.lineTo(screenX + 50, 255);
      ctx.stroke();
      break;
    }
    case 'panRack': {
      ctx.strokeStyle = '#3a3a3a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(screenX - 70, 150);
      ctx.lineTo(screenX + 70, 150);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const px = screenX - 44 + i * 44;
        ctx.fillStyle = '#4a4a4a';
        ctx.beginPath();
        ctx.arc(px, 190, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2e2e2e';
        ctx.beginPath();
        ctx.arc(px, 190, 13, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'shelf': {
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(screenX - 70, 260, 140, 10);
      ctx.fillStyle = '#c96a1e';
      ctx.fillRect(screenX - 56, 224, 26, 36);
      ctx.fillStyle = '#5d8a3c';
      ctx.fillRect(screenX - 14, 230, 22, 30);
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(screenX + 22, 222, 30, 38);
      break;
    }
    default:
      break;
  }
}

// Obstacles, corn and the HUD, drawn on top of the scenery.

export function drawFence(ctx, x, w, h) {
  ctx.fillStyle = '#8a6a3b';
  ctx.fillRect(x - 4, GROUND_Y - h, 8, h);
  ctx.fillRect(x + w - 4, GROUND_Y - h, 8, h);
  ctx.fillStyle = '#a5814a';
  ctx.fillRect(x - 12, GROUND_Y - h + 8, w + 24, 9);
  ctx.fillRect(x - 12, GROUND_Y - h + 32, w + 24, 9);
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath();
  ctx.moveTo(x - 4, GROUND_Y - h);
  ctx.lineTo(x, GROUND_Y - h - 10);
  ctx.lineTo(x + 4, GROUND_Y - h);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w - 4, GROUND_Y - h);
  ctx.lineTo(x + w, GROUND_Y - h - 10);
  ctx.lineTo(x + w + 4, GROUND_Y - h);
  ctx.closePath();
  ctx.fill();
}

export function drawHayBale(ctx, x, w, h, time) {
  ctx.fillStyle = '#e3c25a';
  ctx.beginPath();
  ctx.roundRect(x, GROUND_Y - h, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b8933a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 10, GROUND_Y - h + 12);
  ctx.lineTo(x + w - 10, GROUND_Y - h + 12);
  ctx.moveTo(x + 10, GROUND_Y - h + 34);
  ctx.lineTo(x + w - 10, GROUND_Y - h + 34);
  ctx.moveTo(x + 10, GROUND_Y - h + 56);
  ctx.lineTo(x + w - 10, GROUND_Y - h + 56);
  ctx.stroke();
  // A few loose straws waving on top.
  ctx.strokeStyle = '#f2d67c';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const sx = x + 10 + i * 14;
    const sway = Math.sin(time * 2 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(sx, GROUND_Y - h);
    ctx.lineTo(sx + sway, GROUND_Y - h - 12);
    ctx.stroke();
  }
}

export function drawMud(ctx, x, w) {
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, GROUND_Y - 2, w / 2, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(x + w / 2 - 18, GROUND_Y - 4, 16, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w / 2 + 22, GROUND_Y - 3, 12, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MUD — SLOW!', x + w / 2, GROUND_Y - 22);
}

export function drawOven(ctx, x, w, h, time) {
  // A big farmhouse oven, door glowing, flames licking the top.
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.roundRect(x, GROUND_Y - h, w, h, 10);
  ctx.fill();
  ctx.fillStyle = '#555555';
  ctx.fillRect(x, GROUND_Y - h, w, 16);
  ctx.fillStyle = '#ff7b24';
  ctx.beginPath();
  ctx.roundRect(x + 18, GROUND_Y - h + 30, w - 36, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.roundRect(x + 28, GROUND_Y - h + 40, w - 56, 32, 6);
  ctx.fill();
  const flame = Math.sin(time * 9) * 4;
  ctx.fillStyle = '#ff9d00';
  ctx.beginPath();
  ctx.moveTo(x + 34, GROUND_Y - h + 44);
  ctx.quadraticCurveTo(x + 44, GROUND_Y - h + 18 + flame, x + 54, GROUND_Y - h + 44);
  ctx.moveTo(x + w - 54, GROUND_Y - h + 44);
  ctx.quadraticCurveTo(x + w - 44, GROUND_Y - h + 18 - flame, x + w - 34, GROUND_Y - h + 44);
  ctx.fill();
  ctx.fillStyle = '#c9c9c9';
  ctx.fillRect(x + w / 2 - 4, GROUND_Y - h + 88, 8, 12);
  ctx.fillStyle = '#ff5a2e';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT OVEN!', x + w / 2, GROUND_Y - h - 12);
}

export function drawBurner(ctx, x, w, time) {
  ctx.fillStyle = '#2e2e2e';
  ctx.beginPath();
  ctx.roundRect(x, GROUND_Y - 26, w, 26, 6);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    const bx = x + 24 + i * 44;
    const flicker = Math.sin(time * 11 + i * 2) * 3;
    ctx.fillStyle = '#ff7b24';
    ctx.beginPath();
    ctx.ellipse(bx, GROUND_Y - 26, 16, 8 + flicker * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.ellipse(bx, GROUND_Y - 28, 9, 5 + flicker * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff5a2e';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT STOVE!', x + w / 2, GROUND_Y - 40);
}

export function drawKnife(ctx, knife, screenX) {
  const x = screenX;
  const y = knife.y;
  if (knife.state === 'hanging') {
    // Telegraph: a glint above and a warning marker on the floor.
    ctx.fillStyle = 'rgba(255, 90, 46, 0.75)';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 2, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff5a2e';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x, GROUND_Y - 26);
    const glint = 0.5 + Math.sin(Date.now() / 90) * 0.5;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + glint * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y + 30, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y);
  if (knife.state === 'stuck') ctx.rotate(0.12);
  // Blade.
  ctx.fillStyle = '#dfe3e6';
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(7, 0);
  ctx.lineTo(5, 46);
  ctx.lineTo(0, 58);
  ctx.lineTo(-5, 46);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa0a3';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(0, 52);
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.roundRect(-8, -22, 16, 24, 5);
  ctx.fill();
  ctx.restore();
}

export function drawCorn(ctx, corn, screenX, time) {
  const x = screenX;
  const y = corn.y + Math.sin(time * 3 + corn.spin) * 3;
  const scale = corn.golden ? 1.5 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Husk leaves.
  ctx.fillStyle = '#5d8a3c';
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.lineTo(-14, 16);
  ctx.lineTo(-4, 12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(14, 16);
  ctx.lineTo(4, 12);
  ctx.closePath();
  ctx.fill();
  // The cob.
  ctx.fillStyle = corn.golden ? '#ffd23e' : '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, -4, 9, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = corn.golden ? '#c9930a' : '#d9a41f';
  ctx.lineWidth = 1.5;
  for (let row = -12; row <= 4; row += 5) {
    ctx.beginPath();
    ctx.moveTo(-7, row);
    ctx.lineTo(7, row);
    ctx.stroke();
  }
  if (corn.golden) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(-3, -10, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHayCover(ctx, x, time) {
  // Loose hay drawn over a hiding turkey so the farmer cannot see it.
  ctx.fillStyle = '#e3c25a';
  ctx.beginPath();
  ctx.ellipse(x, 584, 52, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8933a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const sx = x - 40 + i * 16;
    const sway = Math.sin(time * 2 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(sx, 576);
    ctx.lineTo(sx + sway, 560);
    ctx.stroke();
  }
}

// The HUD strip: score, distance, lives, stage, corn and the farmer gap.
export function drawHud(ctx, hud) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.78)';
  ctx.beginPath();
  ctx.roundRect(10, 10, 1260, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#f2c230';
  ctx.fillText('SCORE', 28, 26);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(String(hud.score), 28, 52);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#f2c230';
  ctx.fillText('DISTANCE', 190, 26);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`${Math.floor(hud.distance)} m / ${hud.goal} m`, 190, 52);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#f2c230';
  ctx.fillText('LIVES', 430, 26);
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, 448 + i * 34, 48, i < hud.lives ? '#ff5a5a' : 'rgba(255,255,255,0.25)');
  }
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#f2c230';
  ctx.fillText('CORN', 560, 26);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(String(hud.corn), 560, 52);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#f2c230';
  ctx.fillText('STAGE', 660, 26);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(hud.stage === 'farm' ? 'FARMYARD' : 'KITCHEN', 660, 52);
  // The farmer gap bar: how far behind the farmer is.
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#f2c230';
  ctx.fillText('FARMER', 950, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.roundRect(950, 38, 220, 18, 9);
  ctx.fill();
  const fraction = Math.max(0, Math.min(1, hud.farmerGap / 120));
  ctx.fillStyle = fraction > 0.5 ? '#7ec850' : fraction > 0.2 ? '#f2a541' : '#ff5a2e';
  ctx.beginPath();
  ctx.roundRect(950, 38, 220 * fraction, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(hud.farmerGap <= 0 ? 'CAUGHT!' : `${Math.round(hud.farmerGap)} m behind`, 1060, 47);
  ctx.textAlign = 'left';
}

function drawHeart(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 12, x, y - 4);
  ctx.bezierCurveTo(x + 6, y - 12, x + 12, y - 4, x, y + 8);
  ctx.fill();
}
