# NUSAVERSE untuk Streamlit

Satu aplikasi Streamlit menampilkan UI NUSAVERSE dan menjalankan model Antro. UI HTML, CSS, JavaScript dipaketkan sebagai komponen Streamlit agar layout, kartu, banner, dan Live Cam mengikuti versi NUSAVERSE yang sudah ada. Model dipanggil oleh Python dalam proses Streamlit. Supabase menangani autentikasi dan penyimpanan progres.

## Challenge dan Profile

- Quick Quiz berisi 8 round × 5 soal. Setiap jawaban benar memberi 10 poin, hingga 400 poin.
- Guess the Picture berisi 8 round × 2 soal gambar. Setiap jawaban benar memberi 25 poin, hingga 400 poin.
- Round 1 langsung terbuka di tiap mode. Jawaban yang salah bisa dicoba lagi di soal yang sama. Setiap soal hanya memberi poin sekali. Menyelesaikan semua soal dalam round membuka round berikutnya.
- Setiap 50 poin gabungan membuka satu keping puzzle. Semua 16 keping terbuka pada 800 poin.
- Home mencatat mode terakhir dan menampilkan round serta soal berikutnya. Profile menampilkan nama, email, skor, koleksi badge dari mini quiz Explore, dan keping puzzle yang sudah terbuka.

Kode memakai ID soal dan tabel progres yang sudah ada. ZIP ini sudah berisi 40 soal teks dan 16 soal ilustrasi yang bisa kamu ganti. Ilustrasi soal contoh dibuat dengan AI. Profile memakai latar yang disediakan pemilik proyek.

## Cara menambah atau mengganti soal

1. Buka `frontend/challenge-questions.js`. Bagian `quick` untuk Quick Quiz dan `picture` untuk Guess the Picture. Komentar `// Round 1` sampai `// Round 8` menandai awal tiap round.
2. Ganti isi slot yang sudah tersedia dengan pertanyaanmu. Pertahankan urutan dan ID: `0–39` untuk `quick` dan `0–15` untuk `picture`. ID dimulai dari nol di tiap mode dan dipakai untuk menyimpan jawaban benar. Jika pemain sudah menjawab ID tertentu, mengganti isi slot tersebut tidak membuat pemain mengulangnya.
3. Isi `prompt` dengan kalimat soal dan `options` dengan empat pilihan berbeda. Isi `answer` dengan teks pilihan yang benar persis, termasuk kapitalisasi dan tanda baca. Huruf A–D tampil otomatis.
4. Untuk soal gambar, masukkan gambar ke `frontend/assets/challenge/`, lalu isi `visual` dengan lokasi relatif dari folder `frontend`, misalnya `assets/challenge/tongkonan.webp`. Isi gambar dapat berupa WebP, PNG, atau JPG. Pakai nama file huruf kecil tanpa spasi.
5. Jalankan `python tools/bundle_images.py` dari folder yang berisi `app.py` setelah menambah atau mengganti gambar. Buka ulang aplikasi dan uji jawaban benar, jawaban salah, dan perpindahan ke round berikutnya.

Contoh ganti slot pertama di bagian `quick`:

```js
{
  id: 0,
  prompt: "Dari mana alat musik Pa’pompang berasal?",
  options: ["Jawa", "Toraja", "Papua", "Kalimantan"],
  answer: "Toraja",
},
```

Contoh ganti slot pertama di bagian `picture` setelah menyimpan gambar Tongkonan:

```js
{
  id: 0,
  prompt: "Apa nama rumah adat pada gambar ini?",
  options: ["Joglo", "Tongkonan", "Baileo", "Honai"],
  answer: "Tongkonan",
  visual: "assets/challenge/tongkonan.webp",
},
```

Isi 5 slot per round di `quick` dan 2 slot per round di `picture`. Pertahankan jumlah slot agar seluruh round bisa dimainkan dan skor maksimal tetap 800.

### Mengganti latar Profile

Ganti `frontend/assets/profile-background.webp` dengan gambar vertikal milikmu memakai nama dan format yang sama, lalu jalankan ulang `python tools/bundle_images.py`.

## Siapkan model dan Supabase

1. Salin `antro_own_1738_svm.pkl` dan `antro_own_1738_scaler.pkl` dari backend NUSAVERSE ke folder `models/`. Jika punya `face_landmarker.task`, salin ke folder itu juga. MediaPipe akan mencoba mengunduhnya saat pertama diperlukan jika belum ada.
2. Gunakan proyek Supabase yang sudah dipakai. Untuk proyek Supabase baru, jalankan `supabase/schema.sql` lebih dulu untuk membuat tabel `public.profiles` dan RPC autentikasi. Jika proyekmu sudah memakai skema akun NUSAVERSE, lewati langkah skema awal. Jika progres belum dipasang, jalankan `supabase/progress.sql` di SQL Editor. Jika sebelumnya sudah dipasang, gunakan tabel dan fungsi yang sama.
3. Masukkan tiga nilai dari `.streamlit/secrets.example.toml`. Gunakan Project URL dan publishable key Supabase. Gunakan URL aplikasi utama tanpa query atau hash untuk `PUBLIC_APP_URL`.
4. Di **Supabase → Authentication → URL Configuration**, tambahkan dua redirect untuk URL aplikasi: `https://nama-app.streamlit.app/?auth=confirm` dan `https://nama-app.streamlit.app/?auth=recovery`. Untuk uji lokal tambahkan dua URL dengan basis `http://localhost:8501/`. Jika domain frontend lama masih dipakai, pertahankan juga redirect yang diperlukan untuk domain itu.

## Jalankan lokal

Gunakan Python 3.11. Di PowerShell, dari folder yang berisi `app.py`:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .streamlit/secrets.example.toml .streamlit/secrets.toml
.\.venv\Scripts\python.exe -m streamlit run app.py
```

Isi nilai sebenarnya di `.streamlit/secrets.toml` sebelum membuka aplikasi. Buka `http://localhost:8501` melalui browser untuk login dan uji Upload from Gallery, Take a Photo, dan Live Cam.

## Deploy publik di Streamlit Community Cloud

- Push isi paket ke repo GitHub yang dapat diakses layanan Streamlit. Masukkan kedua file model asli. `.streamlit/secrets.toml` lokal diabaikan oleh Git.
- Di Community Cloud, pilih repo itu dan `app.py` sebagai main file. Pilih Python 3.11 di Advanced Settings dan tambahkan nilai Secrets. Pakai domain `.streamlit.app` deployment sebagai `PUBLIC_APP_URL`.
- Setelah deploy, uji login, satu foto, dan Live Cam dari URL publik. Kamera membutuhkan HTTPS dan izin browser. Besar RAM yang dibutuhkan bergantung pada dependensi model dan jumlah sesi.

Paket mencakup logo proyek dan banner Home. Ilustrasi pembuka Detect bisa ditambahkan sebagai `frontend/assets/detect-intro.webp` bila tersedia. Gambar wajah dikirim melalui sesi Streamlit untuk diproses sementara dalam memori. Hasil adalah estimasi model dan tidak menentukan identitas.
