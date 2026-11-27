// Keyboard and pointer state for Gobble Dash. Keys are tracked by their
// physical code so WASD and the arrows both work, and every press is also
// remembered as an edge ("just pressed") so menus can react once per tap.
// Pointer taps on the canvas are converted into logical 1280x720
// coordinates for the buttons the game draws itself.

export class Controls {
  constructor(canvas) {
    this.canvas = canvas;
    this.down = new Set();
    this.pressed = new Set();
    this.pointer = { x: 0, y: 0, tapped: false, down: false };
    this.onFirstGesture = null;

    window.addEventListener('keydown', (event) => {
      const gameKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Enter', 'KeyR', 'KeyP', 'KeyM', 'ShiftLeft', 'ShiftRight'];
      if (gameKeys.includes(event.code)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.code);
      this.down.add(event.code);
      if (this.onFirstGesture) this.onFirstGesture();
    });
    window.addEventListener('keyup', (event) => {
      this.down.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.down.clear();
    });

    const toLogical = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height),
      };
    };
    canvas.addEventListener('pointerdown', (event) => {
      const point = toLogical(event.clientX, event.clientY);
      this.pointer.x = point.x;
      this.pointer.y = point.y;
      this.pointer.down = true;
      this.pointer.tapped = true;
      if (this.onFirstGesture) this.onFirstGesture();
    });
    window.addEventListener('pointerup', () => {
      this.pointer.down = false;
    });
  }

  held(...codes) {
    return codes.some((code) => this.down.has(code));
  }

  justPressed(...codes) {
    return codes.some((code) => this.pressed.has(code));
  }

  // Consume the tap so one click never triggers two buttons.
  takeTap() {
    if (!this.pointer.tapped) return null;
    this.pointer.tapped = false;
    return { x: this.pointer.x, y: this.pointer.y };
  }

  endFrame() {
    this.pressed.clear();
    this.pointer.tapped = false;
  }
}

// A rectangle button drawn on the canvas. Returns true when the tap (or
// the Enter key while the button is focused by order) hits it.
export function buttonHit(button, tap) {
  if (!tap) return false;
  return tap.x >= button.x && tap.x <= button.x + button.w && tap.y >= button.y && tap.y <= button.y + button.h;
}
