// Game balance and progression values live here.
export const CONFIG = {
  SAVE_KEY: 'phipiw_save_v1',
  VERSION: 1,
  TOTAL_MONTHS: 5,
  WEEKS_PER_MONTH: 4,
  WORK_DAYS: 5,
  WORK_DAY_DURATION_MS: 3000,
  WORK_MIN_RP: 20000,
  WORK_MAX_RP: 60000,
  MONEY_INCREMENT: 1000,
  SATURDAY_MAX_LOVE: 20,
  SUNDAY_PACKS: [
    { id: 'kecil', name: 'Kopi Gerobak', price: 50000, love: 3 },
    { id: 'sedang', name: 'Nonton Bioskop', price: 100000, love: 7 },
    { id: 'besar', name: 'Makan Malam Rooftop', price: 150000, love: 12 },
  ],
  LEVEL_THRESHOLDS: [0, 0.3, 0.5, 0.85],
  ENDING_THRESHOLDS: { happy: 0.85, gebetan: 0.5, teman: 0.3 },
  GRADE_THRESHOLDS: { S: 0.9, B: 0.6 },
  TYPEWRITER_MS: 30,
  COUNTDOWN: { START: 3, STEP_MS: 650, GO_DELAY_MS: 500 },
  CANVAS: { WIDTH: 180, HEIGHT: 320, ROAD_Y: 260, GROUND_Y: 275, PLAYER_SIZE: 18, LOVE_SIZE: 10 },
  RUNNING: {
    DISTANCE: 1800,
    SPEED: 1.8,
    GRAVITY: 0.38,
    JUMP: -7.5,
    PLAYER_X: 35,
    PLAYER_Y: 255,
    LIVES: 3,
    INVULNERABLE_MS: 1000,
    OBSTACLE_COUNT: 9,
    OBSTACLE_START: 200,
    OBSTACLE_END_MARGIN: 260,
    HEART_START: 70,
    HEART_END_MARGIN: 150,
  },
  EATING: {
    LOVE_ITEMS: 20,
    TRAP_MIN: 8,
    TRAP_MAX: 12,
    ITEM_SPEED_MIN: 2.4,
    ITEM_SPEED_MONTH: 0.12,
    ZONE_LEFT: 125,
    ZONE_RIGHT: 155,
    START_X: 205,
    ITEM_Y: 175,
  },
  MONTH_SPEED: [1, 1.08, 1.16, 1.24, 1.34],
  COLORS: {
    paper: '#F2E8CF', ink: '#2D2A32', love: '#D1495B',
    yellow: '#EDAE49', green: '#66A182', blue: '#6C91BF',
  },
};

export const DAY_NAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
export const SUNDAY_MAX_LOVE = Math.max(...CONFIG.SUNDAY_PACKS.map(pack => pack.love));
export const MAX_LOVE_TOTAL = CONFIG.TOTAL_MONTHS * CONFIG.WEEKS_PER_MONTH
  * (CONFIG.SATURDAY_MAX_LOVE + SUNDAY_MAX_LOVE);
