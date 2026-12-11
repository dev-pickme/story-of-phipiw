import { DAY_NAMES } from '../config.js';
import { characterAsset } from '../sprites.js';

export function showWork(host, character, workDay, onPause) {
  host.innerHTML = `<div class="work-art"><div class="backdrop" data-bg="kantor"></div><img src="${characterAsset(character, 'sit')}" alt="Karakter sedang bekerja"><div class="desk"></div></div><div class="work-hud"><div class="work-head"><span>${DAY_NAMES[workDay]} · HARI KERJA</span><button class="pause-work secondary">JEDA</button></div><p class="working-label">Bekerja...</p><div class="work-progress"><i></i></div><div class="work-days">${Array.from({ length: 5 }, (_, i) => `<i class="${i < workDay ? 'done' : ''}"></i>`).join('')}</div></div>`;
  host.querySelector('.pause-work').onclick = event => { event.stopPropagation(); onPause(); };
  const progress = host.querySelector('.work-progress i');
  const label = host.querySelector('.working-label');
  return {
    progress(value) { progress.style.width = `${Math.max(0, Math.min(100, value * 100))}%`; },
    label(text) { label.textContent = text; },
    coin() {
      const coin = document.createElement('span');
      coin.className = 'pixel-coin';
      coin.textContent = '●';
      host.querySelector('.work-art').append(coin);
      setTimeout(() => coin.remove(), 900);
    },
  };
}
