/**
 * Öğrenci İlerlemesi (Karne) Kalıcılığı
 * Faz 0'da bu cihazın tarayıcısında saklanır. Gizli pencerede veya site verisi
 * engellendiğinde okuma/yazma sessizce atlanır, oyun sıfırdan başlar.
 */

const VERSION = 1;

export class ProgressStore {
  constructor(studentNo) {
    this.key = `aila-kampus:ilerleme:${studentNo}`;
  }

  load() {
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return data?.surum === VERSION ? data : null;
    } catch {
      return null;
    }
  }

  save(state) {
    try {
      window.localStorage.setItem(this.key, JSON.stringify({ surum: VERSION, ...state }));
      return true;
    } catch {
      return false;
    }
  }

  clear() {
    try {
      window.localStorage.removeItem(this.key);
    } catch {
      /* depolama erişilemiyor, silinecek bir şey de yok */
    }
  }
}
