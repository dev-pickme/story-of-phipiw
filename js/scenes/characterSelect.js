export function showCharacterSelect(host, choose) {
  host.innerHTML = `<div class="select-screen"><div class="panel"><small>JAKARTA · CERITA LIMA BULAN</small><h2>PILIH CERITAMU</h2><p>Pilih karakter yang menjalani kisah ini.</p></div><div class="character-choice"><div class="character-card" role="button" tabindex="0" data-id="phi"><img src="character_sprites/male/expressions/neutral.png" alt="Phi"><b>A · PHI</b><span>Laki-laki</span></div><div class="character-card" role="button" tabindex="0" data-id="piw"><img src="character_sprites/female/expressions/neutral.png" alt="Piw"><b>B · PIW</b><span>Perempuan</span></div></div></div>`;
  host.querySelectorAll('.character-card').forEach(card => {
    const select = () => choose(card.dataset.id);
    card.onclick = select;
    card.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') select(); };
  });
}
