# PEATGUARD — Simulator Risiko Kebakaran Lahan Gambut

Aplikasi web statis untuk UAS Sistem Informasi Kehutanan. Konsep tampilan mengikuti digit terakhir NIM **2: Simulator “Bagaimana Jika”**.

## Fitur
- W1: memuat 192 pengamatan Sabangau, tabel, grafik deret waktu, dan penanda nilai hilang.
- W2: imputasi interpolasi linear dan rata-rata bergerak (jendela 5).
- W3: evaluasi dengan menyembunyikan sekitar 10% nilai valid secara acak-terkendali; menghitung RMSE dan MAPE.
- W4: proyeksi WT empat langkah menggunakan regresi linear 20 titik terakhir.
- W5: klasifikasi risiko empat kelas dan rekomendasi tindakan.
- W6: metodologi, asumsi, keterbatasan, dan pernyataan bukan alat peringatan resmi.

## Menjalankan di komputer
1. Ekstrak ZIP.
2. Buka folder proyek di VS Code.
3. Jalankan dengan ekstensi **Live Server**, atau jalankan server statis:
   - Python: `python -m http.server 8000`
4. Buka `http://localhost:8000`.

Jangan membuka `index.html` langsung dengan `file://` karena browser dapat memblokir pembacaan CSV.

## Deploy ke Vercel
1. Buat repositori GitHub publik baru.
2. Unggah seluruh isi folder ini (pastikan `index.html`, `app.js`, `style.css`, dan folder `data` berada di root repositori).
3. Masuk ke Vercel, pilih **Add New → Project**, lalu impor repositori GitHub.
4. Framework Preset: **Other**. Build Command dan Output Directory dapat dikosongkan untuk situs statis sederhana.
5. Klik Deploy. Uji URL publik dari browser tanpa login.

## Aturan klasifikasi risiko (skor buatan untuk prototipe)
- WT ≤ −0,4 m: +2; WT ≤ −0,6 m: +1; WT ≤ −0,8 m: +1.
- SM ≤ 40%: +1; SM ≤ 25%: +1.
- Rf ≤ 0,01: +1; Rf ≤ 0,002: +1.
- Skor 0–1 Rendah; 2–3 Sedang; 4–5 Tinggi; ≥6 Ekstrem.
- Ambang WT −0,4 m merujuk baseline soal UAS (PP No. 57 Tahun 2016). Batas tambahan dan bobot skor adalah aturan demonstrasi yang dirancang untuk tugas ini, bukan standar regulasi.

## Catatan penting
- Dataset `data/sabangau_sample.csv` disertakan tanpa mengarang atau mengubah pengamatan.
- Satuan curah hujan tidak tersedia di CSV; nilai ditampilkan mengikuti skala asli dataset.
- Metode imputasi dan proyeksi adalah pendekatan sederhana untuk pembelajaran.
- Aplikasi ini bukan alat peringatan dini resmi. Verifikasi lapangan tetap diperlukan.

## Referensi
- Mahdiyasa et al. (2025), *Ecological Informatics*, DOI: 10.1016/j.ecoinf.2025.103532.
- Taufik et al. (2022), *Agricultural and Forest Meteorology*.
- Syam’ani (2025), *Pemrosesan Citra Penginderaan Jauh Berbasis Python dan Google Earth Engine, Vol. 1: Fundamentals*, ULM Press.
- PP No. 57 Tahun 2016 (rujukan ambang muka air tanah pada soal UAS).
