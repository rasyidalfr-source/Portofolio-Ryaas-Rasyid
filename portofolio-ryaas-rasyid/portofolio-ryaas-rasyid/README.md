# Portofolio — Ryaas Rasyid Al-Fara

Struktur file sudah dipisah agar lebih rapi dan mudah diedit maupun di-deploy ke **GitHub / Vercel**.

## Struktur Folder
```text
portofolio-ryaas-rasyid/
├── index.html              # Kerangka HTML utama halaman & modal
├── css/
│   └── styles.css          # CSS kustom (cursor, spotlight foto hero, marquee, stamp, filter pill, scrollbar)
├── js/
│   ├── tailwind.config.js  # Konfigurasi warna & font Tailwind CSS
│   ├── firebase-sync.js    # Koneksi Firebase Auth & Firestore (sync data, deleteDoc galeri, Guestbook)
│   └── app.js              # Data PORTFOLIO_CONFIG, render section, Live Website Projects, video/Shorts galeri, Lightbox, Quick Editor, Lenis & GSAP
└── videos/                 # Tempat menaruh klip video pendek (.mp4 / .webm), contoh link: videos/klip.mp4
```

## Cara Mengubah Durasi Animasi Masuk (Split-Shutter Preloader)
Buka **`js/app.js`** sekitar **baris 1404** (blok timeline **baris 1422–1440**), lalu naikkan angka `duration` (dalam detik) sesuai kebutuhan:
- `.intro-title` — kecepatan teks nama naik masuk
- `.intro-item` — kecepatan subtitle *Portfolio • Surakarta 2026*
- `counter` — durasi loading bar & persentase `0% → 100%`
- `#intro-shutter-seam` — kecepatan garis aksen oranye membelah tengah
- `#intro-shutter-top` / `#intro-shutter-bottom` — kecepatan layar terbuka seperti *shutter* kamera

## Cara Deploy ke GitHub / Vercel
1. Ekstrak file zip ini.
2. Upload seluruh isi folder (`index.html`, `css/`, `js/`, `videos/`) ke repository GitHub kamu.
3. Hubungkan atau biarkan Vercel melakukan auto-deploy seperti biasa.
4. Untuk mengetes secara lokal, jalankan lewat *Live Server* di VS Code atau `python3 -m http.server` (supaya ES module `firebase-sync.js` tidak terblokir kebijakan CORS `file://`).

## Catatan Quick Editor
- Tekan `Ctrl+E` atau klik nama di navbar 5×, masukkan PIN **`1717`**, lalu login pemilik untuk menyunting & menyimpan perubahan langsung ke Firebase Firestore (**Simpan & Sync**).
