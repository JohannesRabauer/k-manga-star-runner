export class InputManager {
  private callbacks: ((action: string) => void)[] = [];
  private startX = 0;
  private startY = 0;
  private startTime = 0;

  constructor(canvas: HTMLElement) {
    canvas.style.touchAction = 'none';

    canvas.addEventListener('pointerdown', (e) => {
      this.startX = e.clientX;
      this.startY = e.clientY;
      this.startTime = performance.now();
    });

    canvas.addEventListener('pointerup', (e) => {
      const dx = e.clientX - this.startX;
      const dy = e.clientY - this.startY;
      const dt = performance.now() - this.startTime;
      if (dt > 300) return;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      if (absDx < 30 && absDy < 30) return;
      if (absDx > absDy) {
        this.emit(dx > 0 ? 'right' : 'left');
      } else {
        this.emit(dy < 0 ? 'jump' : 'slide');
      }
    });

    window.addEventListener('keydown', (e) => {
      switch (e.code) {
        case 'ArrowLeft': case 'KeyA': this.emit('left'); break;
        case 'ArrowRight': case 'KeyD': this.emit('right'); break;
        case 'ArrowUp': case 'KeyW': case 'Space': this.emit('jump'); break;
        case 'ArrowDown': case 'KeyS': this.emit('slide'); break;
      }
    });
  }

  onAction(callback: (action: string) => void) {
    this.callbacks.push(callback);
  }

  private emit(action: string) {
    this.callbacks.forEach((cb) => cb(action));
  }
}
