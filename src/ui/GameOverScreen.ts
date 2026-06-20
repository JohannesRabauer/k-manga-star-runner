export class GameOverScreen {
  private container: HTMLDivElement;
  private scoreEl: HTMLParagraphElement;
  private distEl: HTMLParagraphElement;
  private bestEl: HTMLParagraphElement;
  private newHsEl: HTMLParagraphElement;
  onRetry: (() => void) | null = null;
  onMenu: (() => void) | null = null;

  constructor() {
    this.container = document.createElement('div');
    this.container.id = 'gameover-screen';
    Object.assign(this.container.style, {
      position: 'fixed', inset: '0', display: 'none',
      flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.9)', zIndex: '200',
      fontFamily: '"Press Start 2P", monospace', color: '#fff',
    });

    const title = document.createElement('h2');
    title.textContent = 'Game Over';
    title.style.fontSize = '28px';
    title.style.marginBottom = '24px';

    this.scoreEl = document.createElement('p');
    this.distEl = document.createElement('p');
    this.bestEl = document.createElement('p');
    this.newHsEl = document.createElement('p');
    Object.assign(this.newHsEl.style, { color: '#ffdd00', fontSize: '16px', animation: 'blink 0.5s infinite' });

    const retryBtn = document.createElement('button');
    retryBtn.textContent = 'Retry';
    this.styleBtn(retryBtn);
    retryBtn.addEventListener('click', () => this.onRetry?.());

    const menuBtn = document.createElement('button');
    menuBtn.textContent = 'Menu';
    this.styleBtn(menuBtn);
    menuBtn.addEventListener('click', () => this.onMenu?.());

    this.container.append(title, this.scoreEl, this.distEl, this.bestEl, this.newHsEl, retryBtn, menuBtn);
    document.body.appendChild(this.container);
  }

  private styleBtn(btn: HTMLButtonElement): void {
    Object.assign(btn.style, {
      margin: '8px', padding: '12px 32px', fontSize: '14px',
      fontFamily: 'inherit', border: '2px solid #fff',
      background: 'transparent', color: '#fff', borderRadius: '6px', cursor: 'pointer',
    });
  }

  show(score: number, distance: number, highscore: number): void {
    this.scoreEl.textContent = `Score: ${score}`;
    this.distEl.textContent = `Distance: ${distance}m`;
    this.bestEl.textContent = `Best: ${highscore}`;
    this.newHsEl.textContent = score > highscore ? '🎉 New Highscore!' : '';
    this.container.style.display = 'flex';
  }

  hide(): void { this.container.style.display = 'none'; }
}
