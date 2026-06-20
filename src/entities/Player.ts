import * as THREE from 'three';

const LANE_WIDTH = 2;
const JUMP_DURATION = 0.6;
const SLIDE_DURATION = 0.6;
const JUMP_HEIGHT = 2.5;
const LERP_SPEED = 10;

export class Player {
  mesh: THREE.Group;
  currentLane = 0;
  targetLane = 0;
  isJumping = false;
  isSliding = false;
  private jumpTimer = 0;
  private slideTimer = 0;

  constructor() {
    this.mesh = new THREE.Group();

    // Body - capsule
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.3, 0.8, 4, 8),
      new THREE.MeshToonMaterial({ color: 0x4488ff })
    );
    body.position.y = 0.7;
    this.mesh.add(body);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.08);
    const eyeMat = new THREE.MeshToonMaterial({ color: 0x000000 });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.12, 1.05, 0.25);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.12, 1.05, 0.25);
    this.mesh.add(leftEye, rightEye);

    // Hair - cone
    const hair = new THREE.Mesh(
      new THREE.ConeGeometry(0.25, 0.4, 8),
      new THREE.MeshToonMaterial({ color: 0x222222 })
    );
    hair.position.y = 1.4;
    this.mesh.add(hair);
  }

  moveLeft() {
    this.targetLane = Math.max(-1, this.targetLane - 1);
  }

  moveRight() {
    this.targetLane = Math.min(1, this.targetLane + 1);
  }

  jump() {
    if (this.isJumping) return;
    this.isJumping = true;
    this.jumpTimer = 0;
  }

  slide() {
    if (this.isSliding) return;
    this.isSliding = true;
    this.slideTimer = 0;
  }

  update(delta: number) {
    // Lane movement
    const targetX = this.targetLane * LANE_WIDTH;
    this.mesh.position.x += (targetX - this.mesh.position.x) * LERP_SPEED * delta;
    this.currentLane = this.targetLane;

    // Jump
    if (this.isJumping) {
      this.jumpTimer += delta;
      const t = this.jumpTimer / JUMP_DURATION;
      if (t >= 1) {
        this.isJumping = false;
        this.mesh.position.y = 0;
      } else {
        this.mesh.position.y = JUMP_HEIGHT * 4 * t * (1 - t);
      }
    }

    // Slide
    if (this.isSliding) {
      this.slideTimer += delta;
      if (this.slideTimer >= SLIDE_DURATION) {
        this.isSliding = false;
        this.mesh.scale.y = 1;
      } else {
        this.mesh.scale.y = 0.5;
      }
    }
  }

  getCollider() {
    const scaleY = this.mesh.scale.y;
    return {
      x: this.mesh.position.x,
      y: this.mesh.position.y + 0.7 * scaleY,
      z: 0,
      width: 0.6,
      height: 1.4 * scaleY,
      depth: 1.2,
    };
  }
}
