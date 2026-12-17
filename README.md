PEATGUARD — Simulator Risiko Kebakaran Lahan Gambut

Deskripsi Proyek

PEATGUARD merupakan aplikasi web statis yang dikembangkan untuk memenuhi tugas UAS mata kuliah Sistem Informasi Kehutanan. Aplikasi ini menggunakan konsep Simulator “Bagaimana Jika” sesuai digit terakhir NIM, yaitu 2.

Aplikasi ini digunakan untuk mensimulasikan perubahan risiko kebakaran lahan gambut berdasarkan perubahan kondisi lingkungan, seperti muka air tanah, kelembapan tanah, dan curah hujan.

Fitur Aplikasi

* W1 – Data: Memuat 192 pengamatan Sabangau, tabel data, grafik deret waktu, dan penanda nilai hilang.
* W2 – Imputasi: Membandingkan metode interpolasi linear dan rata-rata bergerak (Moving Average) dengan jendela 5.
* W3 – Evaluasi: Menguji metode imputasi dengan menyembunyikan sekitar 10% nilai valid secara acak-terkendali serta menghitung RMSE dan MAPE.
* W4 – Proyeksi: Memproyeksikan muka air tanah (Water Table/WT) untuk empat langkah berikutnya menggunakan regresi linear berdasarkan 20 titik terakhir.
* W5 – Simulasi Risiko: Mengklasifikasikan risiko ke dalam empat kelas dan memberikan rekomendasi tindakan berdasarkan hasil simulasi.
* W6 – Informasi: Menampilkan metodologi, asumsi, keterbatasan, dan pernyataan bahwa aplikasi bukan alat peringatan dini resmi.

* Tampilan Aplikasi

* **Tampilan Aplikasi**
  1. **Halaman Utama**
     ![Halaman Utama](Screenshots/Halaman%20utama.png)
  2. **Simulasi Risiko**
     ![Simulasi Risiko](Screenshots/simulasi%20Resiko.png)
  3. **Grafik dan Data Pengamatan**
     ![Grafik dan Data Pengamatan](Screenshots/Grafik.png)
  4. **Evaluasi dan Prediksi**
     ![Evaluasi dan Prediksi](Screenshots/Evaluasi.png)
```[cite: 1]


Evaluasi dilakukan dengan membandingkan dua metode, yaitu Linear Interpolation dan Moving Average (jendela 5). Penilaian menggunakan Root Mean Square Error (RMSE) dan Mean Absolute Percentage Error (MAPE).

Variabel	Linear RMSE	Linear MAPE	Moving Average RMSE	Moving Average MAPE
Temperature	1,2365	2,80%	1,2507	2,74%
Water Table	0,0445	1,93%	0,0348	2,30%
Soil Moisture	1,0444	1,31%	0,7229	0,96%
Rainfall	0,0247	1304,54%	0,0217	970,03%

Kesimpulan: Metode Moving Average memberikan hasil lebih baik pada sebagian besar metrik evaluasi, khususnya pada variabel Soil Moisture dan Rainfall. Namun, tidak ada satu metode yang unggul pada seluruh variabel dan metrik. Nilai MAPE Rainfall sangat tinggi karena terdapat nilai aktual yang mendekati nol, sehingga hasil MAPE pada variabel tersebut perlu ditafsirkan dengan hati-hati.

Aturan Klasifikasi Risiko

Klasifikasi risiko kebakaran gambut menggunakan sistem skor berdasarkan kondisi lingkungan sebagai berikut:

1. Pemberian Skor

* Water Table (WT) ≤ −0,4 m: +2 poin.
* Water Table (WT) ≤ −0,6 m: +1 poin.
* Water Table (WT) ≤ −0,8 m: +1 poin.
* Soil Moisture (SM) ≤ 40%: +1 poin.
* Soil Moisture (SM) ≤ 25%: +1 poin.
* Rainfall (Rf) ≤ 0,01: +1 poin.
* Rainfall (Rf) ≤ 0,002: +1 poin.

2. Kategori Risiko

Total Skor	Kategori Risiko
0–1	Rendah
2–3	Sedang
4–5	Tinggi
≥6	Ekstrem

Ambang WT −0,4 m merujuk pada baseline soal UAS dengan acuan PP No. 57 Tahun 2016. Ambang tambahan dan bobot skor lainnya merupakan aturan demonstrasi yang dirancang untuk prototipe aplikasi ini, bukan standar regulasi resmi.

Keterbatasan Aplikasi

Beberapa keterbatasan dalam pengembangan PEATGUARD adalah:

1. Dataset yang digunakan merupakan data sampel pengamatan Sabangau sebanyak 192 pengamatan.
2. Data tidak dilengkapi koordinat geografis sehingga aplikasi belum menampilkan peta lokasi pengamatan.
3. Satuan curah hujan tidak tersedia secara eksplisit dalam file CSV, sehingga nilai ditampilkan mengikuti skala asli dataset.
4. Metode imputasi dapat menghasilkan nilai yang lebih halus dan kurang menggambarkan perubahan lingkungan yang terjadi secara tiba-tiba.
5. Proyeksi menggunakan regresi linear sederhana berdasarkan 20 titik terakhir, sehingga belum menggambarkan seluruh faktor yang memengaruhi kondisi gambut.
6. Aturan klasifikasi risiko merupakan aturan simulasi dan belum dikalibrasi menggunakan data kejadian kebakaran aktual.
7. Hasil aplikasi tidak dapat dijadikan satu-satunya dasar pengambilan keputusan di lapangan.

PEATGUARD bukan merupakan alat peringatan dini kebakaran lahan gambut resmi. Verifikasi dan pengamatan lapangan tetap diperlukan.

Cara Menjalankan di Komputer

1. Ekstrak file ZIP proyek PEATGUARD.
2. Buka folder proyek menggunakan Visual Studio Code (VS Code).
3. Jalankan aplikasi menggunakan ekstensi Live Server atau server statis Python dengan perintah:
    python -m http.server 8000
4. Buka browser dan akses alamat:
    http://localhost:8000

Catatan: Jangan membuka index.html secara langsung menggunakan file:// karena browser dapat memblokir pembacaan file CSV.

Deploy ke Vercel

1. Buat repositori GitHub publik.
2. Unggah seluruh isi folder proyek ke repositori.
3. Pastikan file index.html, app.js, style.css, dan folder data berada di root repositori.
4. Masuk ke Vercel dan pilih Add New → Project.
5. Impor repositori GitHub PEATGUARD.
6. Pilih Framework Preset Other.
7. Kosongkan Build Command dan Output Directory untuk situs statis sederhana.
8. Klik Deploy.
9. Uji aplikasi melalui URL publik menggunakan browser.

Tautan Aplikasi dan Repository

* Aplikasi PEATGUARD: https://peatguardsimulatoruas.vercel.app/
* GitHub Repository: https://github.com/Joy12-code/PEATGUARD_Simulator_UAS

Referensi

1. Mahdiyasa et al. (2025). Ecological Informatics. DOI: https://doi.org/10.1016/j.ecoinf.2025.103532
2. Taufik et al. (2022). Agricultural and Forest Meteorology.
3. Syam’ani (2025). Pemrosesan Citra Penginderaan Jauh Berbasis Python dan Google Earth Engine, Vol. 1: Fundamentals. ULM Press.
4. Peraturan Pemerintah Republik Indonesia Nomor 57 Tahun 2016.
