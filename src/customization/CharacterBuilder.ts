import * as THREE from 'three';

export interface CharacterConfig {
  hair: 'spiky' | 'long' | 'short' | 'twintails';
  hairColor: string;
  skinTone: string;
  eyes: string;
  top: string;
  topColor: string;
}

const STORAGE_KEY = 'manga-star-runner-character';

export function getDefaultConfig(): CharacterConfig {
  return { hair: 'spiky', hairColor: '#ff3399', skinTone: '#ffdbac', eyes: 'round', top: 'tee', topColor: '#4488ff' };
}

export function saveConfig(config: CharacterConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function loadConfig(): CharacterConfig {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : getDefaultConfig();
}

export function build(config: CharacterConfig): THREE.Group {
  const group = new THREE.Group();
  const toon = (color: string) => new THREE.MeshToonMaterial({ color });

  // Body
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.8, 8, 16), toon(config.skinTone));
  group.add(body);

  // Top (torso covering)
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.5, 16), toon(config.topColor));
  top.position.y = -0.1;
  group.add(top);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 16), toon(config.skinTone));
  head.position.y = 0.65;
  group.add(head);

  // Eyes
  const eyeMat = toon('#000000');
  const whiteMat = toon('#ffffff');
  for (const side of [-1, 1]) {
    const white = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), whiteMat);
    white.position.set(side * 0.09, 0.65, 0.2);
    group.add(white);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMat);
    pupil.position.set(side * 0.09, 0.65, 0.24);
    group.add(pupil);
  }

  // Hair
  const hairMat = toon(config.hairColor);
  switch (config.hair) {
    case 'spiky':
      for (let i = 0; i < 5; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 8), hairMat);
        spike.position.set(Math.sin(i * 1.2) * 0.15, 0.85 + Math.random() * 0.1, Math.cos(i * 1.2) * 0.1);
        spike.rotation.z = (Math.random() - 0.5) * 0.5;
        group.add(spike);
      }
      break;
    case 'long': {
      const base = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), hairMat);
      base.position.y = 0.7;
      group.add(base);
      const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.6, 8, 8), hairMat);
      back.position.set(0, 0.4, -0.15);
      group.add(back);
      break;
    }
    case 'short': {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 16), hairMat);
      cap.position.y = 0.72;
      cap.scale.set(1, 0.8, 1);
      group.add(cap);
      break;
    }
    case 'twintails': {
      const capT = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 16), hairMat);
      capT.position.y = 0.7;
      group.add(capT);
      for (const side of [-1, 1]) {
        const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.4, 8, 8), hairMat);
        tail.position.set(side * 0.25, 0.5, -0.1);
        tail.rotation.z = side * 0.3;
        group.add(tail);
      }
      break;
    }
  }

  return group;
}
