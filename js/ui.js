import { CONFIG, MAX_LOVE_TOTAL, DAY_NAMES } from './config.js';
import { levelFor } from './state.js';

const $ = selector => document.querySelector(selector);
export const scene = () => $('#scene');

export function esc(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

export function showHUD(state, moneyValue = state.money) {
  $('#hud').classList.remove('hidden');
  const dayIndex = DAY_NAMES.findIndex(day => day.toLowerCase() === state.day);
  $('#calendar').textContent = `BULAN ${state.month} · MINGGU ${state.week} · ${DAY_NAMES[Math.max(0, dayIndex)]}`;
  $('#money').textContent = `Rp ${Number(moneyValue).toLocaleString('id-ID')}`;
  $('#love-count').textContent = `♥ ${state.love} / ${MAX_LOVE_TOTAL} LOVE`;
  const level = levelFor(state);
  $('#level-name').textContent = ['', 'Kenalan', 'Teman', 'Gebetan', 'Pasangan'][level];
  $('#level-number').textContent = `LV ${level} · LOVE XP`;
  const thresholds = CONFIG.LEVEL_THRESHOLDS;
  const ratio = state.love / MAX_LOVE_TOTAL;
  const start = thresholds[level - 1] ?? 0;
  const end = thresholds[level] ?? 1;
  const progress = level === 4 ? 1 : Math.max(0, Math.min(1, (ratio - start) / (end - start)));
  $('#ring-progress').style.strokeDashoffset = String(169.65 * (1 - progress));
}

export function hideHUD() { $('#hud').classList.add('hidden'); }

export function animateMoney(from, to, duration, update) {
  const start = performance.now();
  let frame = 0;
  function tick(now) {
    const ratio = Math.min(1, (now - start) / duration);
    update(Math.round(from + (to - from) * ratio));
    if (ratio < 1) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

export function toast(text, extraClass = '') {
  const element = document.createElement('div');
  element.className = `toast ${extraClass}`;
  element.textContent = text;
  scene().append(element);
  return element;
}

export function setBackground(kind) {
  return `<div class="backdrop" data-bg="${esc(kind || 'skyline')}"></div>`;
}

export function renderDialog(line, vars, stageMeta) {
  const speakerNames = { narrator: 'NARATOR', player: vars.PLAYER, target: vars.TARGET, sfx: '♪' };
  let side = 'center';
  if (line.speaker === 'player') side = stageMeta.player === 'right' ? 'right' : stageMeta.player === 'center' ? 'center' : 'left';
  if (line.speaker === 'target') side = stageMeta.target === 'left' ? 'left' : stageMeta.target === 'center' ? 'center' : 'right';
  let text = line.text.replaceAll('{PLAYER}', vars.PLAYER).replaceAll('{TARGET}', vars.TARGET);
  if (line.thought) text = `(${text})`;
  const thoughtClass = line.thought ? 'thought' : '';
  return `<div class="dialog-head" data-side="${side}"><span class="speaker">${esc(speakerNames[line.speaker] || line.speaker)}</span></div><p class="dialog-text ${thoughtClass}">${esc(text)}</p><span class="dialog-hint"><span class="hint-arrow">▼</span> Ketuk untuk melanjutkan</span>`;
}

export function today() {
  return new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
}
