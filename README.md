# Etalase PWA — Dukun Excel

Kumpulan shortcut PWA, utilitas web, album screenshot per aplikasi, profil portofolio, kolom tanggapan pengunjung, serta panel Insight (Publik + Admin) dengan integrasi database **Google Sheets (Apps Script)** gratis.

## Struktur Repo
```text
dukunexcel-hub/
├── index.html                  # Etalase, Detail/Album Screenshot, Profil, Tanggapan, Insight
├── style.css                   # Tema Forest Green & Sage + Dark Mode
├── app.js                      # Mode Pengunjung vs Admin, local-first cache, GAS sync, Chart.js
├── manifest.json               # Konfigurasi install PWA
├── sw.js                       # Service Worker (network-first)
├── icon.svg                    # Ikon utama etalase
├── assets/
│   ├── avatar-dukunexcel.jpg   # Avatar 2D profil Dukun Excel
│   └── screenshots/            # Folder untuk menyimpan file screenshot aplikasi (opsional)
├── data/
│   └── apps.json               # Daftar shortcut PWA & album screenshot
├── apps-script/
│   └── Code.gs                 # Backend Google Sheets (APPS, FEEDBACK, ANALYTICS)
└── README.md                   # Panduan deploy & penggunaan
```

## Perbedaan Mode Pengunjung vs Mode Admin
- **Mode Pengunjung (default):** bersih tanpa tombol `+ Tambah`, `Edit`, `Hapus`, atau `Export/Import JSON`. Pengunjung dapat menjelajahi katalog, membuka **Album Screenshot** (foto di samping caption + zoom), mengirim tanggapan, membaca **Profil Portofolio**, dan melihat **Ringkasan Publik** pada tab **Insight**.
- **Mode Admin (klik ikon gembok di header):** masukkan URL `/exec` & `ADMIN_KEY` (atau aktifkan mode admin lokal saat belum terhubung GAS) untuk membuka tombol kelola shortcut, tambah/hapus **screenshot + caption**, Export/Import `apps.json`, Export CSV, grafik tren 7 hari, serta moderasi tanggapan (`VISIBLE`/`HIDDEN`).

## 1. Setup Database Google Sheets (Apps Script)
1. Buat Google Spreadsheet baru.
2. Buka **Extensions → Apps Script**, tempel isi `apps-script/Code.gs`.
3. Ganti `ADMIN_KEY` sesuai password pilihan Anda.
4. Jalankan fungsi `setupDatabase()` sekali untuk membuat tab `APPS`, `FEEDBACK`, dan `ANALYTICS` (kolom `screenshots_json` sudah termasuk).
5. Klik **Deploy → New deployment → Web app**: Execute as **Me**, Who has access **Anyone**.
6. Salin URL `/exec` lalu tempel di menu **Admin** pada web etalase.

## 2. Deploy ke GitHub Pages
1. Upload seluruh isi folder `dukunexcel-hub/` ke repository GitHub Anda (branch `main`).
2. Simpan screenshot aplikasi di `assets/screenshots/` (misal `./assets/screenshots/tahfidh-1.png`) atau pakai URL gambar langsung.
3. Aktifkan **Settings → Pages → Deploy from a branch (`main` / root)**.
