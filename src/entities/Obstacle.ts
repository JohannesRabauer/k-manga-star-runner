import * as THREE from 'three';

export type ObstacleType = 'wall_low' | 'wall_high' | 'barrier_low' | 'gap';

export interface AABB {
  min: THREE.Vector3;
  max: THREE.Vector3;
}

const CONFIG: Record<ObstacleType, { height: number; y: number; color: number }> = {
  wall_low: { height: 1, y: 0.5, color: 0xff3333 },
  wall_high: { height: 2.5, y: 1.25, color: 0xff8800 },
  barrier_low: { height: 0.6, y: 1.1, color: 0x9933ff },
  gap: { height: 1, y: 0.5, color: 0x664400 },
};

export class Obstacle {
  mesh: THREE.Mesh;
  active = false;
  type: ObstacleType = 'wall_low';

  private static geo = new THREE.BoxGeometry(1.5, 1, 1);
  private materials: Record<ObstacleType, THREE.MeshToonMaterial>;

  constructor() {
    this.materials = {
      wall_low: new THREE.MeshToonMaterial({ color: CONFIG.wall_low.color }),
      wall_high: new THREE.MeshToonMaterial({ color: CONFIG.wall_high.color }),
      barrier_low: new THREE.MeshToonMaterial({ color: CONFIG.barrier_low.color }),
      gap: new THREE.MeshToonMaterial({ color: CONFIG.gap.color }),
    };
    this.mesh = new THREE.Mesh(Obstacle.geo, this.materials.wall_low);
    this.mesh.castShadow = true;
    this.mesh.visible = false;
  }

  activate(type: ObstacleType, x: number, z: number): void {
    this.type = type;
    this.active = true;
    this.mesh.visible = true;
    const cfg = CONFIG[type];
    this.mesh.scale.set(1, cfg.height, 1);
    this.mesh.position.set(x, cfg.y, z);
    this.mesh.material = this.materials[type];
  }

  deactivate(): void {
    this.active = false;
    this.mesh.visible = false;
  }

  update(delta: number, speed: number): void {
    if (!this.active) return;
    this.mesh.position.z -= speed * delta;
    if (this.mesh.position.z < -40) this.deactivate();
  }

  getCollider(): AABB {
    const p = this.mesh.position;
    const cfg = CONFIG[this.type];
    const hw = 0.75, hd = 0.5, hh = cfg.height / 2;
    return {
      min: new THREE.Vector3(p.x - hw, cfg.y - hh, p.z - hd),
      max: new THREE.Vector3(p.x + hw, cfg.y + hh, p.z + hd),
    };
  }
}

export class ObstaclePool {
  obstacles: Obstacle[] = [];
  group = new THREE.Group();

  constructor(size = 10) {
    for (let i = 0; i < size; i++) {
      const o = new Obstacle();
      this.obstacles.push(o);
      this.group.add(o.mesh);
    }
  }

  spawn(type: ObstacleType, x: number, z: number): Obstacle | null {
    const o = this.obstacles.find(ob => !ob.active);
    if (o) o.activate(type, x, z);
    return o ?? null;
  }

  update(delta: number, speed: number): void {
    for (const o of this.obstacles) o.update(delta, speed);
  }
}
