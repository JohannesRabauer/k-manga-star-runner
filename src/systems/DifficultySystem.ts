const BASE_SPEED = 8;
const SPEED_INCREMENT = 0.5;
const INCREMENT_INTERVAL = 10;
const MAX_SPEED = 25;

export class DifficultySystem {
  private elapsed = 0;

  update(delta: number): void {
    this.elapsed += delta;
  }

  getSpeed(): number {
    const increments = Math.floor(this.elapsed / INCREMENT_INTERVAL);
    return Math.min(BASE_SPEED + increments * SPEED_INCREMENT, MAX_SPEED);
  }

  getSpawnRate(): number {
    return BASE_SPEED / this.getSpeed();
  }

  reset(): void {
    this.elapsed = 0;
  }
}
