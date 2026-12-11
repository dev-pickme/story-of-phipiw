import { CONFIG } from './config.js';
import { scene, setBackground, renderDialog } from './ui.js';
import { SCRIPT } from './data/script.js';
import { createStage } from './stage.js';
import { voice, playSfx } from './audio.js';

const isVoiceChar = char => /[\p{L}\p{N}]/u.test(char);
const isPunctuation = char => /[.,!?…:;]/.test(char);

export function playScene(id, { vars, onComplete = () => {}, allowSkip = false } = {}) {
  let script = SCRIPT[id];
  if (!script) { onComplete(); return; }
  if (Array.isArray(script)) script = script[Math.floor(Math.random() * script.length)];

  let lineIndex = 0;
  let frame = 0;
  let lastInput = -Infinity;
  let characterCount = 0;
  let voiceCount = 0;
  let lineComplete = false;
  let done = false;
  let stage;
  const host = scene();
  const stageMeta = script.stage || { player: 'left', target: 'right', outfit: 'casual' };
  host.innerHTML = `<div class="dialog-stage">${setBackground(script.bg)}<canvas class="stage-canvas" width="320" height="180" aria-hidden="true"></canvas><div class="dialog-box" role="button" tabindex="0"></div></div>${allowSkip ? '<button class="skip-dialog secondary">LEWATI</button>' : ''}`;
  const box = host.querySelector('.dialog-box');
  const canvas = host.querySelector('.stage-canvas');
  stage = createStage(canvas, vars, script);

  function completeLine() {
    const text = box.querySelector('.dialog-text');
    if (text) text.textContent = text.dataset.fullText;
    box.querySelector('.dialog-hint')?.classList.add('ready');
    lineComplete = true;
    stage.setMouth(false);
    voice.stop();
  }

  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(frame);
    document.removeEventListener('keydown', key);
    host.removeEventListener('click', tap);
    stage.destroy();
    voice.stop();
    onComplete();
  }

  function beginLine() {
    if (lineIndex >= script.lines.length) { finish(); return; }
    const line = script.lines[lineIndex];
    box.innerHTML = renderDialog(line, vars, stageMeta);
    stage.setLine(line);
    characterCount = 0;
    voiceCount = 0;
    lineComplete = false;
    const textElement = box.querySelector('.dialog-text');
    const fullText = textElement.textContent;
    textElement.dataset.fullText = fullText;
    textElement.textContent = '';
    let count = 0;
    let elapsed = 0;
    let previous = performance.now();

    function type(now) {
      if (done || lineComplete) return;
      const delta = Math.min(100, now - previous);
      previous = now;
      if (!window.__phipiwPaused && !document.hidden) elapsed += delta;
      const previousChar = fullText[count - 1];
      const delay = isPunctuation(previousChar || '') ? 120 : CONFIG.TYPEWRITER_MS;
      if (elapsed >= delay && count < fullText.length) {
        elapsed -= delay;
        textElement.textContent = fullText.slice(0, ++count);
        const char = fullText[count - 1];
        if (isVoiceChar(char)) {
          characterCount++;
          if (characterCount % 2 === 0 && line.speaker !== 'sfx') {
            voiceCount++;
            const lookAhead = fullText.slice(count).match(/^\s*([?!])/);
            const character = line.speaker === 'player' ? vars.PLAYER_ID : line.speaker === 'target' ? vars.TARGET_ID : null;
            const spoken = voice.blip({
              speaker: line.speaker,
              char,
              emotion: line.emotion || 'normal',
              thought: Boolean(line.thought),
              character,
              punctuation: lookAhead?.[1] || '',
            });
            if (spoken) {
              stage.setMouth(true);
              setTimeout(() => { if (!window.__phipiwPaused) stage.setMouth(false); }, 55);
            }
          }
        } else if (isPunctuation(char)) {
          // Punctuation has its own longer silent interval before the next character.
          elapsed = Math.min(elapsed, 119);
        }
      }
      if (count >= fullText.length) {
        completeLine();
        return;
      }
      frame = requestAnimationFrame(type);
    }
    frame = requestAnimationFrame(type);
  }

  function advance() {
    if (done || window.__phipiwPaused) return;
    if (!lineComplete) {
      cancelAnimationFrame(frame);
      completeLine();
      return;
    }
    lineIndex++;
    beginLine();
  }

  function tap(event) {
    if (event.target.closest('button, input, label, a')) return;
    const now = performance.now();
    if (now - lastInput < CONFIG.DIALOG_DEBOUNCE_MS) return;
    lastInput = now;
    playSfx('click');
    advance();
  }

  function key(event) {
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault();
      const now = performance.now();
      if (now - lastInput < CONFIG.DIALOG_DEBOUNCE_MS) return;
      lastInput = now;
      playSfx('click');
      advance();
    }
  }

  host.addEventListener('click', tap);
  document.addEventListener('keydown', key);
  host.querySelector('.skip-dialog')?.addEventListener('click', event => {
    event.stopPropagation();
    voice.stop();
    finish();
  });
  beginLine();
}
