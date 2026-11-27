// The turkey: a plump runaway with a fan tail, a red wattle and two very
// busy legs. Physics live here (gravity, jumping, dashing, hiding), and so
// does every line of the bird itself, drawn with plain canvas shapes so
// the game needs no image files at all.

export const GROUND_Y = 600;
export const TURKEY_X = 300;

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.y = GROUND_Y;
    this.velocityY = 0;
    this.onGround = true;
    this.runCycle = 0;
    this.hidden = false;
    this.hideTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.invulnerableTimer = 0;
    this.squash = 0;
    this.blinkTimer = 0;
  }

  get airborne() {
    return !this.onGround;
  }

  get dashing() {
    return this.dashTimer > 0;
  }

  get hiding() {
    return this.hidden;
  }

  jump() {
    if (!this.onGround || this.hidden) return false;
    this.velocityY = -920;
    this.onGround = false;
    this.squash = -0.25;
    return true;
  }

  startHide() {
    if (!this.onGround || this.hidden) return false;
    this.hidden = true;
    this.hideTimer = 1.6;
    return true;
  }

  startDash() {
    if (this.dashCooldown > 0 || this.hidden) return false;
    this.dashTimer = 0.7;
    this.dashCooldown = 2.5;
    return true;
  }

  hurt() {
    this.invulnerableTimer = 1.4;
    this.blinkTimer = 0;
  }

  update(dt, speed) {
    this.runCycle += dt * (this.dashing ? 26 : 14) * (speed / 260);
    if (this.squash < 0) this.squash = Math.min(0, this.squash + dt * 1.4);
    if (this.dashTimer > 0) this.dashTimer -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= dt;
      this.blinkTimer += dt;
    }
    if (this.hidden) {
      this.hideTimer -= dt;
      if (this.hideTimer <= 0) this.hidden = false;
    }
    if (!this.onGround) {
      this.velocityY += 2500 * dt;
      this.y += this.velocityY * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.velocityY = 0;
        this.onGround = true;
        this.squash = 0.22;
      }
    } else if (this.squash > 0) {
      this.squash = Math.max(0, this.squash - dt * 1.2);
    }
  }

  // The bird is drawn facing right, mid-stride, with its tail fanned
  // behind it. When hidden it crouches low and the hay (drawn by the
  // level) covers it.
  draw(ctx) {
    if (this.invulnerableTimer > 0 && Math.floor(this.blinkTimer * 14) % 2 === 0) return;
    const bob = this.onGround ? Math.sin(this.runCycle * 2) * 3 : 0;
    const stretch = 1 + this.squash;
    const squashY = 1 - this.squash * 0.7;
    ctx.save();
    ctx.translate(TURKEY_X, this.y + bob);
    ctx.scale(stretch, squashY);
    if (this.hidden) {
      ctx.scale(1.15, 0.62);
      ctx.translate(0, 26);
    }

    const legSwing = this.onGround ? Math.sin(this.runCycle * 2) * 14 : 10;
    // Legs.
    ctx.strokeStyle = '#e8862e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -34);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Tail fan: five feathers fanning up and back.
    const featherColors = ['#b3402a', '#e07b39', '#c85a2e', '#8f5a2b', '#e07b39'];
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI * (0.72 + i * 0.14);
      const length = 62 - Math.abs(i - 2) * 8;
      ctx.save();
      ctx.translate(-26, -58);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillStyle = featherColors[i];
      ctx.beginPath();
      ctx.ellipse(0, -length / 2, 11, length / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4e3c2';
      ctx.beginPath();
      ctx.ellipse(0, -length + 8, 5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body: a plump brown oval with a lighter belly.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, -52, 42, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a4713a';
    ctx.beginPath();
    ctx.ellipse(6, -44, 28, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing, flapping gently with the run.
    const flap = this.onGround ? Math.sin(this.runCycle * 2) * 0.25 : -0.5;
    ctx.save();
    ctx.translate(-4, -56);
    ctx.rotate(flap);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(-8, 0, 26, 13, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a30';
    ctx.beginPath();
    ctx.ellipse(-10, 2, 18, 8, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Neck and head.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(30, -92, 11, 22, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath();
    ctx.arc(36, -112, 15, 0, Math.PI * 2);
    ctx.fill();
    // Wattle and snood.
    ctx.fillStyle = '#d23b2e';
    ctx.beginPath();
    ctx.ellipse(40, -100, 5, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(34, -124, 3, 7, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(46, -114);
    ctx.lineTo(60, -110);
    ctx.lineTo(46, -106);
    ctx.closePath();
    ctx.fill();
    // Eye: wide and worried, as it should be.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(40, -116, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(42, -116, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
