import { CONFIG } from './config.js';
import { scene, setBackground, renderDialog } from './ui.js';
import { SCRIPT } from './data/script.js';
import { playBeep } from './sound.js';

export function playScene(id, { vars, onComplete = () => {}, allowSkip = false } = {}) {
  let script = SCRIPT[id];
  if (!script) {
    onComplete();
    return;
  }
  if (Array.isArray(script)) script = script[Math.floor(Math.random() * script.length)];

  let lineIndex = 0;
  let timer = null;
  let lineComplete = false;
  let done = false;
  const host = scene();
  host.innerHTML = `<div class="dialog-stage">${setBackground(script.bg)}<div class="dialog-box" role="button" tabindex="0"></div></div>${allowSkip ? '<button class="skip-dialog secondary">LEWATI</button>' : ''}`;
  const box = host.querySelector('.dialog-box');

  function next() {
    if (done) return;
    if (timer) {
      clearInterval(timer);
      timer = null;
      box.querySelector('.dialog-text').textContent = box.querySelector('.dialog-text').dataset.fullText;
      lineComplete = true;
      return;
    }
    if (lineComplete) {
      lineIndex++;
      lineComplete = false;
    }
    if (lineIndex >= script.lines.length) {
      done = true;
      document.removeEventListener('keydown', key);
      onComplete();
      return;
    }

    box.innerHTML = renderDialog(script.lines[lineIndex], vars);
    const text = box.querySelector('.dialog-text');
    const fullText = text.textContent;
    text.dataset.fullText = fullText;
    text.textContent = '';
    let count = 0;
    timer = setInterval(() => {
      text.textContent = fullText.slice(0, ++count);
      if (count >= fullText.length) {
        clearInterval(timer);
        timer = null;
        lineComplete = true;
      }
    }, CONFIG.TYPEWRITER_MS);
  }

  function key(event) {
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault();
      playBeep();
      next();
    }
  }

  box.onclick = () => {
    playBeep();
    next();
  };
  document.addEventListener('keydown', key);
  host.querySelector('.skip-dialog')?.addEventListener('click', () => {
    if (timer) clearInterval(timer);
    timer = null;
    done = true;
    document.removeEventListener('keydown', key);
    onComplete();
  });
  next();
}
