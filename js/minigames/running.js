import { CONFIG, LOGICAL_W, LOGICAL_H } from '../config.js';
import { characterAsset } from '../sprites.js';
import { prepareCanvas } from '../canvas.js';

const R = CONFIG.RUNNING;

export function startRunning(host, { character, month, onFinish, onExit = () => {} }) {
  host.innerHTML = `<div class="minigame-wrap"><div class="minigame-top"><p class="hint">TAP LAYAR / SPACE untuk lompat · Kumpulkan 20 hati</p><button class="mini-exit secondary">KELUAR</button></div><div class="progress-track"><i></i></div><canvas width="${LOGICAL_W}" height="${LOGICAL_H}" aria-label="Running Game"></canvas><small class="status">❤ 0 · Nyawa ${R.LIVES}</small></div>`;
  const canvas = host.querySelector('canvas');
  const ctx = prepareCanvas(canvas);
  const progress = host.querySelector('.progress-track i');
  const status = host.querySelector('.status');
  const sprite = new Image();
  sprite.src = characterAsset(character, 'run');
  const monthScale = CONFIG.MONTH_SPEED[Math.min(month - 1, CONFIG.MONTH_SPEED.length - 1)];
  const hearts = Array.from({ length: CONFIG.SATURDAY_MAX_LOVE }, (_, i) => ({
    x: R.HEART_START + i * (R.DISTANCE - R.HEART_START - R.HEART_END_MARGIN) / (CONFIG.SATURDAY_MAX_LOVE - 1),
    y: R.GROUND_Y - 27 - (i % 3 === 0 ? 0 : i % 3 === 1 ? 20 : 38),
    taken: false,
  }));
  const obstacleGap = Math.max(R.OBSTACLE_SPACING_MIN, Math.min(R.OBSTACLE_SPACING_MAX, (R.DISTANCE - R.OBSTACLE_END_MARGIN) / R.OBSTACLE_COUNT));
  const obstacles = Array.from({ length: R.OBSTACLE_COUNT }, (_, i) => ({
    x: R.OBSTACLE_START + i * obstacleGap,
    type: ['kerucut', 'genangan', 'bajaj', 'ondel'][i % 4],
    hit: false,
  }));

  let distance = 0;
  let y = R.GROUND_Y - R.PLAYER_SIZE;
  let velocity = 0;
  let lives = R.LIVES;
  let love = 0;
  let invulnerable = 0;
  let previous = performance.now();
  let active = true;
  let frameId = 0;

  function jump(event) {
    event?.preventDefault();
    if (!active || window.__phipiwPaused || y < R.GROUND_Y - R.PLAYER_SIZE - 1) return;
    velocity = R.JUMP;
  }

  function onKey(event) {
    if (event.code === 'Space') jump(event);
  }

  function finish() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(frameId);
    canvas.removeEventListener('pointerdown', jump);
    document.removeEventListener('keydown', onKey);
    onFinish(lives <= 0 ? Math.floor(love * 0.5) : love);
  }

  function exit() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(frameId);
    canvas.removeEventListener('pointerdown', jump);
    document.removeEventListener('keydown', onKey);
    onExit();
  }

  function draw(now) {
    if (!active) return;
    const delta = Math.min(100, now - previous);
    previous = now;
    if (!window.__phipiwPaused && !document.hidden) {
      const step = delta / 16.667;
      distance += R.SPEED * monthScale * step;
      velocity += R.GRAVITY * step;
      y = Math.min(R.GROUND_Y - R.PLAYER_SIZE, y + velocity * step);
      if (y >= R.GROUND_Y - R.PLAYER_SIZE) velocity = 0;
      invulnerable = Math.max(0, invulnerable - delta);
    }

    prepareCanvas(canvas);
    ctx.fillStyle = '#9bb9c6';
    ctx.fillRect(0, 0, LOGICAL_W, R.GROUND_Y);
    ctx.fillStyle = '#66846c';
    ctx.fillRect(0, 0, LOGICAL_W, 75);
    ctx.fillStyle = '#65717b';
    ctx.fillRect(0, R.GROUND_Y, LOGICAL_W, LOGICAL_H - R.GROUND_Y);
    ctx.fillStyle = '#EDAE49';
    for (let x = -(distance % 42); x < LOGICAL_W; x += 42) ctx.fillRect(x, R.GROUND_Y + 15, 20, 3);

    for (const heart of hearts) {
      const x = heart.x - distance + R.PLAYER_X;
      if (heart.taken || x < -10 || x > LOGICAL_W) continue;
      ctx.fillStyle = '#D1495B';
      ctx.font = '13px monospace';
      ctx.fillText('♥', x, heart.y);
      if (Math.abs(x - (R.PLAYER_X + R.PLAYER_SIZE / 2)) < 12 && Math.abs(y + R.PLAYER_SIZE / 2 - heart.y) < 16) {
        heart.taken = true;
        love++;
      }
    }

    for (const obstacle of obstacles) {
      const x = obstacle.x - distance + R.PLAYER_X;
      if (obstacle.hit || x < -22 || x > LOGICAL_W) continue;
      ctx.fillStyle = obstacle.type === 'bajaj' ? '#EDAE49' : obstacle.type === 'ondel' ? '#D1495B' : '#2D2A32';
      ctx.fillRect(x, R.GROUND_Y - 13, obstacle.type === 'bajaj' ? 21 : 14, 13);
      ctx.font = '10px monospace';
      ctx.fillText(obstacle.type === 'ondel' ? '☻' : obstacle.type === 'genangan' ? '≈' : '▲', x, R.GROUND_Y - 14);
      const collision = Math.abs(x + 7 - (R.PLAYER_X + R.PLAYER_SIZE / 2)) < 16 && y > R.GROUND_Y - R.PLAYER_SIZE - 3;
      if (collision && invulnerable <= 0) {
        obstacle.hit = true;
        lives--;
        invulnerable = R.INVULNERABLE_MS;
        if (lives <= 0) { finish(); return; }
      }
    }

    if (sprite.complete && sprite.naturalWidth && !(invulnerable > 0 && Math.floor(now / 100) % 2)) {
      ctx.drawImage(sprite, R.PLAYER_X - 5, Math.round(y - 2), R.PLAYER_SIZE + 10, R.PLAYER_SIZE + 10);
    } else if (!sprite.naturalWidth) {
      ctx.fillStyle = '#334E68';
      ctx.fillRect(R.PLAYER_X, y, R.PLAYER_SIZE, R.PLAYER_SIZE);
    }
    progress.style.width = `${Math.min(100, distance / R.DISTANCE * 100)}%`;
    status.textContent = `❤ ${love} · Nyawa ${'♥'.repeat(Math.max(0, lives))}${'♡'.repeat(Math.max(0, R.LIVES - lives))}`;
    if (distance >= R.DISTANCE) { finish(); return; }
    frameId = requestAnimationFrame(draw);
  }

  canvas.addEventListener('pointerdown', jump);
  host.querySelector('.mini-exit').onclick = exit;
  document.addEventListener('keydown', onKey);
  frameId = requestAnimationFrame(draw);
  return () => {
    active = false;
    cancelAnimationFrame(frameId);
    canvas.removeEventListener('pointerdown', jump);
    document.removeEventListener('keydown', onKey);
  };
}
