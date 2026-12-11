import { MAX_LOVE_TOTAL } from '../config.js';

const names = { happy: 'Cinta Satu Tap', gebetan: 'Sedang Mengetik...', teman: 'Teman Seperjalanan', kenalan: 'Tap yang Terlupakan' };

export function showCredits(host, ending, state, onReplay, onOther) {
  const percent = Math.floor(state.love / MAX_LOVE_TOTAL * 100);
  host.innerHTML = `<div class="ending-screen"><small>KREDIT AKHIR</small><div class="panel credits"><h2>${names[ending]}</h2><b>TAMAT: ${ending.toUpperCase()}</b><p>Love: ❤ ${state.love} / ${MAX_LOVE_TOTAL} (${percent}%)</p><p>Total uang diperoleh: Rp ${state.lifetimeMoney.toLocaleString('id-ID')}</p><p>Level akhir: ${['', 'Kenalan', 'Teman', 'Gebetan', 'Pasangan'][state.finalLevel || 1]}</p><div class="button-row"><button class="replay">MAIN LAGI</button><button class="secondary other">LIHAT ENDING LAIN</button></div></div></div>`;
  host.querySelector('.replay').onclick = onReplay;
  host.querySelector('.other').onclick = onOther;
}
