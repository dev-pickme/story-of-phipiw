export function showTitle(host, onStart, onContinue) {
  host.innerHTML = `<div class="title-screen"><div class="title-sky"></div><div class="title-cloud cloud-one"></div><div class="title-cloud cloud-two"></div><div class="title-content"><p class="title-kicker">SEBUAH CERITA INTERAKTIF</p><h1 class="logo">THE STORY<br><span>OF PHIPIW</span></h1><p class="subtitle">Tentang dua hati, dan cerita yang tumbuh bersama.</p><div class="button-row">${onContinue ? '<button class="continue green">LANJUTKAN CERITA</button>' : ''}<button class="start">MULAI CERITA</button></div></div><div class="title-city"><img src="level/gbk.png" alt=""><span>JAKARTA · 5 BULAN · 1 CERITA</span></div></div>`;
  host.querySelector('.start').onclick = onStart;
  host.querySelector('.continue')?.addEventListener('click', onContinue);
}
