import { CharacterConfig, getDefaultConfig, loadConfig, saveConfig } from '../customization/CharacterBuilder';

const HAIR_OPTIONS: CharacterConfig['hair'][] = ['spiky', 'long', 'short', 'twintails'];

export class CustomizeScreen {
  private el: HTMLElement;
  private config: CharacterConfig;
  onChange: (config: CharacterConfig) => void = () => {};
  onDone: () => void = () => {};

  constructor() {
    this.config = loadConfig();
    this.el = document.createElement('div');
    this.el.id = 'customize-screen';
    this.el.className = 'ui-overlay';
    this.el.innerHTML = `
      <div class="customize-panel">
        <h2>Customize Character</h2>
        <label>Hair Style</label>
        <div class="btn-row" id="hair-btns"></div>
        <label>Hair Color</label>
        <input type="color" id="hair-color" value="${this.config.hairColor}">
        <label>Skin Tone</label>
        <input type="color" id="skin-tone" value="${this.config.skinTone}">
        <label>Top Color</label>
        <input type="color" id="top-color" value="${this.config.topColor}">
        <button class="btn-primary" id="customize-done">Done</button>
      </div>
    `;
    document.body.appendChild(this.el);
    this.buildHairButtons();
    this.bindEvents();
    this.hide();
  }

  private buildHairButtons() {
    const row = this.el.querySelector('#hair-btns')!;
    for (const h of HAIR_OPTIONS) {
      const btn = document.createElement('button');
      btn.textContent = h;
      btn.className = 'btn-option' + (h === this.config.hair ? ' active' : '');
      btn.onclick = () => {
        this.config.hair = h;
        row.querySelectorAll('button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.emit();
      };
      row.appendChild(btn);
    }
  }

  private bindEvents() {
    this.el.querySelector('#hair-color')!.addEventListener('input', (e) => {
      this.config.hairColor = (e.target as HTMLInputElement).value;
      this.emit();
    });
    this.el.querySelector('#skin-tone')!.addEventListener('input', (e) => {
      this.config.skinTone = (e.target as HTMLInputElement).value;
      this.emit();
    });
    this.el.querySelector('#top-color')!.addEventListener('input', (e) => {
      this.config.topColor = (e.target as HTMLInputElement).value;
      this.emit();
    });
    this.el.querySelector('#customize-done')!.addEventListener('click', () => {
      saveConfig(this.config);
      this.onDone();
    });
  }

  private emit() {
    this.onChange(this.config);
  }

  show() {
    this.config = loadConfig();
    this.el.style.display = 'flex';
    this.emit();
  }

  hide() {
    this.el.style.display = 'none';
  }
}
