import * as THREE from 'three';

const CHUNK_LENGTH = 20;
const CHUNK_WIDTH = 8;
const POOL_SIZE = 5;
const SPAWN_Z = 60;
const RECYCLE_Z = -40;

export class Track {
  group = new THREE.Group();
  private chunks: THREE.Mesh[] = [];
  private trees: THREE.Mesh[] = [];

  private chunkGeo = new THREE.BoxGeometry(CHUNK_WIDTH, 0.2, CHUNK_LENGTH);
  private chunkMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
  private treeGeo = new THREE.BoxGeometry(0.6, 2, 0.6);
  private treeMat = new THREE.MeshStandardMaterial({ color: 0x228b22 });

  constructor() {
    for (let i = 0; i < POOL_SIZE; i++) {
      const chunk = new THREE.Mesh(this.chunkGeo, this.chunkMat);
      chunk.position.set(0, -0.1, SPAWN_Z - i * CHUNK_LENGTH);
      chunk.receiveShadow = true;
      this.chunks.push(chunk);
      this.group.add(chunk);

      // Two trees per chunk (left and right)
      for (const side of [-1, 1]) {
        const tree = new THREE.Mesh(this.treeGeo, this.treeMat);
        tree.position.set(side * (CHUNK_WIDTH / 2 + 1), 1, chunk.position.z);
        this.trees.push(tree);
        this.group.add(tree);
      }
    }
  }

  update(delta: number, speed: number): void {
    const move = speed * delta;
    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      chunk.position.z -= move;

      // Move associated trees
      this.trees[i * 2].position.z = chunk.position.z;
      this.trees[i * 2 + 1].position.z = chunk.position.z;

      if (chunk.position.z < RECYCLE_Z) {
        // Find furthest chunk and place after it
        let maxZ = -Infinity;
        for (const c of this.chunks) {
          if (c.position.z > maxZ) maxZ = c.position.z;
        }
        chunk.position.z = maxZ + CHUNK_LENGTH;
        this.trees[i * 2].position.z = chunk.position.z;
        this.trees[i * 2 + 1].position.z = chunk.position.z;
      }
    }
  }
}
