// Gobble Dash — The Great Turkey Escape. The game loop, the state machine
// (title, run, paused, caught, escaped), collisions, scoring and the menu
// buttons. The turkey runs on its own; the player jumps, hides and dashes.
// The farmer closes in whenever the turkey stumbles, and the run ends
// either caught by the farmer or escaped past 1,500 metres.
//
// Screenshots: open the page with ?shot=title, ?shot=farm,
// ?shot=kitchen, ?shot=escaped or ?shot=caught (and ?seed=N) and the game
// composes that exact scene from its own world and draws one frozen
// frame — the same code the player sees, posed for the camera.

import { Controls, buttonHit } from './input.js';
import { SoundBoard } from './audio.js';
import { Turkey, GROUND_Y, TURKEY_X } from './turkey.js';
import { Farmer } from './farmer.js';
import { Level, STAGE_FARM_END, ESCAPE_DISTANCE, PX_PER_METRE } from './level.js';
import {
  drawSky,
  drawSunAndClouds,
  drawFarmGround,
  drawKitchenFloor,
  drawKitchenWall,
  drawProp,
  drawFence,
  drawHayBale,
  drawMud,
  drawOven,
  drawBurner,
  drawKnife,
  drawCorn,
  drawHayCover,
  drawHud,
} from './draw.js';

const VIEW_W = 1280;
const VIEW_H = 720;

const TITLE_BUTTON = { x: 490, y: 560, w: 300, h: 64 };
const AGAIN_BUTTON = { x: 490, y: 580, w: 300, h: 64 };

