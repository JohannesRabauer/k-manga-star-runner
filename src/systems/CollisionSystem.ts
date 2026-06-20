import { AABB } from '../entities/Obstacle';
import { ObstaclePool } from '../entities/Obstacle';
import { Star, StarPool } from '../entities/Star';

export interface CollisionResult {
  hitObstacle: boolean;
  collectedStars: Star[];
}

function aabbOverlap(a: AABB, b: AABB): boolean {
  return (
    a.min.x <= b.max.x && a.max.x >= b.min.x &&
    a.min.y <= b.max.y && a.max.y >= b.min.y &&
    a.min.z <= b.max.z && a.max.z >= b.min.z
  );
}

export class CollisionSystem {
  constructor(
    private obstacles: ObstaclePool,
    private stars: StarPool,
  ) {}

  check(playerCollider: AABB): CollisionResult {
    let hitObstacle = false;
    const collectedStars: Star[] = [];

    for (const o of this.obstacles.obstacles) {
      if (!o.active) continue;
      if (aabbOverlap(playerCollider, o.getCollider())) {
        hitObstacle = true;
        break;
      }
    }

    for (const s of this.stars.stars) {
      if (!s.active) continue;
      if (aabbOverlap(playerCollider, s.getCollider())) {
        collectedStars.push(s);
        s.deactivate();
      }
    }

    return { hitObstacle, collectedStars };
  }
}
