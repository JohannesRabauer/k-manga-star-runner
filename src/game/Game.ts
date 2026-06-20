import * as THREE from 'three';
import { GameLoop } from './GameLoop';
import { InputManager } from './InputManager';
import { AudioManager } from './AudioManager';
import { Player } from '../entities/Player';
import { Track } from '../entities/Track';
import { ObstaclePool } from '../entities/Obstacle';
import { StarPool } from '../entities/Star';
import { PowerUpManager } from '../entities/PowerUp';
import { SpawnSystem } from '../systems/SpawnSystem';
import { CollisionSystem } from '../systems/CollisionSystem';
import { ScoreSystem } from '../systems/ScoreSystem';
import { DifficultySystem } from '../systems/DifficultySystem';
import { HUD } from '../ui/HUD';
import { TitleScreen } from '../ui/TitleScreen';
import { GameOverScreen } from '../ui/GameOverScreen';
import { CustomizeScreen } from '../ui/CustomizeScreen';
import { build, loadConfig } from '../customization/CharacterBuilder';

export class Game {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private loop!: GameLoop;
  private input!: InputManager;
  private audio!: AudioManager;
  private player!: Player;
  private track!: Track;
  private obstacles!: ObstaclePool;
  private stars!: StarPool;
  private powerUps!: PowerUpManager;
  private spawn!: SpawnSystem;
  private collision!: CollisionSystem;
  private score!: ScoreSystem;
  private difficulty!: DifficultySystem;
  private hud!: HUD;
  private titleScreen!: TitleScreen;
  private gameOverScreen!: GameOverScreen;
  private customizeScreen!: CustomizeScreen;
  private shieldActive = false;

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a0033);
    this.scene.fog = new THREE.Fog(0x1a0033, 30, 70);

    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 3, -6);
    this.camera.lookAt(0, 1, 20);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    const app = document.getElementById('app')!;
    app.appendChild(this.renderer.domElement);

    // Lighting
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(5, 10, -5);
    this.scene.add(dir);

    // Systems
    this.audio = new AudioManager();
    this.score = new ScoreSystem();
    this.difficulty = new DifficultySystem();

    // Entities
    this.player = new Player();
    this.scene.add(this.player.mesh);

    this.track = new Track();
    this.scene.add(this.track.group);

    this.obstacles = new ObstaclePool(15);
    this.scene.add(this.obstacles.group);

    this.stars = new StarPool(30);
    this.scene.add(this.stars.group);

    this.powerUps = new PowerUpManager(this.scene);

    this.spawn = new SpawnSystem(this.obstacles, this.stars);
    this.collision = new CollisionSystem(this.obstacles, this.stars);

    // Input
    this.input = new InputManager(this.renderer.domElement);
    this.input.onAction((action) => {
      switch (action) {
        case 'left': this.player.moveRight(); break;
        case 'right': this.player.moveLeft(); break;
        case 'jump': this.player.jump(); this.audio.play('sfx_jump'); break;
        case 'slide': this.player.slide(); this.audio.play('sfx_slide'); break;
      }
    });

    // UI
    this.hud = new HUD();
    this.hud.onPause = () => this.loop.pause();

    this.titleScreen = new TitleScreen(this.score.getHighscore());
    this.titleScreen.onPlay = () => this.start();
    this.titleScreen.onCustomize = () => this.showCustomize();

    this.gameOverScreen = new GameOverScreen();
    this.gameOverScreen.onRetry = () => this.start();
    this.gameOverScreen.onMenu = () => this.showTitle();

    this.customizeScreen = new CustomizeScreen();
    this.customizeScreen.onChange = (config) => this.rebuildCharacter(config);
    this.customizeScreen.onDone = () => this.showTitle();

    // Loop
    this.loop = new GameLoop(this);

    // Resize
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.applyCharacterConfig();
    this.showTitle();
  }

  private applyCharacterConfig() {
    // Remove old character mesh children and rebuild
    while (this.player.mesh.children.length > 0) {
      this.player.mesh.remove(this.player.mesh.children[0]);
    }
    const config = loadConfig();
    const charGroup = build(config);
    charGroup.children.forEach(c => this.player.mesh.add(c.clone()));
  }

  private rebuildCharacter(_config: any) {
    this.applyCharacterConfig();
  }

  private showTitle() {
    this.titleScreen.show();
    this.gameOverScreen.hide();
    this.customizeScreen.hide();
    this.hud.hide();
  }

  private showCustomize() {
    this.titleScreen.hide();
    this.customizeScreen.show();
  }

  start() {
    // Reset all systems
    this.score.reset();
    this.difficulty.reset();
    this.spawn.reset();
    this.shieldActive = false;

    // Deactivate all pooled objects
    this.obstacles.obstacles.forEach(o => o.deactivate());
    this.stars.stars.forEach(s => s.deactivate());

    // Reset player position
    this.player.targetLane = 0;
    this.player.currentLane = 0;
    this.player.mesh.position.set(0, 0, 0);

    this.applyCharacterConfig();

    // Show game UI
    this.titleScreen.hide();
    this.gameOverScreen.hide();
    this.customizeScreen.hide();
    this.hud.show();

    this.audio.play('bgm');
    this.loop.start();
  }

  gameOver() {
    this.loop.stop();
    this.audio.stopBgm();
    this.audio.play('sfx_hit');
    this.hud.hide();

    const isNew = this.score.saveHighscore();
    this.gameOverScreen.show(
      this.score.getScore(),
      this.score.getDistance(),
      this.score.getHighscore()
    );
  }

  update(delta: number) {
    const speed = this.difficulty.getSpeed();

    this.difficulty.update(delta);
    this.score.update(delta);
    this.player.update(delta);
    this.track.update(delta, speed);
    this.obstacles.update(delta, speed);
    this.stars.update(delta, speed);
    this.powerUps.update(delta, speed, 0);

    // Spawn
    const diffLevel = (speed - 8) / 2;
    this.spawn.update(delta, speed, diffLevel);

    // Distance
    this.score.addDistance(speed * delta);

    // Collision
    const pc = this.player.getCollider();
    const playerAABB = {
      min: new THREE.Vector3(pc.x - pc.width / 2, pc.y - pc.height / 2, pc.z - pc.depth / 2),
      max: new THREE.Vector3(pc.x + pc.width / 2, pc.y + pc.height / 2, pc.z + pc.depth / 2),
    };

    const result = this.collision.check(playerAABB);

    if (result.hitObstacle) {
      if (this.shieldActive || this.powerUps.hasActive('shield')) {
        this.shieldActive = false;
        this.powerUps.activePowerUp = null;
      } else {
        this.gameOver();
        return;
      }
    }

    for (const star of result.collectedStars) {
      const doubled = this.powerUps.hasActive('double');
      this.score.collectStar(star.type === 'golden');
      if (doubled) this.score.collectStar(star.type === 'golden');
      this.audio.play('sfx_star');
    }

    // Check power-up collection
    for (const pu of this.powerUps.getPool()) {
      if (!pu.active) continue;
      const puPos = pu.mesh.position;
      const dist = Math.abs(puPos.x - pc.x) + Math.abs(puPos.z - pc.z);
      if (dist < 1.5 && Math.abs(puPos.y - pc.y) < 1.5) {
        this.powerUps.collect(pu.type);
        pu.deactivate();
        this.audio.play('sfx_powerup');
        if (pu.type === 'shield') this.shieldActive = true;
      }
    }

    // HUD
    const activePU = this.powerUps.activePowerUp;
    this.hud.update(
      this.score.getScore(),
      this.score.getDistance(),
      activePU ? activePU.type : null
    );

    this.renderer.render(this.scene, this.camera);
  }
}
