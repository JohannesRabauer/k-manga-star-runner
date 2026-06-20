import * as THREE from 'three';
import { AABB } from './Obstacle';

export type StarType = 'normal' | 'golden';

export class Star {
  mesh: THREE.Mesh;
  active = false;
  type: StarType = 'normal';
  value = 1;

  private static geo = new THREE.OctahedronGeometry(0.3);
  private static geoGolden = new THREE.OctahedronGeometry(0.5);
  private static matNormal = new THREE.MeshStandardMaterial({
    color: 0xffd700, emissive: 0xffa500, emissiveIntensity: 0.4,
  });
  private static matGolden = new THREE.MeshStandardMaterial({
    color: 0xffea00, emissive: 0xffea00, emissiveIntensity: 0.8,
  });

  constructor() {
    this.mesh = new THREE.Mesh(Star.geo, Star.matNormal);
    this.mesh.visible = false;
  }

  activate(type: StarType, x: number, y: number, z: number): void {
    this.type = type;
    this.active = true;
    this.mesh.visible = true;
    this.mesh.position.set(x, y, z);
    if (type === 'golden') {
      this.mesh.geometry = Star.geoGolden;
      this.mesh.material = Star.matGolden;
      this.value = 5;
    } else {
      this.mesh.geometry = Star.geo;
      this.mesh.material = Star.matNormal;
      this.value = 1;
    }
  }

  deactivate(): void {
    this.active = false;
    this.mesh.visible = false;
  }

  update(delta: number, speed: number): void {
    if (!this.active) return;
    this.mesh.rotation.y += delta * 3;
    this.mesh.position.z -= speed * delta;
    if (this.mesh.position.z < -40) this.deactivate();
  }

  getCollider(): AABB {
    const p = this.mesh.position;
    const r = this.type === 'golden' ? 0.5 : 0.3;
    return {
      min: new THREE.Vector3(p.x - r, p.y - r, p.z - r),
      max: new THREE.Vector3(p.x + r, p.y + r, p.z + r),
    };
  }
}

export class StarPool {
  stars: Star[] = [];
  group = new THREE.Group();

  constructor(size = 20) {
    for (let i = 0; i < size; i++) {
      const s = new Star();
      this.stars.push(s);
      this.group.add(s.mesh);
    }
  }

  spawn(type: StarType, x: number, y: number, z: number): Star | null {
    const s = this.stars.find(st => !st.active);
    if (s) s.activate(type, x, y, z);
    return s ?? null;
  }

  update(delta: number, speed: number): void {
    for (const s of this.stars) s.update(delta, speed);
  }
}
