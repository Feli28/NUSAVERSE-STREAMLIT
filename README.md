# NUSAVERSE untuk Streamlit

Satu aplikasi Streamlit menampilkan UI NUSAVERSE dan menjalankan model Antro. UI HTML, CSS, JavaScript dipaketkan sebagai komponen Streamlit agar layout, kartu, banner, dan Live Cam mengikuti versi NUSAVERSE yang sudah ada. Model dipanggil oleh Python dalam proses Streamlit. Supabase menangani autentikasi dan penyimpanan progres.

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
