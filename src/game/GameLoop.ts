import type { Game } from './Game';

export class GameLoop {
  private game: Game;
  private rafId = 0;
  private lastTime = 0;
  private running = false;

  constructor(game: Game) {
    this.game = game;
  }

  start() {
    this.running = true;
    this.lastTime = performance.now();
    this.tick();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  pause() { this.running = false; }

  resume() {
    if (!this.running) {
      this.running = true;
      this.lastTime = performance.now();
      this.tick();
    }
  }

  private tick = () => {
    if (!this.running) return;
    const now = performance.now();
    const delta = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;
    this.game.update(delta);
    this.rafId = requestAnimationFrame(this.tick);
  };
}
