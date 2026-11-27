// The farmer: straw hat, plaid shirt, overalls and a pitchfork, and one
// fixed idea — turkey for Thanksgiving dinner. He runs a little behind the
// turkey and his mood is a tiny state machine: he CHASES, he SEARCHES when
// the turkey vanishes into the hay, and he CORNERS (sprints, shouting)
// when the gap gets short. His speed is driven by the gap in metres, so
// the whole chase is tuned from one number.

import { GROUND_Y } from './turkey.js';

export const FARMER_CATCH_GAP = 0;
export const FARMER_FAR_GAP = 120;

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = 55;
    this.mood = 'chase';
    this.searchTimer = 0;
    this.shoutTimer = 0;
    this.runCycle = 0;
    this.cornerBoost = 0;
  }

  // The farmer's x on screen, from the gap: each metre is 6 pixels of
  // screen space behind the turkey.
  get screenX() {
    return 300 - 70 - this.gap * 6;
  }

  get caughtTurkey() {
    return this.gap <= FARMER_CATCH_GAP;
  }

  get dangerouslyClose() {
    return this.gap < 18;
  }

  stumbleCost() {
    this.gap = Math.max(0, this.gap - 7);
  }

  hazardCost() {
    this.gap = Math.max(0, this.gap - 6);
  }

  rewardCorn() {
    this.gap = Math.min(FARMER_FAR_GAP, this.gap + 2);
  }

  rewardDash() {
    this.gap = Math.min(FARMER_FAR_GAP, this.gap + 12);
  }

  rewardHide() {
    this.gap = Math.min(FARMER_FAR_GAP, this.gap + 26);
    this.mood = 'search';
    this.searchTimer = 1.8;
  }

  update(dt, turkeySpeed, turkeyHidden) {
    this.runCycle += dt * 15;
    if (this.shoutTimer > 0) this.shoutTimer -= dt;
    if (this.mood === 'search') {
      this.searchTimer -= dt;
      // While searching he stands still, scanning the haystacks.
      if (this.searchTimer <= 0) {
        this.mood = 'chase';
        this.shoutTimer = 1.2;
      }
      return;
    }
    if (turkeyHidden) {
      this.mood = 'search';
      this.searchTimer = 1.8;
      return;
    }
    // Chase: he gains when the gap is wide (long legs, strong coffee)
    // and eases off when he is right behind the bird, so a clean run
    // holds him at arm's length instead of rubber-banding.
    let closing = 0;
    if (this.gap > 70) closing = 7;
    else if (this.gap > 40) closing = 3.5;
    else if (this.gap > 22) closing = 1.2;
    else closing = -1.5;
    if (this.mood === 'corner') closing += 2.5;
    this.gap = Math.max(0, Math.min(FARMER_FAR_GAP, this.gap - closing * dt));
    if (this.gap < 20 && this.mood !== 'corner') {
      this.mood = 'corner';
      this.shoutTimer = 1.4;
    } else if (this.gap > 34 && this.mood === 'corner') {
      this.mood = 'chase';
    }
  }

  draw(ctx) {
    const x = this.screenX;
    if (x < -160) return;
    const bob = Math.sin(this.runCycle * 2) * 2;
    const searching = this.mood === 'search';
    const legSwing = searching ? 0 : Math.sin(this.runCycle * 2) * 16;
    ctx.save();
    ctx.translate(x, GROUND_Y + bob);

    // Legs: blue overalls, mid-stride.
    ctx.strokeStyle = '#33507e';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -78);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -78);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Torso: red plaid shirt under overall straps.
    ctx.fillStyle = '#b03a2e';
    ctx.beginPath();
    ctx.roundRect(-24, -138, 48, 64, 10);
    ctx.fill();
    ctx.strokeStyle = '#7e2a20';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, -118);
    ctx.lineTo(24, -118);
    ctx.moveTo(-24, -98);
    ctx.lineTo(24, -98);
    ctx.moveTo(-6, -138);
    ctx.lineTo(-6, -74);
    ctx.moveTo(10, -138);
    ctx.lineTo(10, -74);
    ctx.stroke();
    ctx.fillStyle = '#33507e';
    ctx.fillRect(-18, -136, 7, 40);
    ctx.fillRect(11, -136, 7, 40);

    // Arms: one pumping, one gripping the pitchfork.
    ctx.strokeStyle = '#b03a2e';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-20, -128);
    ctx.lineTo(-34, -104 + (searching ? 0 : legSwing * 0.5));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, -128);
    ctx.lineTo(36, -112);
    ctx.stroke();

    // Pitchfork, held high and glinting.
    ctx.save();
    ctx.translate(38, -112);
    ctx.rotate(searching ? 0.15 : -0.25 + Math.sin(this.runCycle * 2) * 0.06);
    ctx.strokeStyle = '#8a6a3b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -96);
    ctx.stroke();
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 3;
    for (const offset of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.moveTo(offset, -96);
      ctx.lineTo(offset, -116);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-12, -96);
    ctx.lineTo(12, -96);
    ctx.stroke();
    ctx.restore();

    // Head: round, red-cheeked, moustached, determined.
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath();
    ctx.arc(0, -158, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0705f';
    ctx.beginPath();
    ctx.arc(-10, -152, 5, 0, Math.PI * 2);
    ctx.arc(10, -152, 5, 0, Math.PI * 2);
    ctx.fill();
    // Moustache.
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath();
    ctx.ellipse(0, -150, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eyes: narrowed when cornering, scanning when searching.
    ctx.fillStyle = '#1c1c1c';
    const eyeShift = searching ? Math.sin(this.runCycle) * 2 : 2;
    ctx.beginPath();
    ctx.arc(-7 + eyeShift, -163, 2.5, 0, Math.PI * 2);
    ctx.arc(7 + eyeShift, -163, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#e3c25a';
    ctx.beginPath();
    ctx.ellipse(0, -172, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -178, 18, 12, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(-18, -180, 36, 5);
    ctx.restore();

    // Speech: a shout bubble when he corners, a question when he searches.
    if (this.shoutTimer > 0 && this.mood === 'corner') {
      this.drawShout(ctx, x, 'COME BACK HERE!');
    } else if (this.mood === 'search') {
      this.drawShout(ctx, x, 'WHERE DID IT GO?!');
    }
  }

  drawShout(ctx, x, text) {
    ctx.save();
    ctx.font = 'bold 20px Georgia, serif';
    const width = ctx.measureText(text).width + 24;
    const bubbleX = Math.min(Math.max(x - width / 2, 12), 1280 - width - 12);
    const bubbleY = GROUND_Y - 252;
    ctx.fillStyle = '#fff8e7';
    ctx.strokeStyle = '#2b1a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bubbleX, bubbleY, width, 34, 10);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bubbleX + width / 2 - 8, bubbleY + 34);
    ctx.lineTo(x + 6, GROUND_Y - 196);
    ctx.lineTo(bubbleX + width / 2 + 8, bubbleY + 34);
    ctx.closePath();
    ctx.fillStyle = '#fff8e7';
    ctx.fill();
    ctx.fillStyle = '#7a1f14';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bubbleX + width / 2, bubbleY + 18);
    ctx.restore();
  }
}
