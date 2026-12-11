import { LOGICAL_W, LOGICAL_H } from './config.js';
import { characterAsset } from './sprites.js';
import { prepareCanvas } from './canvas.js';

const imageCache = new Map();
function imageFor(character, emotion) {
  const src = characterAsset(character, emotion);
  if (!imageCache.has(src)) {
    const image = new Image();
    image.src = src;
    imageCache.set(src, image);
  }
  return imageCache.get(src);
}

export function createStage(canvas, vars, scene) {
  let layout = scene.stage || { player: 'left', target: 'right', outfit: 'casual' };
  const pendingEnter = new Set(scene.lines.filter(line => line.enter).map(line => line.speaker));
  const chars = {
    player: { id: vars.PLAYER_ID, side: layout.player ?? 'left', visible: layout.player !== false && !pendingEnter.has('player'), progress: 3, exit: false, emotion: 'normal' },
    target: { id: vars.TARGET_ID, side: layout.target ?? 'right', visible: layout.target !== false && !pendingEnter.has('target'), progress: 3, exit: false, emotion: 'normal' },
  };
  let activeSpeaker = null;
  let mouthOpen = false;
  let outfit = layout.outfit || 'casual';
  let last = performance.now();
  let raf = 0;
  let disposed = false;
  const ctx = prepareCanvas(canvas);

  function setLine(line) {
    activeSpeaker = line.speaker === 'player' || line.speaker === 'target' ? line.speaker : null;
    outfit = line.outfit || layout.outfit || 'casual';
    for (const key of ['player', 'target']) {
      const character = chars[key];
      character.emotion = line.speaker === key ? (line.emotion || 'normal') : 'normal';
      if (line.speaker === key && line.enter) {
        character.visible = true;
        character.progress = 0;
        character.exit = false;
      }
      if (line.speaker === key && line.exit) {
        character.visible = true;
        character.progress = 0;
        character.exit = true;
      }
    }
    mouthOpen = false;
  }

  function setMouth(open) { mouthOpen = Boolean(open); }

  function positionFor(character, index) {
    let center = character.side === 'center' ? LOGICAL_W / 2 : character.side === 'left' ? 92 : 228;
    let x = center - 51;
    if (character.progress < 3) {
      const direction = character.side === 'left' ? -1 : 1;
      const offset = (3 - character.progress) * 4 * direction;
      x += character.exit ? offset : -offset;
    }
    return { x, y: 12 + (index === 0 ? 0 : 1) };
  }

  function draw(now) {
    if (disposed) return;
    const delta = Math.min(100, now - last);
    last = now;
    if (!window.__phipiwPaused && !document.hidden && delta >= 0) {
      for (const character of Object.values(chars)) {
        if (character.progress < 3) character.progress = Math.min(3, character.progress + delta / 60);
      }
    }
    prepareCanvas(canvas);
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    for (const [index, key] of ['player', 'target'].entries()) {
      const character = chars[key];
      if (!character.visible) continue;
      const isActive = activeSpeaker === key;
      const pos = positionFor(character, index);
      const breath = !isActive && !window.__phipiwPaused ? Math.sin(now / 480) * 1.2 : 0;
      const alphaStep = Math.min(3, Math.max(1, Math.ceil(character.progress)));
      const fade = character.progress >= 3 ? 1 : alphaStep / 3;
      ctx.save();
      ctx.globalAlpha = (isActive ? 1 : activeSpeaker ? 0.62 : 0.42) * fade;
      ctx.drawImage(imageFor(character.id, character.emotion), Math.round(pos.x), Math.round(pos.y + breath - (isActive ? 4 : 0)), 102, 112);
      if (isActive && mouthOpen) {
        ctx.fillStyle = '#2D2A32';
        ctx.fillRect(Math.round(pos.x + 49), Math.round(pos.y + breath + 63), 4, 3);
        ctx.fillStyle = '#D1495B';
        ctx.fillRect(Math.round(pos.x + 50), Math.round(pos.y + breath + 64), 2, 1);
      }
      if (outfit === 'wedding' && character.visible) drawWedding(ctx, Math.round(pos.x), Math.round(pos.y + breath));
      if (!isActive || !activeSpeaker) {
        ctx.fillStyle = 'rgba(45,42,50,.16)';
        ctx.fillRect(Math.round(pos.x), Math.round(pos.y + breath), 102, 112);
      }
      ctx.restore();
      if (character.exit && character.progress >= 3) character.visible = false;
    }
    raf = requestAnimationFrame(draw);
  }

  function drawWedding(context, x, y) {
    // Pixel ornaments suggest abang-none clothing while keeping the existing portraits.
    context.fillStyle = '#EDAE49';
    context.fillRect(x + 23, y + 83, 56, 5);
    context.fillStyle = '#D1495B';
    context.fillRect(x + 49, y + 78, 5, 22);
    context.fillStyle = '#2D2A32';
    context.fillRect(x + 40, y + 4, 22, 3);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  function resize() { prepareCanvas(canvas); }
  raf = requestAnimationFrame(draw);

  return {
    setLine,
    setMouth,
    destroy() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
    },
  };
}
