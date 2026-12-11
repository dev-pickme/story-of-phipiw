// Balance, logical display size, and speech profiles for v1.1.
export const LOGICAL_W = 320;
export const LOGICAL_H = 180;
export const CONFIG = {
  SAVE_KEY: 'phipiw_save_v2',
  SETTINGS_KEY: 'phipiw_settings_v1',
  VERSION: 2,
  TOTAL_MONTHS: 5,
  WEEKS_PER_MONTH: 4,
  WORK_DAYS: 5,
  WORK_DAY_DURATION_MS: 5000,
  SALARY_MIN: 20000,
  SALARY_MAX: 60000,
  SALARY_STEP: 1000,
  SALARY_PAYOUT_HOLD_MS: 1200,
  MONEY_COUNTUP_MS: 500,
  SATURDAY_MAX_LOVE: 20,
  SATURDAY_GAMES_PER_DAY: 2,
  SUNDAY_PACKS: [
    { id: 'kecil', name: 'Kopi Gerobak', price: 50000, love: 3 },
    { id: 'sedang', name: 'Nonton Bioskop', price: 100000, love: 7 },
    { id: 'besar', name: 'Makan Malam Rooftop', price: 150000, love: 12 },
  ],
  LEVEL_THRESHOLDS: [0, 0.2, 0.45, 0.7],
  ENDING_THRESHOLDS: { happy: 0.85, gebetan: 0.5, teman: 0.3 },
  GRADE_THRESHOLDS: { S: 0.9, B: 0.6 },
  TYPEWRITER_MS: 30,
  DIALOG_DEBOUNCE_MS: 150,
  COUNTDOWN: { START: 3, STEP_MS: 650, GO_DELAY_MS: 500 },
  COLORS: {
    paper: '#F2E8CF', ink: '#2D2A32', love: '#D1495B',
    yellow: '#EDAE49', green: '#66A182', blue: '#6C91BF',
  },
  RUNNING: {
    DISTANCE: 2200,
    SPEED: 2.25,
    GRAVITY: 0.42,
    JUMP: -8,
    PLAYER_X: 64,
    GROUND_Y: 142,
    PLAYER_SIZE: 30,
    LIVES: 3,
    INVULNERABLE_MS: 1000,
    OBSTACLE_COUNT: 9,
    OBSTACLE_START: 240,
    OBSTACLE_END_MARGIN: 360,
    OBSTACLE_SPACING_MIN: 150,
    OBSTACLE_SPACING_MAX: 230,
    HEART_START: 90,
    HEART_END_MARGIN: 130,
    HEART_SPACING: 95,
  },
  EATING: {
    LOVE_ITEMS: 20,
    TRAP_MIN: 8,
    TRAP_MAX: 12,
    ITEM_TIME_TO_ZONE_MS: 2600,
    ITEM_TIME_MONTH_MULTIPLIER: 0.9,
    ZONE_LEFT: 104,
    ZONE_RIGHT: 126,
    START_X: 345,
    ITEM_Y: 116,
  },
  MONTH_SPEED: [1, 1.08, 1.16, 1.24, 1.34],
};

export const VOICE_PROFILES = {
  phi: { wave: 'square', base: 190, jitter: 0.12, gain: 0.5, blipMs: 55 },
  piw: { wave: 'square', base: 330, jitter: 0.12, gain: 0.5, blipMs: 55 },
  narrator: { wave: 'triangle', base: 130, jitter: 0.05, gain: 0.3, blipMs: 70 },
};
export const VOICE_EMOTION_SHIFT = {
  normal: 1, happy: 1.12, shy: 1.05, surprised: 1.2,
  sad: 0.88, annoyed: 0.95, thinking: 0.92,
};
export const DAY_NAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
export const SUNDAY_MAX_LOVE = Math.max(...CONFIG.SUNDAY_PACKS.map(pack => pack.love));
export const MAX_LOVE_TOTAL = CONFIG.TOTAL_MONTHS * CONFIG.WEEKS_PER_MONTH
  * (CONFIG.SATURDAY_MAX_LOVE * CONFIG.SATURDAY_GAMES_PER_DAY + SUNDAY_MAX_LOVE);