export class Game {
  constructor(canvas, announcer) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.announcer = announcer;
    this.controls = new Controls(canvas);
    this.sound = new SoundBoard();
    this.controls.onFirstGesture = () => this.sound.unlock();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.level = new Level(20261127);
    this.state = 'title';
    this.time = 0;
    this.score = 0;
    this.cornScore = 0;
    this.cornCount = 0;
    this.lives = 3;
    this.bestScore = 0;
    this.slowTimer = 0;
    this.shakeTimer = 0;
    this.banner = null;
    this.floaters = [];
    this.endReason = '';
    this.endBackdrop = null;
    this.shotMode = null;
    this.lastTimestamp = 0;
    this.announced = '';
    // Fill the opening stretch of the world so the title screen already
    // shows the farmyard, and park the farmer where the player can see him.
    this.level.spawnAhead();
    this.level.spawnProps();
    this.farmer.gap = 30;
  }

  announce(text) {
    if (this.announced === text) return;
    this.announced = text;
    if (this.announcer) this.announcer.textContent = text;
  }

  startRun() {
    this.turkey.reset();
    this.farmer.reset();
    this.level.reset(20261127 + Math.floor(Math.random() * 100000));
    this.score = 0;
    this.cornScore = 0;
    this.cornCount = 0;
    this.lives = 3;
    this.slowTimer = 0;
    this.banner = null;
    this.floaters = [];
    this.state = 'play';
    this.sound.startMusic('farm');
    this.announce('Run! Jump the fences, grab the corn, and do not let the farmer catch you.');
  }

  endRun(escaped, reason) {
    this.state = escaped ? 'escaped' : 'caught';
    this.endReason = reason;
    if (escaped) {
      this.score += 500;
      this.sound.win();
    } else {
      this.sound.lose();
    }
    this.sound.stopMusic();
    this.bestScore = Math.max(this.bestScore, this.score);
    this.announce(escaped ? `You escaped! Final score ${this.score}.` : `Caught! ${reason} Final score ${this.score}.`);
  }

  // Compose a frozen scene for a screenshot. Every shot is the real game
  // state with the world posed at a chosen distance.
  setupShot(kind, seed) {
    this.shotMode = kind;
    this.level.reset(seed);
    this.turkey.reset();
    this.farmer.reset();
    this.lives = 3;
    this.cornCount = 12;
    this.cornScore = 240;
    if (kind === 'title') {
      this.state = 'title';
      this.score = 0;
      this.farmer.gap = 30;
      return;
    }
    if (kind === 'farm') {
      this.state = 'play';
      this.poseWorld(180, { farmerGap: 14, turkeyAir: 130, fenceAhead: 360, cornAhead: true });
      this.score = 486;
      return;
    }
    if (kind === 'kitchen') {
      this.state = 'play';
      this.poseWorld(960, { farmerGap: 22, turkeyAir: 0, ovenAhead: 430, knifeAhead: 300, burnerAhead: 720 });
      this.score = 2140;
      this.cornCount = 31;
      this.cornScore = 620;
      return;
    }
    if (kind === 'escaped') {
      this.state = 'escaped';
      this.score = 3420;
      this.cornCount = 34;
      this.cornScore = 700;
      this.poseWorld(1500, {});
      this.endBackdrop = 'farm';
      this.endReason = 'You outran the farmer, slipped out of the kitchen and vanished into the autumn woods.';
      return;
    }
    if (kind === 'caught') {
      this.state = 'caught';
      this.score = 1180;
      this.cornCount = 18;
      this.cornScore = 360;
      this.poseWorld(420, {});
      this.endBackdrop = 'farm';
      this.endReason = 'The farmer grabbed you by the tail feathers, two steps from the kitchen door.';
      return;
    }
    this.state = 'title';
  }

  poseWorld(distanceMetres, pose) {
    const level = this.level;
    level.scrollPx = distanceMetres * PX_PER_METRE;
    level.nextSpawnPx = level.scrollPx + 200;
    level.spawnPropPx = level.scrollPx;
    level.spawnAhead();
    level.spawnProps();
    if (pose.farmerGap !== undefined) level && (this.farmer.gap = pose.farmerGap);
    if (pose.turkeyAir) {
      this.turkey.y = GROUND_Y - pose.turkeyAir;
      this.turkey.velocityY = -260;
      this.turkey.onGround = false;
    }
    if (pose.fenceAhead !== undefined) {
      level.obstacles.push({ kind: 'fence', worldX: level.scrollPx + pose.fenceAhead, w: 26, h: 62 });
    }
    if (pose.cornAhead) {
      level.addCornArc(level.scrollPx + 420);
    }
    if (pose.ovenAhead !== undefined) {
      level.obstacles.push({ kind: 'oven', worldX: level.scrollPx + pose.ovenAhead, w: 150, h: 108, hot: true });
    }
    if (pose.knifeAhead !== undefined) {
      level.dropKnife(level.scrollPx + pose.knifeAhead);
      const knife = level.knives[level.knives.length - 1];
      knife.timer = 0.8;
    }
    if (pose.burnerAhead !== undefined) {
      level.obstacles.push({ kind: 'burner', worldX: level.scrollPx + pose.burnerAhead, w: 140, h: 26, hot: true });
    }
  }

  update(dt) {
    if (this.state !== 'play') return;
    const level = this.level;
    const turkey = this.turkey;
    const speedMultiplier = (turkey.dashing ? 1.7 : 1) * (this.slowTimer > 0 ? 0.55 : 1);
    level.advance(dt, speedMultiplier);
    turkey.update(dt, level.speed * speedMultiplier);
    this.farmer.update(dt, level.speed, turkey.hidden);
    if (this.slowTimer > 0) this.slowTimer -= dt;
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.banner && this.banner.timer > 0) this.banner.timer -= dt;
    for (const floater of this.floaters) floater.timer -= dt;
    this.floaters = this.floaters.filter((f) => f.timer > 0);

    // Stage crossing: the kitchen door, with a banner and tenser music.
    if (level.stage === 'kitchen' && this.sound.mode !== 'kitchen') {
      this.sound.mode = 'kitchen';
      this.banner = { text: 'INTO THE KITCHEN — DODGE THE OVEN!', timer: 2.4 };
      this.sound.sizzle();
    }

    this.score = Math.floor(level.distance) * 2 + this.cornScore;
    this.collectCorn();
    this.checkObstacles();
    this.checkKnives();

    if (this.farmer.dangerouslyClose && !turkey.hidden) {
      if (Math.floor(this.time * 2) !== Math.floor((this.time - dt) * 2)) this.sound.alarm();
    }
    if (this.farmer.caughtTurkey) {
      this.endRun(false, 'The farmer caught up and grabbed you by the tail feathers.');
      return;
    }
    if (level.distance >= ESCAPE_DISTANCE) {
      this.endRun(true, '');
    }
  }

  collectCorn() {
    const turkey = this.turkey;
    for (const corn of this.level.corns) {
      if (corn.taken) continue;
      const sx = this.level.screenX(corn.worldX);
      const dx = sx - TURKEY_X;
      const dy = corn.y - (turkey.y - 60);
      if (Math.abs(dx) < 52 && Math.abs(dy) < 78) {
        corn.taken = true;
        this.cornCount += 1;
        this.cornScore += corn.golden ? 50 : 10;
        this.farmer.rewardCorn();
        this.sound.pickup(corn.golden);
        this.floaters.push({ text: corn.golden ? '+50 GOLDEN CORN!' : '+10', x: sx, y: corn.y - 30, timer: 0.9 });
      }
    }
  }

  checkObstacles() {
    const turkey = this.turkey;
    const feet = turkey.y;
    const head = turkey.y - (turkey.hidden ? 70 : 128);
    for (const obstacle of this.level.obstacles) {
      const sx = this.level.screenX(obstacle.worldX);
      if (sx + obstacle.w < TURKEY_X - 36 || sx > TURKEY_X + 36) continue;
      if (obstacle.kind === 'mud') {
        if (turkey.onGround && !obstacle.hit) {
          obstacle.hit = true;
          this.slowTimer = Math.max(this.slowTimer, 0.7);
          this.farmer.stumbleCost();
          this.floaters.push({ text: 'STUCK IN THE MUD!', x: TURKEY_X, y: GROUND_Y - 170, timer: 1 });
        }
        continue;
      }
      const top = GROUND_Y - obstacle.h;
      const cleared = feet < top + 18;
      if (cleared) continue;
      if (obstacle.hit || turkey.invulnerableTimer > 0) continue;
      obstacle.hit = true;
      if (obstacle.hot) {
        this.hurt('burned');
      } else {
        this.stumble(obstacle.kind);
      }
    }
  }

  checkKnives() {
    const turkey = this.turkey;
    const feet = turkey.y;
    const head = turkey.y - (turkey.hidden ? 70 : 128);
    for (const knife of this.level.knives) {
      if (knife.state === 'hanging') continue;
      const sx = this.level.screenX(knife.worldX);
      if (sx < TURKEY_X - 40 || sx > TURKEY_X + 40) continue;
      const bladeTop = knife.y - 22;
      const bladeBottom = knife.y + 58;
      if (bladeBottom < head || bladeTop > feet) continue;
      if (turkey.invulnerableTimer > 0) continue;
      this.hurt('knife');
      break;
    }
  }

  stumble(kind) {
    this.farmer.stumbleCost();
    this.slowTimer = Math.max(this.slowTimer, 0.7);
    this.shakeTimer = 0.25;
    this.sound.thud();
    this.floaters.push({ text: kind === 'bale' ? 'OUCH — HAY BALE!' : 'TRIPPED ON THE FENCE!', x: TURKEY_X, y: GROUND_Y - 180, timer: 1 });
  }

  hurt(cause) {
    if (this.turkey.invulnerableTimer > 0) return;
    this.lives -= 1;
    this.turkey.hurt();
    this.farmer.hazardCost();
    this.shakeTimer = 0.4;
    this.sound.hurt();
    if (cause === 'burned') this.sound.sizzle();
    this.floaters.push({ text: cause === 'burned' ? 'BURNED! -1 LIFE' : 'SLICED! -1 LIFE', x: TURKEY_X, y: GROUND_Y - 190, timer: 1.1 });
    if (this.lives <= 0) {
      this.endRun(false, 'Dazed and out of lives, the farmer scoops you up for Thanksgiving dinner.');
    }
  }

  handleInput() {
    const controls = this.controls;
    const tap = controls.takeTap();
    if (controls.justPressed('KeyM')) {
      const muted = this.sound.toggleMute();
      this.floaters.push({ text: muted ? 'MUTED' : 'SOUND ON', x: 640, y: 120, timer: 0.8 });
    }
    if (this.state === 'title') {
      if (controls.justPressed('Enter', 'Space') || (tap && buttonHit(TITLE_BUTTON, tap))) {
        this.sound.unlock();
        this.sound.gobble();
        this.startRun();
      }
      return;
    }
    if (this.state === 'play') {
      if (controls.justPressed('KeyP')) {
        this.state = 'paused';
        this.announce('Paused.');
        return;
      }
      if (controls.justPressed('Space', 'ArrowUp', 'KeyW') || tap) {
        if (this.turkey.jump()) this.sound.hop();
      }
      if (controls.justPressed('ArrowDown', 'KeyS')) {
        const hay = this.level.nearestHaystackScreenX();
        if (hay !== null && this.turkey.startHide()) {
          this.farmer.rewardHide();
          this.cornScore += 25;
          this.sound.hideRustle();
          this.floaters.push({ text: 'HIDDEN! +25', x: TURKEY_X, y: GROUND_Y - 180, timer: 1.1 });
        }
      }
      if (controls.justPressed('ShiftLeft', 'ShiftRight')) {
        if (this.turkey.startDash()) {
          this.farmer.rewardDash();
          this.sound.dash();
          this.floaters.push({ text: 'DASH!', x: TURKEY_X, y: GROUND_Y - 180, timer: 0.7 });
        }
      }
      return;
    }
    if (this.state === 'paused') {
      if (controls.justPressed('KeyP', 'Enter', 'Space')) this.state = 'play';
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      if (controls.justPressed('KeyR', 'Enter', 'Space') || (tap && buttonHit(AGAIN_BUTTON, tap))) {
        this.sound.gobble();
        this.startRun();
      }
    }
  }

  frame(timestamp) {
    const dt = this.shotMode ? 0 : Math.min(0.033, (timestamp - this.lastTimestamp) / 1000 || 0.016);
    this.lastTimestamp = timestamp;
    if (!this.shotMode) this.time += dt;
    this.handleInput();
    this.update(dt);
    this.render();
    this.controls.endFrame();
    requestAnimationFrame((next) => this.frame(next));
  }

  start() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    const seed = Number(params.get('seed') || '20261127');
    if (shot) this.setupShot(shot, seed);
    requestAnimationFrame((first) => this.frame(first));
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }
    const stage = this.state === 'title' ? 'farm' : this.level.stage;
    if (this.state === 'caught' || this.state === 'escaped') {
      this.renderEndBackdrop(ctx, this.endBackdrop || stage);
    } else {
      drawSky(ctx, this.time, stage);
      if (stage === 'farm') {
        drawSunAndClouds(ctx, this.time, this.level.scrollPx);
      } else {
        drawKitchenWall(ctx, this.level.scrollPx, this.time);
        drawKitchenFloor(ctx, this.level.scrollPx, this.time);
      }
      for (const prop of this.level.props) {
        const sx = this.level.screenX(prop.worldX) + prop.jitter;
        if (sx > -200 && sx < 1480) drawProp(ctx, prop, sx, this.time);
      }
      if (stage === 'farm') drawFarmGround(ctx, this.level.scrollPx);
      this.renderWorld(ctx, stage);
      this.farmer.draw(ctx);
      this.turkey.draw(ctx);
      if (this.turkey.hidden) drawHayCover(ctx, TURKEY_X, this.time);
      this.renderFloaters(ctx);
      if (this.state === 'play' || this.state === 'paused') {
        drawHud(ctx, {
          score: this.score,
          distance: this.level.distance,
          goal: ESCAPE_DISTANCE,
          lives: this.lives,
          corn: this.cornCount,
          stage,
          farmerGap: Math.round(this.farmer.gap),
          dashReady: this.turkey.dashCooldown <= 0,
        });
        this.renderHintStrip(ctx);
      }
      if (this.banner && this.banner.timer > 0) this.renderBanner(ctx);
    }
    if (this.state === 'title') this.renderTitle(ctx);
    if (this.state === 'paused') this.renderPaused(ctx);
    if (this.state === 'caught' || this.state === 'escaped') this.renderEnd(ctx);
    ctx.restore();
  }

  renderWorld(ctx, stage) {
    for (const obstacle of this.level.obstacles) {
      const sx = this.level.screenX(obstacle.worldX);
      if (sx < -200 || sx > 1480) continue;
      if (obstacle.kind === 'fence') drawFence(ctx, sx, obstacle.w, obstacle.h);
      else if (obstacle.kind === 'bale') drawHayBale(ctx, sx, obstacle.w, obstacle.h, this.time);
      else if (obstacle.kind === 'mud') drawMud(ctx, sx, obstacle.w);
      else if (obstacle.kind === 'oven') drawOven(ctx, sx, obstacle.w, obstacle.h, this.time);
      else if (obstacle.kind === 'burner') drawBurner(ctx, sx, obstacle.w, this.time);
    }
    for (const corn of this.level.corns) {
      if (corn.taken) continue;
      const sx = this.level.screenX(corn.worldX);
      if (sx < -60 || sx > 1340) continue;
      drawCorn(ctx, corn, sx, this.time);
    }
    for (const knife of this.level.knives) {
      const sx = this.level.screenX(knife.worldX);
      if (sx < -60 || sx > 1340) continue;
      drawKnife(ctx, knife, sx);
    }
  }

  renderFloaters(ctx) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const floater of this.floaters) {
      const alpha = Math.max(0, Math.min(1, floater.timer));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillStyle = '#fff8e7';
      ctx.strokeStyle = '#2b1a12';
      ctx.lineWidth = 4;
      ctx.strokeText(floater.text, floater.x, floater.y - (0.9 - floater.timer) * 30);
      ctx.fillText(floater.text, floater.x, floater.y - (0.9 - floater.timer) * 30);
      ctx.restore();
    }
  }

  renderHintStrip(ctx) {
    ctx.fillStyle = 'rgba(43, 26, 18, 0.6)';
    ctx.beginPath();
    ctx.roundRect(10, 682, 560, 28, 8);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const dash = this.turkey.dashCooldown > 0 ? 'Dash recharging' : 'Dash ready (Shift)';
    ctx.fillText(`Space / click: jump    Down: hide in hay    ${dash}    P: pause    M: mute`, 22, 697);
  }

  renderBanner(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.banner.timer);
    ctx.fillStyle = 'rgba(43, 26, 18, 0.85)';
    ctx.beginPath();
    ctx.roundRect(340, 110, 600, 58, 12);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.banner.text, 640, 140);
    ctx.restore();
  }

  renderTitle(ctx) {
    ctx.fillStyle = 'rgba(43, 26, 18, 0.28)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 84px Georgia, serif';
    ctx.strokeStyle = '#2b1a12';
    ctx.lineWidth = 10;
    ctx.strokeText('GOBBLE DASH', 640, 150);
    ctx.fillText('GOBBLE DASH', 640, 150);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'italic bold 30px Georgia, serif';
    ctx.fillText('The Great Turkey Escape', 640, 214);
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', 640, 262);
    ctx.fillText('Outrun him from the farmyard to the kitchen — and out the door.', 640, 292);
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    const lines = [
      'SPACE or CLICK — jump the fences and the oven',
      'DOWN / S — hide in a haystack when the farmer closes in',
      'SHIFT — dash for a burst of speed',
      'Grab corn for points. Three lives. 1,500 metres to freedom.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 640, 350 + i * 30));
    drawMenuButton(ctx, TITLE_BUTTON, 'PLAY — START THE RUN');
    ctx.fillStyle = 'rgba(255, 248, 231, 0.8)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Best score this session: ' + this.bestScore, 640, 660);
  }

  renderPaused(ctx) {
    ctx.fillStyle = 'rgba(43, 26, 18, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PAUSED', 640, 320);
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Press P to keep running. The farmer is catching his breath too.', 640, 380);
  }

  renderEndBackdrop(ctx, stage) {
    drawSky(ctx, this.time, stage);
    if (stage === 'farm') {
      drawSunAndClouds(ctx, this.time, this.level.scrollPx);
      drawFarmGround(ctx, this.level.scrollPx);
    } else {
      drawKitchenFloor(ctx, this.level.scrollPx, this.time);
    }
    ctx.fillStyle = 'rgba(43, 26, 18, 0.35)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  renderEnd(ctx) {
    const escaped = this.state === 'escaped';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = escaped ? '#7ec850' : '#ff5a2e';
    ctx.font = 'bold 76px Georgia, serif';
    ctx.strokeStyle = '#2b1a12';
    ctx.lineWidth = 10;
    ctx.strokeText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 150);
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 150);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'italic 26px Georgia, serif';
    const headline = escaped
      ? 'You made it! No Thanksgiving dinner today.'
      : 'Thanksgiving dinner it is… unless you run again.';
    ctx.fillText(headline, 640, 216);
    ctx.font = '20px Georgia, serif';
    ctx.fillText(this.endReason, 640, 258);
    // Score card.
    ctx.fillStyle = 'rgba(255, 248, 231, 0.92)';
    ctx.beginPath();
    ctx.roundRect(440, 300, 400, 190, 14);
    ctx.fill();
    ctx.fillStyle = '#2b1a12';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('FINAL SCORE', 640, 326);
    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText(String(this.score), 640, 372);
    ctx.font = '19px Georgia, serif';
    ctx.fillText(`Distance ${Math.floor(this.level.distance)} m   ·   Corn ${this.cornCount}   ·   Lives left ${this.lives}`, 640, 424);
    ctx.fillText(`Best score this session: ${this.bestScore}`, 640, 456);
    drawMenuButton(ctx, AGAIN_BUTTON, 'PLAY AGAIN (R)');
    ctx.fillStyle = 'rgba(255, 248, 231, 0.8)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Tip: hide in the hay when the farmer gets close, and dash on the long straights.', 640, 668);
  }
}

function drawMenuButton(ctx, button, label) {
  ctx.fillStyle = '#c96a1e';
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.w, button.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#fff8e7';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, button.x + button.w / 2, button.y + button.h / 2 + 1);
}

// Boot: wire the canvas up and start the loop. The game object is left on
// window for play-testing hooks (state, score, distance, lives).
const canvas = document.getElementById('stage');
const announcer = document.getElementById('announcer');
const game = new Game(canvas, announcer);
window.__gobbleDash = game;
game.start();
