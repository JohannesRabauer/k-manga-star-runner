export class HUD {
  private container: HTMLDivElement;
  private scoreEl: HTMLSpanElement;
  private distanceEl: HTMLSpanElement;
  private powerUpEl: HTMLSpanElement;
  private pauseBtn: HTMLButtonElement;
  onPause: (() => void) | null = null;

  constructor() {
    this.container = document.createElement('div');
    this.container.id = 'hud';
    Object.assign(this.container.style, {
      position: 'fixed', top: '0', left: '0', width: '100%',
      padding: '12px 20px', boxSizing: 'border-box',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      fontFamily: '"Press Start 2P", monospace', fontSize: '14px',
      color: '#fff', pointerEvents: 'none', zIndex: '100',
    });

    const left = document.createElement('div');
    this.scoreEl = document.createElement('span');
    this.distanceEl = document.createElement('span');
    this.distanceEl.style.marginLeft = '20px';
    left.append(this.scoreEl, this.distanceEl);

    this.powerUpEl = document.createElement('span');
    this.powerUpEl.style.color = '#ffdd44';

    this.pauseBtn = document.createElement('button');
    this.pauseBtn.textContent = '⏸';
    Object.assign(this.pauseBtn.style, {
      position: 'fixed', bottom: '16px', right: '16px',
      fontSize: '24px', background: 'rgba(0,0,0,0.5)',
      border: 'none', color: '#fff', borderRadius: '8px',
      padding: '8px 12px', cursor: 'pointer', pointerEvents: 'auto', zIndex: '101',
    });
    this.pauseBtn.addEventListener('click', () => this.onPause?.());

    this.container.append(left, this.powerUpEl);
    document.body.appendChild(this.container);
    document.body.appendChild(this.pauseBtn);
    this.hide();
  }

  update(score: number, distance: number, powerup: string | null): void {
    this.scoreEl.textContent = `⭐ ${score}`;
    this.distanceEl.textContent = `${distance}m`;
    this.powerUpEl.textContent = powerup ? `🔷 ${powerup}` : '';
  }

  show(): void {
    this.container.classList.remove('hidden');
    this.pauseBtn.classList.remove('hidden');
    this.container.style.display = 'flex';
    this.pauseBtn.style.display = 'block';
  }

  hide(): void {
    this.container.classList.add('hidden');
    this.pauseBtn.classList.add('hidden');
    this.container.style.display = 'none';
    this.pauseBtn.style.display = 'none';
  }
}
