export class InputManager {
  constructor() {
    this.onFlip = null;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
  }

  attach(canvas) {
    window.addEventListener('keydown', this.handleKeyDown);
    canvas.addEventListener('pointerdown', this.handlePointerDown);
  }

  detach(canvas) {
    window.removeEventListener('keydown', this.handleKeyDown);
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
  }

  handleKeyDown(event) {
    if (event.code === 'Space') {
      event.preventDefault();
      this.triggerFlip();
    }
  }

  handlePointerDown() {
    this.triggerFlip();
  }

  triggerFlip() {
    if (typeof this.onFlip === 'function') {
      this.onFlip();
    }
  }
}

