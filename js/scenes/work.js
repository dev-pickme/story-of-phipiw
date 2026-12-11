import { DAY_NAMES } from '../config.js';
import { characterAsset } from '../sprites.js';

export function showWork(host, character, workDay, onPause) {
  host.innerHTML = `<div class="work-art"><div class="backdrop" data-bg="kantor"></div><img src="${character === 'phi' ? 'level/room-male.png' : 'level/room-female.png'}" alt="Ruang kerja PhiPiw"><div class="work-avatar"><img src="${characterAsset(character, 'sit')}" alt="Karakter sedang bekerja"></div><div class="desk"></div><div class="office-sign">KANTOR · SENIN — JUMAT</div></div><div class="work-hud"><div class="work-head"><span>PEKAN KERJA · SENIN — JUMAT</span><button class="pause-work secondary">JEDA</button></div><p class="working-label">Bekerja...</p><div class="work-progress"><i></i></div><div class="work-days">${DAY_NAMES.slice(0, 5).map((day, i) => `<span class="${i <= workDay ? 'active' : ''}">${day.slice(0, 3)}</span>`).join('')}</div></div>`;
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
