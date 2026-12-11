# Story of PhiPiw

Fondasi game visual novel dan minigame retro berlatar Jakarta. Game memakai HTML, CSS, JavaScript ES modules, Canvas, dan `localStorage`; tidak memerlukan build tool atau framework.

## Menjalankan game di ChatGPT

Di PowerShell lokal, dari folder proyek jalankan:

```powershell
.\run-local.ps1
```

Lalu buka `http://127.0.0.1:4173` di browser ChatGPT. Launcher memakai Node bawaan dan server hanya mendengarkan koneksi lokal; tidak perlu build tool atau paket tambahan. Progres tersimpan dengan key `phipiw_save_v1` di browser.

## Alur GitHub dan Vercel

Remote GitHub: `https://github.com/dev-pickme/story-of-phipiw.git`, dengan `main` sebagai branch dasar. Setiap perubahan dikerjakan di branch baru `codex/<nama-tugas>` dan dikirim ke `origin`; jangan mengubah `main` langsung. Integrasi Vercel yang sudah terhubung membuat Preview otomatis ketika branch dikirim. `/deploy` di chat ini meminta deployment Preview untuk branch aktif; produksi hanya dilakukan jika diminta secara eksplisit.

## Mengubah konfigurasi

Angka keseimbangan ada di [js/config.js](js/config.js): durasi dan kisaran gaji kerja, jumlah minggu, hadiah love Sabtu, paket Minggu, ambang level dan ending, serta kecepatan minigame. `MAX_LOVE_TOTAL` dihitung dari bulan, minggu, dan hadiah maksimum; nilai bawaan adalah 640.

## Menambah dialog

Tambahkan scene pada objek `SCRIPT` di [js/data/script.js](js/data/script.js). Scene memiliki `bg` dan `lines`; tiap baris berisi `speaker` (`narrator`, `player`, `target`, atau `sfx`) serta `text`. Gunakan `{PLAYER}` dan `{TARGET}` untuk nama karakter. Untuk variasi acak, beri beberapa object scene dalam array.

## Catatan implementasi

- Tampilan game memakai bidang logis 320×180 (16:9) dengan penskalaan terpusat; perangkat portrait menampilkan instruksi rotasi dan menjeda permainan. Tombol layar penuh mencoba mengunci orientasi landscape bila browser mendukung.
- Dialog ditampilkan di atas panggung canvas. Karakter pembicara diperbesar, ekspresinya mengikuti baris naskah, dan dialog memakai blip suara sintetis yang dapat dimute atau diatur volumenya dari menu jeda.
- Hari kerja berlangsung 5 detik per hari. Gaji acak dibayarkan sekali setelah hari selesai; progres waktu berhenti saat permainan dijeda, tab tersembunyi, atau perangkat portrait.
- Sprite dan portrait Phi/Piw memakai aset dari `character_sprites/` pada pemilihan karakter, HUD, dialog, layar kerja, Running Game, dan Eating Game.
- Latar kota, halte, kantor, warung, kafe, dan stasiun menggunakan ilustrasi CSS sederhana; canvas minigame juga berupa gambar pixel sederhana.
- Minigame Running menggunakan jalur deterministik dengan 20 hati; Eating memakai 20 item favorit dan jumlah perangkap acak sesuai konfigurasi.
- Aset visual tambahan seperti hujan animasi, detail gedung, gerobak, serta adegan pesta pernikahan masih berupa placeholder minimalis.
- Tombol “Lihat Ending Lain” menampilkan ending yang sudah terbuka; untuk membuka ending lain, mulai permainan baru dan raih persentase yang berbeda.
- Google Fonts dimuat dari luar; bila tidak tersedia, font fallback monospace akan dipakai.
