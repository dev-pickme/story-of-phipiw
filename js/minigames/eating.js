import { CONFIG, LOGICAL_W, LOGICAL_H } from '../config.js';
import { characterAsset } from '../sprites.js';
import { prepareCanvas } from '../canvas.js';

const E = CONFIG.EATING;

export function startEating(host, { character, month, onFinish, onExit = () => {} }) {
  host.innerHTML = `<div class="minigame-wrap"><div class="minigame-top"><p class="hint">TAP / SPACE saat makanan di zona hijau. Hindari sambal!</p><button class="mini-exit secondary">KELUAR</button></div><div class="progress-track"><i></i></div><canvas width="${LOGICAL_W}" height="${LOGICAL_H}" aria-label="Eating Game"></canvas><small class="status">❤ 0 · Item 0/${E.LOVE_ITEMS}</small></div>`;
  const canvas = host.querySelector('canvas');
  const ctx = prepareCanvas(canvas);
  const progress = host.querySelector('.progress-track i');
  const status = host.querySelector('.status');
  const player = new Image();
  player.src = characterAsset(character, 'cheer');
  const traps = E.TRAP_MIN + Math.floor(Math.random() * (E.TRAP_MAX - E.TRAP_MIN + 1));
  const items = [...Array.from({ length: E.LOVE_ITEMS }, () => 'love'), ...Array.from({ length: traps }, () => 'trap')];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  if (items.at(-1) === 'trap') {
    const lastLove = items.lastIndexOf('love');
    [items[lastLove], items[items.length - 1]] = [items[items.length - 1], items[lastLove]];
  }

  const targetX = (E.ZONE_LEFT + E.ZONE_RIGHT) / 2;
  const travelMs = E.ITEM_TIME_TO_ZONE_MS * Math.pow(E.ITEM_TIME_MONTH_MULTIPLIER, month - 1);
  const speed = (E.START_X - targetX) / (travelMs / 16.667);
  let index = 0;
  let passedLove = 0;
  let love = 0;
  let x = E.START_X;
  let trap = items[0] === 'trap';
  let previous = performance.now();
  let active = true;
  let frameId = 0;

  function action(event) {
    event?.preventDefault();
    if (!active || window.__phipiwPaused || x < E.ZONE_LEFT || x > E.ZONE_RIGHT) return;
    love = trap ? Math.max(0, love - 1) : love + 1;
  }

  function onKey(event) {
    if (event.code === 'Space') action(event);
  }

  function finish() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(frameId);
    canvas.removeEventListener('pointerdown', action);
    document.removeEventListener('keydown', onKey);
    onFinish(love);
  }

  function exit() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(frameId);
    canvas.removeEventListener('pointerdown', action);
    document.removeEventListener('keydown', onKey);
    onExit();
  }

  function draw(now) {
    if (!active) return;
    const delta = Math.min(100, now - previous);
    previous = now;
    if (!window.__phipiwPaused && !document.hidden) x -= speed * delta / 16.667;

    prepareCanvas(canvas);
    ctx.fillStyle = '#d9b777';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.fillStyle = '#b87840';
    ctx.fillRect(0, 30, LOGICAL_W, 52);
    ctx.fillStyle = '#F2E8CF';
    ctx.fillRect(0, 82, LOGICAL_W, LOGICAL_H - 82);
    ctx.fillStyle = '#2D2A32';
    ctx.fillRect(0, 78, LOGICAL_W, 8);
    ctx.fillStyle = '#66A182';
    ctx.fillRect(E.ZONE_LEFT, 95, E.ZONE_RIGHT - E.ZONE_LEFT, 37);
    ctx.strokeStyle = '#2D2A32';
    ctx.lineWidth = 2;
    ctx.strokeRect(E.ZONE_LEFT, 95, E.ZONE_RIGHT - E.ZONE_LEFT, 37);
    ctx.fillStyle = '#2D2A32';
    ctx.font = '10px monospace';
    ctx.fillText('WARUNG JAKARTA', 18, 22);
    ctx.font = '12px monospace';
    ctx.fillText('SOTO · SATE · KERAK TELOR', 18, 53);
    if (player.complete && player.naturalWidth) ctx.drawImage(player, 11, 86, 43, 70);
    ctx.fillStyle = trap ? '#D1495B' : '#EDAE49';
    ctx.font = '22px monospace';
    ctx.fillText(trap ? '🌶' : '🍢', x, E.ITEM_Y);

    if (x < -20) {
      if (!trap) passedLove++;
      index++;
      if (passedLove >= E.LOVE_ITEMS) { finish(); return; }
      trap = items[index] === 'trap';
      x = E.START_X;
    }
    progress.style.width = `${passedLove / E.LOVE_ITEMS * 100}%`;
    status.textContent = `❤ ${love} · Item ${passedLove}/${E.LOVE_ITEMS}`;
    frameId = requestAnimationFrame(draw);
  }

  canvas.addEventListener('pointerdown', action);
  host.querySelector('.mini-exit').onclick = exit;
  document.addEventListener('keydown', onKey);
  frameId = requestAnimationFrame(draw);
  return () => {
    active = false;
    cancelAnimationFrame(frameId);
    canvas.removeEventListener('pointerdown', action);
    document.removeEventListener('keydown', onKey);
  };
}
