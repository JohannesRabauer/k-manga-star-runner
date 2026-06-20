import { Howl, Howler } from 'howler';

const SILENT = 'data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAABhgC7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7//////////////////////////////////////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAABhkVCkqgAAAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAABhgC7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7//////////////////////////////////////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAABhkVCkqgAAAAAAAAAAAAAAAAA';

type SoundName = 'bgm' | 'sfx_star' | 'sfx_jump' | 'sfx_slide' | 'sfx_hit' | 'sfx_powerup';

export class AudioManager {
  private sounds: Record<SoundName, Howl>;

  constructor() {
    this.sounds = {
      bgm: new Howl({ src: [SILENT], loop: true, volume: 0.5 }),
      sfx_star: new Howl({ src: [SILENT], volume: 0.6 }),
      sfx_jump: new Howl({ src: [SILENT], volume: 0.6 }),
      sfx_slide: new Howl({ src: [SILENT], volume: 0.6 }),
      sfx_hit: new Howl({ src: [SILENT], volume: 0.8 }),
      sfx_powerup: new Howl({ src: [SILENT], volume: 0.7 }),
    };

    // iOS audio unlock
    const unlock = () => {
      Howler.ctx?.resume();
      document.removeEventListener('touchstart', unlock);
      document.removeEventListener('click', unlock);
    };
    document.addEventListener('touchstart', unlock, { once: true });
    document.addEventListener('click', unlock, { once: true });
  }

  play(name: SoundName): void {
    this.sounds[name].play();
  }

  stopBgm(): void {
    this.sounds.bgm.stop();
  }

  setVolume(vol: number): void {
    Howler.volume(vol);
  }
}
