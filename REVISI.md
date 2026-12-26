REVISI WEBSITE DAIHATSU PURWOKERTO
Repository: Niraspire/lustriyadi-daihatsu
Branch: main

Kerjakan revisi berikut tanpa membuat ulang fitur yang sudah berjalan. Pertahankan data dan desain yang ada, serta hindari penambahan fitur atau teknologi di luar daftar ini.
Prioritas — Bug
1. Perbaiki proses simpan gambar. Upload ke Vercel Blob sudah terdeteksi siap, tetapi setelah menekan Save halaman menampilkan pesan gangguan. Pastikan gambar ter-upload dan URL-nya benar-benar tersimpan ke database. Tampilkan pesan gagal yang jelas bila penyimpanan gagal.
2. Perbaiki tampilan Detail Kendaraan. Modal spesifikasi harus tampil di atas background parallax, bukan tertutup di belakangnya. Pastikan tetap nyaman digunakan di HP.
Revisi tampilan
3. Mode terang dan gelap. Tambahkan pilihan Light/Dark pada website dan panel admin. Tampilan teks, latar, tombol, dan form harus tetap terbaca pada kedua mode.
4. Hero slider di HP. Perbaiki ukuran dan posisi gambar yang terlihat terlalu besar pada layar HP. Pastikan gambar, judul, dan tombol tetap proporsional.
Revisi fitur
5. Ulasan pelanggan. Ganti form Kritik & Saran menjadi form ulasan dengan nama, rating 1–5 bintang, dan komentar. Ulasan yang dikirim pelanggan masuk ke status menunggu persetujuan. Admin cukup memilih Approve atau Reject; admin tidak perlu membuat ulasan sendiri. Hanya ulasan yang di-Approve tampil di website. Pertahankan ulasan lama.
6. Upload banyak gambar di Gallery. Admin dapat memilih beberapa gambar sekaligus. Setiap gambar disimpan sebagai item Gallery sendiri. Gunakan batas dan validasi upload yang sudah ada.
7. Statistik kunjungan. Pastikan aktivitas admin tidak ikut dihitung sebagai kunjungan publik. Gunakan label Page Views jika angka yang dihitung adalah tampilan halaman, bukan pengunjung unik.
8. Keterbatasan panel admin (opsional). Periksa apakah ada fungsi admin yang memang membatasi pengelolaan website. Sampaikan temuan dan perbaiki hanya yang penting; jangan menambah modul baru tanpa kebutuhan jelas.
Catatan
- Jangan menghapus atau merusak data dan fitur yang sudah ada.
- Gunakan solusi paling sederhana yang sesuai dengan struktur project.
- Jangan menambah fitur di luar daftar ini tanpa persetujuan.
- Setelah selesai, pastikan fitur yang direvisi dapat digunakan dan project berhasil di-build.