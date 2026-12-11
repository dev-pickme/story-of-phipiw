import { CONFIG, MAX_LOVE_TOTAL } from './config.js';

export function freshState() {
  return {
    version: CONFIG.VERSION, character: null, month: 1, week: 1, day: 'senin',
    phase: 'title', money: 0, love: 0, lifetimeMoney: 0, seen: {}, history: [],
    endingsUnlocked: [], workDay: 0, workPaidToday: false, weekDone: false, paused: false,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(CONFIG.SAVE_KEY) || localStorage.getItem('phipiw_save_v1');
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (saved.version !== CONFIG.VERSION || !Number.isFinite(saved.love) || !Array.isArray(saved.history)) {
      return { invalid: true };
    }
    // Keep an existing save playable with the expanded weekly minigame loop.
    return { ...freshState(), ...saved, version: CONFIG.VERSION, weekDone: false, workPaidToday: saved.workPaidToday ?? false };
  } catch {
    return { invalid: true };
  }
}

export function saveState(state) {
  try { localStorage.setItem(CONFIG.SAVE_KEY, JSON.stringify(state)); return true; }
  catch { return false; }
}

export function resetSave() {
  try { localStorage.removeItem(CONFIG.SAVE_KEY); } catch {}
}

export function addLove(state, amount) {
  state.love = Math.min(MAX_LOVE_TOTAL, Math.max(0, state.love + amount));
}

export function levelFor(state) {
  let index = 0;
  CONFIG.LEVEL_THRESHOLDS.forEach((threshold, current) => {
    if (state.love / MAX_LOVE_TOTAL >= threshold) index = current;
  });
  return index + 1;
}

export function endingFor(state) {
  const ratio = state.love / MAX_LOVE_TOTAL;
  return ratio >= CONFIG.ENDING_THRESHOLDS.happy ? 'happy'
    : ratio >= CONFIG.ENDING_THRESHOLDS.gebetan ? 'gebetan'
      : ratio >= CONFIG.ENDING_THRESHOLDS.teman ? 'teman' : 'kenalan';
}

export function gradeFor(earned) {
  const ratio = earned / CONFIG.SATURDAY_MAX_LOVE;
  return ratio >= CONFIG.GRADE_THRESHOLDS.S ? 'S'
    : ratio >= CONFIG.GRADE_THRESHOLDS.B ? 'B' : 'C';
}
