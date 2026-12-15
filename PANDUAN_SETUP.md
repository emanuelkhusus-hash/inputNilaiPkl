# Panduan Setup & Deploy: Input Nilai PKL (GitHub Pages + Google Spreadsheet)

Aplikasi ini terdiri dari:
- **Frontend Statis** (`index.html`, `rekap.html`, `styles.css`, `app.js`, `rekap.js`, `config.js`) yang di-host gratis di **GitHub Pages**:
  - `index.html`: Halaman input nilai untuk **Siswa**.
  - `rekap.html`: Halaman pencarian & rekap nilai (beserta skor rerata dan foto bukti) untuk **Bapak/Ibu Guru**.
- **Backend Bridge** (`gas/Code.gs`) yang dipasang di **Google Apps Script** pada Spreadsheet **Nilai PKL** Anda.

---

## Bagian 1: Menghubungkan ke Google Spreadsheet

1. Buka Google Spreadsheet **Nilai PKL** Anda.
   Pastikan kolom **A–F** sesuai urutan berikut (baris 1 adalah header):
   - **A:** `Nama Peserta`
   - **B:** `Kelas`
   - **C:** `Nama DUDI`
   - **D:** `Alamat DUDI`
   - **E:** `Pembimbing DUDI`
   - **F:** `Pembimbing Sekolah`
   *(Kolom **G–N** untuk nilai, rata-rata, link foto Drive, waktu input, dan status akan dibuat otomatis oleh script saat siswa pertama mengirim nilai).*
2. Pada menu Spreadsheet, klik **Ekstensi** → **Apps Script**.
3. Hapus seluruh kode default (`function myFunction() {}`) di editor Apps Script.
4. Buka file [gas/Code.gs](gas/Code.gs), salin seluruh isinya, lalu tempel ke editor Apps Script.
   - *(Opsional)* Jika data siswa bukan di tab/sheet pertama, ubah `SHEET_NAME: ''` menjadi nama tab sheet Anda, misalnya `SHEET_NAME: 'Sheet1'`.
5. Tekan **Ctrl + S** (Simpan).
6. Klik tombol **Deploy** (kanan atas) → **New deployment**.
7. Klik ikon roda gigi di samping *Select type*, lalu pilih **Web app**.
8. Atur konfigurasi berikut:
   - **Description:** `API Input Nilai PKL`
   - **Execute as:** `Me` (akun Google Anda)
   - **Who has access:** `Anyone` *(wajib `Anyone` agar siswa bisa mengakses dari GitHub Pages tanpa login Google)*
9. Klik **Deploy**.
10. Jika muncul jendela *Authorize access*:
    - Pilih akun Google Anda.
    - Jika muncul peringatan *"Google hasn't verified this app"*, klik **Advanced** → **Go to ... (unsafe)** → **Allow**.
11. Salin **Web app URL** yang muncul (formatnya `https://script.google.com/macros/s/...../exec`).

> **Catatan jika mengedit `Code.gs` di kemudian hari:**
> Klik **Deploy** → **Manage deployments** → klik ikon pensil (Edit) → ubah *Version* menjadi **New version** → **Deploy** agar URL-nya tetap sama.

---

## Bagian 2: Mengisi URL ke `config.js`

1. Buka file `config.js` di folder proyek ini.
2. Tempelkan URL Web App tadi ke bagian `APPS_SCRIPT_URL`:
   ```js
   APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycb.../exec',
   ```
3. Simpan file `config.js`.

---

## Bagian 3: Upload & Host di GitHub Pages

1. Buat repository baru di GitHub (misal nama: `input-nilai-pkl`), set ke **Public** (agar GitHub Pages gratis aktif).
2. Upload seluruh file frontend ke repository tersebut:
   - `index.html`
   - `rekap.html`
   - `styles.css`
   - `app.js`
   - `rekap.js`
   - `config.js`
   *(Folder `gas/` boleh ikut di-push sebagai dokumentasi atau diabaikan).*
3. Di halaman repository GitHub, masuk ke tab **Settings** → menu **Pages** (di sidebar kiri).
4. Pada bagian **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` (atau `master`), folder `/ (root)`, lalu klik **Save**.
5. Tunggu 1–2 menit lalu refresh halaman Settings → Pages. Link aplikasi web Anda (misal `https://username.github.io/input-nilai-pkl/`) akan muncul dan siap dibagikan ke siswa.

---

## Cara Kerja & Keamanan

- **Pencarian Nama:** Siswa mengetik namanya, lalu data Kelas, Nama DUDI, Alamat DUDI, dan Pembimbing DUDI muncul otomatis. Nama Pembimbing Sekolah **tidak** ditampilkan sebelum divalidasi.
- **Validasi Pembimbing:** Siswa harus memilih Nama Pembimbing Sekolah yang cocok dengan kolom F di baris miliknya. Pengecekan dilakukan di sisi server Apps Script.
- **Input 1 Kali:** Jika kolom Status/Nilai sudah terisi, form terkunci otomatis. Jika siswa salah ketik dan butuh mengulang, guru/admin cukup menghapus isi kolom **G–N** pada baris siswa tersebut di Google Spreadsheet.
- **Foto Bukti Nilai:** Foto dari HP siswa otomatis diperkecil resolusinya di browser agar ringan, lalu disimpan ke folder Google Drive `Bukti Nilai PKL - SMKN 1 Giritontro` dan tautannya masuk ke kolom L.
