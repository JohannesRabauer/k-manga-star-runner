export type ScreenState = 'title' | 'customize' | 'playing' | 'gameover';

const SCREEN_IDS: Record<ScreenState, string> = {
  title: 'title-screen',
  customize: 'customize-screen',
  playing: 'playing-screen',
  gameover: 'gameover-screen',
};

export class SceneManager {
  current: ScreenState = 'title';

  show(state: ScreenState) {
    this.current = state;
    for (const [key, id] of Object.entries(SCREEN_IDS)) {
      const el = document.getElementById(id);
      if (el) {
        el.classList.toggle('active', key === state);
      }
    }
  }
}
