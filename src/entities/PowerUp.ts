import * as THREE from 'three';

export type PowerUpType = 'shield' | 'magnet' | 'slowmo' | 'double';

const DURATIONS: Record<PowerUpType, number> = {
  shield: Infinity,
  magnet: 8,
  slowmo: 5,
  double: 10,
};

const COLORS: Record<PowerUpType, number> = {
  shield: 0x4488ff,
  magnet: 0x9944ff,
  slowmo: 0x44ff88,
  double: 0xff8844,
};

const TYPES: PowerUpType[] = ['shield', 'magnet', 'slowmo', 'double'];

export class PowerUp {
  mesh: THREE.Mesh;
  active = false;
  type: PowerUpType = 'shield';
  timer = 0;
  duration = 0;

  private material: THREE.MeshStandardMaterial;

  constructor() {
    const geo = new THREE.OctahedronGeometry(0.5);
    this.material = new THREE.MeshStandardMaterial();
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.visible = false;
  }

  spawn(x: number, y: number, z: number): void {
    this.type = TYPES[Math.floor(Math.random() * TYPES.length)];
    this.material.color.setHex(COLORS[this.type]);
    this.mesh.position.set(x, y, z);
    this.mesh.visible = true;
    this.active = true;
  }

  deactivate(): void {
    this.active = false;
    this.mesh.visible = false;
  }
}

export class PowerUpManager {
  private pool: PowerUp[] = [];
  private spawnTimer = 0;
  private nextSpawn = 30 + Math.random() * 20;
  activePowerUp: { type: PowerUpType; timer: number; duration: number } | null = null;

  constructor(private scene: THREE.Scene, poolSize = 4) {
    for (let i = 0; i < poolSize; i++) {
      const pu = new PowerUp();
      this.pool.push(pu);
      this.scene.add(pu.mesh);
    }
  }

  update(delta: number, speed: number, _playerZ: number): void {
    this.spawnTimer += delta;
    if (this.spawnTimer >= this.nextSpawn) {
      this.spawn(60);
      this.spawnTimer = 0;
      this.nextSpawn = 30 + Math.random() * 20;
    }

    for (const pu of this.pool) {
      if (pu.active) {
        pu.mesh.position.z -= speed * delta;
        pu.mesh.rotateY(delta * 3);
        if (pu.mesh.position.z < -40) pu.deactivate();
      }
    }

    if (this.activePowerUp) {
      this.activePowerUp.timer += delta;
      if (this.activePowerUp.timer >= this.activePowerUp.duration) {
        this.activePowerUp = null;
      }
    }
  }

  private spawn(z: number): void {
    const pu = this.pool.find(p => !p.active);
    if (pu) {
      const lanes = [-2, 0, 2];
      const x = lanes[Math.floor(Math.random() * 3)];
      pu.spawn(x, 1, z);
    }
  }

  collect(type: PowerUpType): void {
    this.activePowerUp = {
      type,
      timer: 0,
      duration: DURATIONS[type],
    };
  }

  hasActive(type: PowerUpType): boolean {
    return this.activePowerUp?.type === type || false;
  }

  getPool(): PowerUp[] { return this.pool; }
}
