export function showSaturday(host, choose, played = 0) {
  const remaining = Math.max(0, 2 - played);
  host.innerHTML = `<div class="screen-content classic-screen"><div><small>SABTU · GBK</small><h2>WAKTUNYA BERSAMA</h2><p>${remaining ? `${remaining} minigame tersisa hari ini` : 'Semua minigame hari ini selesai. Besok pilih love dengan uang.'}</p></div><div class="game-cards"><button class="game-card green" data-game="running" ${remaining ? '' : 'disabled'}>01 · LARI<small>Kejar jarak terbaik dan kumpulkan love.</small></button><button class="game-card" data-game="eating" ${remaining ? '' : 'disabled'}>02 · MAKAN<small>Pilih makanan tepat untuk mendapatkan love.</small></button></div><small>Love menaikkan level hubungan.</small></div>`;
  host.querySelectorAll('[data-game]').forEach(button => { button.onclick = () => choose(button.dataset.game); });
}
