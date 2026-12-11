import { CONFIG } from '../config.js';

export function showSunday(host, state, choose) {
  host.innerHTML = `<div class="screen-content"><div><small>MINGGU · HARI SPESIAL</small><h2>MAU AJAK KE MANA?</h2><p>Saldo uang: <b>Rp ${state.money.toLocaleString('id-ID')}</b></p></div><div class="pack-list">${CONFIG.SUNDAY_PACKS.map(pack => `<div class="pack"><span><b>${pack.name}</b><br>Rp ${pack.price.toLocaleString('id-ID')}<br>❤ ${pack.love}</span><button data-pack="${pack.id}" ${state.money < pack.price ? 'disabled' : ''}>PILIH</button></div>`).join('')}</div><button class="secondary" data-pack="none">LEWATI MINGGU INI</button></div>`;
  host.querySelectorAll('[data-pack]').forEach(button => { button.onclick = () => choose(button.dataset.pack); });
}
