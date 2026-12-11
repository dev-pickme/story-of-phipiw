import { CONFIG } from '../config.js';
import { characterAsset } from '../sprites.js';

const { CANVAS, EATING } = CONFIG;

export function startEating(host, { character, month, onFinish }) {
  host.innerHTML = `<div class="minigame-wrap"><p class="hint">SPACE / TAP saat makanan tepat di area bertanda. Ambil favorit, hindari sambal!</p><div class="progress-track"><i></i></div><canvas width="${CANVAS.WIDTH}" height="${CANVAS.HEIGHT}" aria-label="Eating Game"></canvas><small class="status">❤ 0 · Item 0/${EATING.LOVE_ITEMS}</small></div>`;
  const canvas = host.querySelector('canvas');
  const context = canvas.getContext('2d');
  const progress = host.querySelector('.progress-track i');
  const status = host.querySelector('.status');
  const playerSprite = new Image();
  playerSprite.src = characterAsset(character, 'cheer');
  const trapCount = EATING.TRAP_MIN + Math.floor(Math.random() * (EATING.TRAP_MAX - EATING.TRAP_MIN + 1));
  const items = [
    ...Array.from({ length: EATING.LOVE_ITEMS }, () => 'love'),
    ...Array.from({ length: trapCount }, () => 'trap'),
  ];

  // Shuffle the tray, then keep a favorite item last so the round ends at 20 passed.
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  if (items.at(-1) === 'trap') {
    const lastLove = items.lastIndexOf('love');
    [items[lastLove], items[items.length - 1]] = [items[items.length - 1], items[lastLove]];
  }

  let passedLove = 0;
  let index = 0;
  let love = 0;
  let x = EATING.START_X;
  let isTrap = items[0] === 'trap';
  let speed = EATING.ITEM_SPEED_MIN + (month - 1) * EATING.ITEM_SPEED_MONTH;
  let active = true;
  let last = performance.now();
  let frameId;

  function action(event) {
    event?.preventDefault();
    if (x < EATING.ZONE_LEFT || x > EATING.ZONE_RIGHT) return;
    love = isTrap ? Math.max(0, love - 1) : love + 1;
  }

  function onKey(event) {
    if (event.code === 'Space') {
      event.preventDefault();
      action(event);
    }
  }

  function finish() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(frameId);
    canvas.removeEventListener('pointerdown', action);
    document.removeEventListener('keydown', onKey);
    onFinish(love);
  }

  function draw(now) {
    if (!active) return;
    const delta = Math.min(2, (now - last) / 16.67);
    last = now;
    x -= speed * delta;

    context.fillStyle = '#d9b777';
    context.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
    context.fillStyle = '#b87840';
    context.fillRect(0, 95, CANVAS.WIDTH, 85);
    context.fillStyle = '#F2E8CF';
    context.fillRect(0, 180, CANVAS.WIDTH, CANVAS.HEIGHT - 180);
    context.fillStyle = '#2D2A32';
    context.fillRect(0, 160, CANVAS.WIDTH, 14);
    context.fillStyle = '#66A182';
    context.fillRect(EATING.ZONE_LEFT, 135, EATING.ZONE_RIGHT - EATING.ZONE_LEFT, 27);
    context.strokeStyle = '#2D2A32';
    context.lineWidth = 2;
    context.strokeRect(EATING.ZONE_LEFT, 135, EATING.ZONE_RIGHT - EATING.ZONE_LEFT, 27);
    context.fillStyle = '#2D2A32';
    context.font = '9px monospace';
    context.fillText('WARUNG JAKARTA', 25, 55);
    context.font = '13px monospace';
    context.fillText('SOTO  SATE  KERAK TELOR', 18, 115);
    if (playerSprite.complete && playerSprite.naturalWidth) {
      context.drawImage(playerSprite, 8, 208, 42, 55);
    }
    context.fillStyle = isTrap ? '#D1495B' : '#EDAE49';
    context.font = '22px monospace';
    context.fillText(isTrap ? '🌶' : '🍢', x, EATING.ITEM_Y);

    if (x < -15) {
      if (!isTrap) passedLove++;
      index++;
      if (passedLove >= EATING.LOVE_ITEMS) {
        finish();
        return;
      }
      isTrap = items[index] === 'trap';
      x = EATING.START_X;
    }

    progress.style.width = `${passedLove / EATING.LOVE_ITEMS * 100}%`;
    status.textContent = `❤ ${love} · Item ${passedLove}/${EATING.LOVE_ITEMS}`;
    frameId = requestAnimationFrame(draw);
  }

  canvas.addEventListener('pointerdown', action);
  document.addEventListener('keydown', onKey);
  frameId = requestAnimationFrame(draw);
  return () => {
    active = false;
    cancelAnimationFrame(frameId);
    document.removeEventListener('keydown', onKey);
  };
}
