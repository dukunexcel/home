# Etalase PWA — Dukun Excel

Etalase & kumpulan shortcut PWA karya Dukun Excel dengan fitur:
- **Logo Dukun Excel** sebagai ikon utama header, profil, dan PWA (`assets/logo-dukunexcel.png`).
- **Akses Link Publik / Privat:** setiap aplikasi bisa disetel **Publik** (pengunjung bisa langsung buka link) atau **Privat** (URL disembunyikan di server Apps Script & tombol **Buka** dikunci untuk pengunjung, sementara screenshot & video promo tetap publik).
- **Video Promo / Iklan APK:** mendukung link YouTube/Shorts, Google Drive, atau file `.mp4` di `assets/videos/`.
- **Ikon Unik per PWA:** mendukung emoji, URL ikon langsung dari repo masing-masing, atau file lokal di `assets/icons/`.
- **Album Screenshot (Foto + Caption di samping) & Zoom Lightbox.**
- **Tab Profil Portofolio Dukun Excel** (pendidikan, pengalaman, skala keahlian).
- **Kolom Tanggapan & Insight** (ringkasan publik + moderasi & tren 7 hari khusus Admin).

## Cara Login Admin
1. Buka halaman GitHub Pages yang sudah live.
2. Klik tombol gembok **Admin** di pojok kanan atas.
3. Masukkan **URL Web App Apps Script (`/exec`)** dan **`ADMIN_KEY`** yang ada di `apps-script/Code.gs` (default: `dukunexcel-admin`).
4. Klik **Verifikasi & Masuk**.

## Jika Sudah Deploy `Code.gs` Versi Lama
1. Ganti isi `Code.gs` dengan versi terbaru ini, simpan.
2. Jalankan fungsi `setupDatabase()` sekali (kolom `visibility` & `video_url` akan otomatis ditambahkan).
3. Klik **Deploy → Manage deployments → Edit (ikon pensil) → Version: New version → Deploy** agar URL `/exec` tetap sama.
