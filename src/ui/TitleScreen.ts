export class TitleScreen {
  private container: HTMLDivElement;
  onPlay: (() => void) | null = null;
  onCustomize: (() => void) | null = null;

  constructor(highscore: number) {
    this.container = document.createElement('div');
    this.container.id = 'title-screen';
    Object.assign(this.container.style, {
      position: 'fixed', inset: '0', display: 'flex',
      flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.85)', zIndex: '200',
      fontFamily: '"Press Start 2P", monospace', color: '#fff',
    });

    const title = document.createElement('h1');
    title.textContent = 'Manga Star Runner';
    Object.assign(title.style, {
      fontSize: '32px', marginBottom: '40px',
      background: 'linear-gradient(90deg, #ff66aa, #ffaa00)',
      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    });

    const playBtn = this.makeButton('Play');
    playBtn.addEventListener('click', () => this.onPlay?.());

    const customBtn = this.makeButton('Customize');
    customBtn.addEventListener('click', () => this.onCustomize?.());

    const hsBtn = this.makeButton(`Highscore: ${highscore}`);
    hsBtn.style.cursor = 'default';

    this.container.append(title, playBtn, customBtn, hsBtn);
    document.body.appendChild(this.container);
  }

  private makeButton(text: string): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.textContent = text;
    Object.assign(btn.style, {
      display: 'block', margin: '8px', padding: '12px 32px',
      fontSize: '14px', fontFamily: 'inherit', border: '2px solid #fff',
      background: 'transparent', color: '#fff', borderRadius: '6px', cursor: 'pointer',
    });
    return btn;
  }

  show(): void { this.container.style.display = 'flex'; }
  hide(): void { this.container.style.display = 'none'; }
}
