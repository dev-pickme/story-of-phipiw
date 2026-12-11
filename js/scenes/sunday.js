import { CONFIG } from '../config.js';

export function showSunday(host, state, choose) {
  host.innerHTML = `<div class="screen-content classic-screen"><div><small>MINGGU · PILIHAN LOVE</small><h2>HARI SPESIAL</h2><p>Saldo Rp ${state.money.toLocaleString('id-ID')} · love dibeli dengan uang</p></div><div class="pack-list">${CONFIG.SUNDAY_PACKS.map(pack => `<div class="pack"><span><b>${pack.name}</b><br>Rp ${pack.price.toLocaleString('id-ID')}<br>♥ +${pack.love} LOVE</span><button data-pack="${pack.id}" ${state.money < pack.price ? 'disabled' : ''}>BELI</button></div>`).join('')}</div></div>`;
  host.querySelectorAll('[data-pack]').forEach(button => { button.onclick = () => choose(button.dataset.pack); });
}
