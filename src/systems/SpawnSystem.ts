import { ObstaclePool, ObstacleType } from '../entities/Obstacle';
import { StarPool } from '../entities/Star';

const LANES = [-2, 0, 2];
const OBSTACLE_TYPES: ObstacleType[] = ['wall_low', 'wall_high', 'barrier_low', 'gap'];
const SPAWN_Z = 60;

export class SpawnSystem {
  private distSinceObstacle = 0;
  private distSinceStar = 0;

  constructor(
    private obstacles: ObstaclePool,
    private stars: StarPool,
  ) {}

  update(delta: number, speed: number, difficulty: number): void {
    const moved = speed * delta;
    this.distSinceObstacle += moved;
    this.distSinceStar += moved;

    const obstacleInterval = Math.max(10, 20 - difficulty * 2);

    if (this.distSinceObstacle >= obstacleInterval) {
      this.distSinceObstacle = 0;
      this.spawnObstacle(difficulty);
    }

    if (this.distSinceStar >= 6) {
      this.distSinceStar = 0;
      this.spawnStarRow(difficulty);
    }
  }

  private spawnObstacle(difficulty: number): void {
    // Pick 1-2 lanes but never all 3
    const count = difficulty > 3 ? Math.min(2, 1 + Math.floor(Math.random() * 2)) : 1;
    const usedLanes = new Set<number>();

    for (let i = 0; i < count; i++) {
      let lane: number;
      do { lane = Math.floor(Math.random() * 3); } while (usedLanes.has(lane));
      usedLanes.add(lane);

      const type = OBSTACLE_TYPES[Math.floor(Math.random() * OBSTACLE_TYPES.length)];
      this.obstacles.spawn(type, LANES[lane], SPAWN_Z);
    }
  }

  private spawnStarRow(difficulty: number): void {
    const lane = Math.floor(Math.random() * 3);
    const isGolden = Math.random() < 0.05 + difficulty * 0.01;
    const count = isGolden ? 1 : 3;

    for (let i = 0; i < count; i++) {
      this.stars.spawn(
        isGolden ? 'golden' : 'normal',
        LANES[lane],
        1,
        SPAWN_Z + i * 2,
      );
    }
  }

  reset(): void {
    this.distSinceObstacle = 0;
    this.distSinceStar = 0;
  }
}
