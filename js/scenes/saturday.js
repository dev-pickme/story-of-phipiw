export function showSaturday(host, choose) {
  host.innerHTML = `<div class="screen-content"><div><small>SABTU · JALAN BARENG</small><h2>PILIH KEGIATAN</h2></div><div class="game-cards"><button class="game-card green" data-game="running">🏃 RUNNING GAME<small>Lari di jalan Jakarta, ambil 20 hati.</small></button><button class="game-card" data-game="eating">🍢 EATING GAME<small>Ambil makanan favorit dan hindari perangkap.</small></button></div><small>Hanya satu minigame tiap Sabtu.</small></div>`;
  host.querySelectorAll('[data-game]').forEach(button => { button.onclick = () => choose(button.dataset.game); });
}
