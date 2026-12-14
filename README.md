<<<<<<< HEAD
# Gizi Scanner — HTML, CSS & JavaScript

Versi ini sudah dirombak dari PHP + MySQL menjadi aplikasi frontend statis. Tidak memerlukan XAMPP, PHP, MySQL, atau proses import SQL.

## Menjalankan aplikasi
1. Ekstrak folder `gizi-scanner`.
2. Buka `index.html` di browser. Untuk hasil paling konsisten, jalankan folder melalui Live Server di VS Code.
3. Buka menu Analisis Makanan untuk mengunggah foto atau mengisi nutrisi manual.

## Fitur
- Dashboard ringkasan kalori, protein, dan karbohidrat hari ini.
- Analisis foto menggunakan Google Gemini API.
- Input nutrisi manual.
- Riwayat dan detail analisis.
- Profil dan target kalori.
- Penyimpanan lokal browser (localStorage).
- Batas 80 catatan dan pembersihan riwayat otomatis saat penyimpanan mendekati batas aplikasi 2 MB.
- Foto tidak disimpan; hanya data nutrisi hasil analisis yang masuk riwayat.

## API Key
1. Buat API Key melalui Google AI Studio.
2. Masukkan API Key Gemini pada kolom di halaman Analisis Makanan.
3. Pilih foto dan tekan Analisis dengan AI.

API Key hanya disimpan dalam variabel JavaScript selama halaman berjalan. Kunci hilang saat halaman dimuat ulang dan tidak masuk ke localStorage, database, atau cache.

**Peringatan keamanan:** browser harus mengirim API Key ke layanan Gemini agar permintaan dapat dilakukan. Pengguna perangkat atau ekstensi browser tertentu dapat memeriksa permintaan melalui Developer Tools. Jangan gunakan pendekatan ini untuk aplikasi publik atau API Key dengan hak akses/kuota sensitif. Untuk aplikasi publik, gunakan backend/proxy aman dan autentikasi.

## Data lokal dan batasan
- Data tersimpan di browser/perangkat yang sama.
- Tidak ada login akun atau sinkronisasi antarperangkat.
- Menghapus data situs/browser dapat menghapus riwayat.
- localStorage tidak cocok untuk menyimpan foto atau file besar. Foto hanya diproses di memori lalu dikirim ke Gemini.
- Aplikasi membatasi riwayat hingga 80 item dan berusaha menjaga data aplikasi di bawah 2 MB. Ini batas internal aplikasi, bukan jaminan kuota browser.
- Cache browser tidak digunakan untuk menyimpan API Key maupun foto.

## Akurasi nutrisi
AI dapat salah mengenali makanan dan memperkirakan ukuran porsi. Selalu periksa hasil. Nilai bukan diagnosis atau saran medis. Input manual lebih tepat bila menggunakan label nutrisi atau sumber komposisi pangan tepercaya.

## File lama
File PHP dan `database.sql` tidak lagi diperlukan. Boleh dihapus setelah memastikan versi statis berjalan.
=======
# gizi-scanner
>>>>>>> b076b76ac3c58861f1c5a4d50023d472caaaf12f
