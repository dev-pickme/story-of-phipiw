export function showTitle(host, onStart, onContinue) {
  host.innerHTML = `<div class="title-screen"><div class="title-art">☂ ♡ ☂</div><h1 class="logo">STORY<br>OF PHIPIW</h1><p class="subtitle">Sebuah cerita tentang satu tap.</p><div class="button-row">${onContinue ? '<button class="continue green">LANJUTKAN</button>' : ''}<button class="start">${onContinue ? 'GAME BARU' : 'MULAI'}</button></div><small>JAKARTA · 5 BULAN · 1 CERITA</small></div>`;
  host.querySelector('.start').onclick = onStart;
  host.querySelector('.continue')?.addEventListener('click', onContinue);
}
