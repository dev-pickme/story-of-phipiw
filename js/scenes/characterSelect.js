export function showCharacterSelect(host, choose) {
  host.innerHTML = `<div class="select-screen"><div class="select-backdrop"></div><div class="select-heading"><small>JAKARTA · CERITA LIMA BULAN</small><h2>PILIH KARAKTER</h2><p>Siapa yang akan menjalani cerita ini?</p></div><div class="character-choice"><button class="character-card" data-id="phi"><span class="character-glow"></span><img src="character_sprites/male/male_default.png" alt="Phi"><b>PHI</b><span>Laki-laki</span><i>PILIH CERITA INI</i></button><button class="character-card" data-id="piw"><span class="character-glow"></span><img src="character_sprites/female/female_default.png" alt="Piw"><b>PIW</b><span>Perempuan</span><i>PILIH CERITA INI</i></button></div></div>`;
  host.querySelectorAll('.character-card').forEach(card => {
    const select = () => choose(card.dataset.id);
    card.onclick = select;
    card.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') select(); };
  });
}
