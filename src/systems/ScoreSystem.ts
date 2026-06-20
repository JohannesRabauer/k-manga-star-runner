const HIGHSCORE_KEY = 'manga-star-runner-highscore';
const COMBO_TIMEOUT = 3;
const COMBO_THRESHOLD = 5;

export class ScoreSystem {
  private score = 0;
  private distance = 0;
  private combo = 1;
  private comboTimer = 0;
  private comboStars = 0;

  collectStar(golden: boolean): void {
    const base = golden ? 50 : 10;
    this.score += base * this.combo;
    this.comboTimer = 0;
    this.comboStars++;
    if (this.comboStars >= COMBO_THRESHOLD) {
      this.combo++;
      this.comboStars = 0;
    }
  }

  addDistance(meters: number): void {
    this.distance += meters;
    this.score += Math.floor(meters);
  }

  update(delta: number): void {
    this.comboTimer += delta;
    if (this.comboTimer >= COMBO_TIMEOUT) {
      this.combo = 1;
      this.comboStars = 0;
    }
  }

  getScore(): number { return this.score; }
  getDistance(): number { return Math.floor(this.distance); }
  getCombo(): number { return this.combo; }

  getHighscore(): number {
    return parseInt(localStorage.getItem(HIGHSCORE_KEY) || '0', 10);
  }

  saveHighscore(): boolean {
    const prev = this.getHighscore();
    if (this.score > prev) {
      localStorage.setItem(HIGHSCORE_KEY, String(this.score));
      return true;
    }
    return false;
  }

  reset(): void {
    this.score = 0;
    this.distance = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.comboStars = 0;
  }
}
