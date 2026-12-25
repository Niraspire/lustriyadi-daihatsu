# REVISI — Website Sales Daihatsu Purwokerto

Dokumen ini berisi arahan revisi dan implementasi untuk coding agent. Gunakan sebagai tambahan terhadap `PRD.md`, `DESIGN.md`, dan struktur aplikasi yang sudah ada. Jangan mengganti atau menulis ulang dokumen proyek secara keseluruhan tanpa alasan.

## 0. Instruksi utama untuk coding agent

1. Periksa repository, `PRD.md`, `DESIGN.md`, `package.json`, struktur Next.js, komponen yang sudah ada, skema database aktual, dan implementasi autentikasi sebelum mengubah apa pun.
2. Pertahankan arsitektur satu aplikasi Next.js dengan Neon PostgreSQL. Jangan membuat microservice, aplikasi admin terpisah, atau menambahkan dependency besar jika fitur dapat dibuat dengan teknologi yang sudah digunakan proyek.
3. Jangan mengasumsikan tabel/kolom database masih sama dengan dokumentasi lama. Cocokkan kode dengan skema Neon yang benar-benar aktif. Audit production terbaru menunjukkan tabel `site_settings` dan `faqs` SUDAH TIDAK ADA; jangan query, buat ulang, atau migrasikan keduanya.
4. Gunakan data aktual. Jangan membuat statistik pengunjung, stok, penjualan, testimoni, atau konten pelanggan palsu untuk mengisi UI. Tampilkan empty state yang layak jika data belum tersedia.
5. Implementasikan revisi secara konsisten dengan pola kode yang sudah ada. Jangan membuat tabel baru jika tabel yang tersedia dapat digunakan.
6. Jangan menjalankan operasi database destruktif atau menghapus data produksi. Jika perlu perubahan skema, buat migration yang aman dan jelaskan dampaknya terlebih dahulu.
7. Setelah implementasi, jalankan lint, type-check, dan build yang tersedia di repository. Perbaiki error yang disebabkan oleh perubahan ini.
8. Di akhir pekerjaan, laporkan file yang diubah, perubahan skema/migration (jika ada), hasil pemeriksaan, dan hal yang masih memerlukan konfirmasi.

## 1. Homepage dan susunan section

Pertahankan homepage sebagai landing page sales yang ringkas, premium, responsif, dan berorientasi pada konsultasi WhatsApp. Urutan section yang direncanakan:

1. Hero banner slideshow — memenuhi layar awal, dengan headline, deskripsi singkat, dan CTA menuju katalog atau WhatsApp.
2. Profil sales — foto, nama, ringkasan profil, serta kontak.
3. Mobil unggulan / Top 5 — lima kendaraan yang dipilih Admin melalui fitur pin.
4. Promosi — promo dan poster yang sedang berlaku.
5. Gallery — gunakan spesifikasi khusus pada bagian 2 dokumen ini.
6. Testimoni — hanya tampilkan testimoni yang benar-benar tersimpan dan telah disetujui.
7. FAQ — konten statis di kode aplikasi, bukan dikelola melalui database.
8. Kontak dan footer — WhatsApp, media sosial, alamat/map jika informasi telah dikonfirmasi, serta kredit “Development & Design By” dengan logo kecil Niraspire Labs.

Tambahkan tombol WhatsApp mengambang yang tetap mudah dijangkau saat halaman di-scroll. Pastikan tidak menutupi tombol, konten penting, atau navigasi pada layar kecil.

Website ini adalah website sales pribadi/mandiri, bukan website resmi Daihatsu. Jangan menggunakan copywriting atau elemen yang memberi kesan sebagai website korporat resmi Daihatsu.

## 2. Revisi Gallery — dua baris marquee bergerak berlawanan

Gunakan gambar referensi Gallery yang diberikan di percakapan sebagai inspirasi komposisi, bukan batas jumlah gambar. Komposisi tiga gambar pada baris atas di referensi bukan ketentuan final. Gallery harus terasa seperti editorial photo wall dengan ukuran gambar bervariasi dan gerakan horizontal yang halus.

### 2.1 Layout

- Buat section Gallery dengan heading di tengah.
- Gunakan tampilan gelap/hitam seperti referensi jika tetap cocok dengan identitas visual keseluruhan website. Jaga kontras teks dan kontrol.
- Buat dua baris gambar horizontal (dua track marquee) dengan banyak item, bukan carousel tiga gambar yang berhenti pada setiap slide.
- Baris atas bergerak ke kanan secara terus-menerus.
- Baris bawah bergerak ke kiri secara terus-menerus.
- Target komposisi baris atas sekitar lima kartu gambar dalam rentang track yang terlihat. Dua gambar di area tepi boleh terlihat sebagian/terpotong oleh batas viewport agar memberi kesan track terus berjalan. Pemotongan tersebut harus disengaja melalui `overflow: hidden`, bukan karena gambar atau layout rusak.
- Baris bawah juga berisi beberapa gambar dengan komposisi ukuran berbeda. Gunakan campuran landscape dan portrait/narrow tiles untuk menghasilkan ritme visual seperti referensi.
- Jangan mengunci jumlah item Gallery menjadi tiga. Jumlah gambar harus mengikuti data Gallery yang tersedia.
- Jaga jarak antar-gambar konsisten. Gunakan `object-fit: cover` dan rasio gambar yang terkontrol agar komposisi tetap rapi.
- Pada mobile, pertahankan dua arah gerak jika performa memungkinkan, tetapi sesuaikan tinggi, lebar kartu, jarak, dan kecepatan. Jangan sampai halaman memiliki horizontal scrollbar.

### 2.2 Gerakan dan interaksi

- Gerakan kedua baris bersifat continuous/infinite loop, halus, tanpa jeda mendadak atau lompatan visual ketika loop kembali ke awal.
- Baris atas bergerak ke kanan; baris bawah bergerak ke kiri. Jangan membalik arah keduanya.
- Saat pointer masuk/hover ke area Gallery secara keseluruhan, hentikan sementara animasi kedua baris. Saat pointer keluar, animasi dilanjutkan.
- Pertimbangkan `:focus-within` agar animasi juga berhenti ketika pengguna keyboard berinteraksi dengan Gallery.
- Ketika pointer hover pada satu gambar, tampilkan overlay gelap tipis dengan transisi halus. Tampilkan caption/text hanya jika item tersebut memang memiliki caption. Jika tidak ada caption, jangan tampilkan teks kosong, placeholder, atau label buatan.
- Caption harus tetap terbaca dan tidak menutupi subjek gambar secara berlebihan.
- Sediakan state focus yang setara untuk aksesibilitas keyboard.
- Pada perangkat touch yang tidak memiliki hover, pastikan caption tetap dapat diakses (misalnya melalui tap atau saat membuka gambar), bukan bergantung pada hover saja.
- Klik gambar dapat membuka lightbox/modal untuk melihat gambar lebih besar. Lightbox memiliki tombol tutup, navigasi sebelumnya/berikutnya bila tersedia, dukungan tombol Escape, alt text, dan penanganan fokus yang wajar. Jangan membuat lightbox jika ada komponen setara yang sudah tersedia di proyek; gunakan kembali.
- Hormati `prefers-reduced-motion`. Jika pengguna meminta pengurangan gerakan, matikan marquee otomatis atau tampilkan grid statis yang tetap rapi.
- Jangan menambahkan library animasi baru sebelum memeriksa apakah project sudah menggunakan library yang memadai. CSS animation/transform lebih diutamakan untuk marquee sederhana.

### 2.3 Sumber konten Gallery

- Gallery harus mengambil daftar gambar dari tabel `gallery_items` yang sudah ada, setelah coding agent memeriksa kolom aktualnya.
- Gunakan hanya item yang dipublikasikan/aktif.
- Schema aktual `gallery_items` memiliki kolom `title` (nullable) dan `alt_text` (nullable), bukan `caption`. Gunakan `title` sebagai teks/label opsional yang dapat ditampilkan saat hover; jangan mengasumsikan kolom `caption` ada atau membuat query ke kolom tersebut. Gunakan `alt_text` untuk aksesibilitas. Jangan mengarang teks.
- Jika gambar kurang dari jumlah ideal untuk membuat marquee berulang, jangan menciptakan record database atau gambar palsu. Tampilkan jumlah gambar yang ada dengan layout fallback yang tetap baik; jika perlu, gandakan elemen secara visual di DOM untuk membuat loop mulus, tanpa menggandakan record di database.
- Jika belum ada gambar, tampilkan empty state yang sesuai di Admin dan sembunyikan section Gallery publik atau gunakan fallback visual statis tanpa gambar palsu. Audit production terakhir menunjukkan `gallery_items` masih kosong.

## 3. Penyimpanan gambar — development dan production tanpa Vercel Blob

Jangan menyimpan file gambar sebagai Base64 atau binary `BYTEA` di Neon PostgreSQL. Database hanya menyimpan metadata dan path/URL file. File gambar disimpan di filesystem hosting yang writable dan persisten.

### 3.1 Saat development/testing lokal

- Untuk pengujian lokal, simpan file upload di komputer developer pada folder project, misalnya `public/uploads/gallery/`.
- Database Neon menyimpan path relatif seperti `/uploads/gallery/<nama-file-unik>.webp`, bukan isi file, path absolut komputer, atau Base64.
- Folder upload lokal harus dibuat otomatis jika belum ada.
- Abaikan file upload hasil testing dari Git (tambahkan aturan `.gitignore` yang tepat). Jangan memasukkan foto upload pengguna/client ke commit repository.
- Perlu diingat: jika Neon digunakan bersama oleh beberapa environment, record/path di Neon tidak otomatis membuat file lokal tersedia di komputer lain atau server production. File harus berada di filesystem environment yang melayani URL tersebut.

### 3.2 Saat production di hosting sendiri

- Gunakan direktori upload pada hosting yang memiliki izin tulis dan bersifat persistent. Lokasi direktori harus dapat dikonfigurasi melalui environment variable (misalnya `UPLOAD_DIR`), dengan default development yang aman.
- Pastikan file tetap ada setelah restart aplikasi dan deployment/release baru. Jangan menganggap folder build sementara atau filesystem ephemeral sebagai penyimpanan permanen.
- Jika hosting tidak menyediakan persistent writable storage atau file tidak dapat disajikan secara publik dengan aman, laporkan blocker dan ajukan opsi object storage yang kompatibel. Jangan diam-diam memindahkan file ke `BYTEA`/Base64.
- Jangan mengasumsikan Vercel Blob digunakan. Proyek ini tidak menargetkan deployment Vercel untuk penyimpanan gambar.

### 3.3 Keamanan upload

- Endpoint upload hanya dapat digunakan oleh Admin yang sudah terautentikasi dan berwenang.
- Validasi jenis file berdasarkan MIME dan konten file, bukan hanya ekstensi. Utamakan JPEG, PNG, dan WebP. Tolak SVG yang tidak disanitasi.
- Terapkan batas ukuran upload yang masuk akal dan konsisten dengan hosting.
- Gunakan nama file unik yang dibuat server; jangan gunakan nama/path dari pengguna secara langsung sebagai lokasi penyimpanan.
- Cegah path traversal, akses file di luar direktori upload, dan upload file yang bukan gambar.
- Simpan metadata yang memang diperlukan (path, caption, alt text, sort order, status publikasi) di `gallery_items`.
- Saat Admin menghapus gambar, tangani penghapusan file dan record secara konsisten. Hindari menghapus file yang masih direferensikan record lain.

Sebelum mengubah kode upload, periksa apakah mekanisme upload lokal sudah tersedia di proyek. Gunakan kembali jika aman dan sesuai.

## 4. Halaman katalog dan Top 5

### 4.1 Halaman katalog

Buat/sempurnakan halaman `/katalog` untuk menampilkan semua kendaraan yang dipublikasikan.

- Sediakan pencarian berdasarkan nama dan varian.
- Sediakan filter kategori berdasarkan kolom kategori yang benar-benar tersedia.
- Tampilkan gambar, nama, varian, dan label harga jika datanya tersedia.
- Jangan melakukan filter numerik berdasarkan `price_label` yang berupa teks. Schema production saat ini sudah memiliki kolom numerik `price_from_idr BIGINT NULL` dengan CHECK non-negatif; gunakan hanya jika filter harga numerik memang dibutuhkan.
- Setiap kartu kendaraan memiliki CTA konsultasi WhatsApp dengan konteks kendaraan yang dipilih.
- Tampilkan empty state yang baik ketika tidak ada hasil.
- Pastikan halaman responsif dan tidak memuat seluruh data secara berlebihan.

### 4.2 Top 5 kendaraan unggulan

- Top 5 di homepage adalah pilihan editorial Admin melalui fitur pin, bukan tabel baru dan bukan otomatis sama dengan ranking penjualan.
- Gunakan tabel `vehicles` yang sudah ada dan `sort_order` jika sesuai.
- Schema production saat ini belum memiliki kolom `is_pinned`; yang tersedia adalah `sort_order` dan `is_published`. Jika fitur pin diperlukan, buat migration kecil untuk menambahkan `is_pinned BOOLEAN NOT NULL DEFAULT false` pada `vehicles`, setelah mengikuti alur migration proyek. Jangan membuat tabel Top 5 tersendiri. Gunakan `sort_order` untuk urutan di antara kendaraan yang dipin.
- Batasi homepage menjadi maksimal lima kendaraan yang dipin dan dipublikasikan. Jika kurang dari lima, tampilkan jumlah yang tersedia.
- Ranking penjualan aktual, bila ditampilkan, harus tetap dihitung dari `monthly_sales`/view terkait dan diberi label yang jelas. Jangan mencampur ranking penjualan dengan pilihan pin Admin.

## 5. Fitur Lihat Stock — jangan overbuild

Fitur Lihat Stock sudah menjadi kebutuhan yang dibahas, tetapi detail granularitas stok belum diputuskan. Karena itu:

- Audit terakhir tidak menemukan tabel stok khusus. Jangan menyimpulkan bahwa stok tersedia hanya karena ada tabel `vehicles`; schema `vehicles` tidak memiliki kolom kuantitas stok.
- Jangan membuat sistem inventaris dealer lengkap, pencatatan nomor rangka/VIN, atau tabel unit individual tanpa spesifikasi dan persetujuan terpisah.
- Jangan menampilkan jumlah stok fiktif.
- Jika model data stok belum tersedia, jangan mengarang data atau mengklaim stok real-time. Implementasikan bagian katalog yang sudah jelas terlebih dahulu dan laporkan bahwa integrasi data stock menunggu keputusan model data.

## 6. Animasi parallax dan scroll storytelling homepage

Terapkan efek scroll yang memberi kesan section berikutnya naik dari bawah dan menumpuk/menutupi section sebelumnya secara bertahap. Ini adalah efek layering/stacking, bukan sekadar fade-in pada setiap section.

- Hero dimulai dalam komposisi fullscreen dengan slideshow.
- Saat pengguna scroll, hero dapat bergerak lebih lambat daripada konten di depannya untuk menghasilkan parallax yang halus.
- Section tertentu dapat menggunakan sticky/pinned behavior sehingga terasa tertahan sementara section berikutnya naik menutupinya.
- Gunakan stacking secara selektif pada section utama saja; jangan membuat semua section sticky karena dapat membuat halaman panjang, berat, dan membingungkan.
- Konten section harus tetap dapat dibaca, tidak saling menutupi secara permanen, dan tidak menyebabkan scroll trap.
- Gunakan reveal animation yang singkat dan halus untuk judul, deskripsi, dan gambar ketika masuk viewport. Hindari animasi berulang yang mengganggu.
- Count-up hanya boleh digunakan untuk angka yang bersumber dari data nyata. Jika tidak ada data, sembunyikan statistik atau tampilkan informasi non-numerik; jangan memakai angka dummy.
- Pastikan semua efek parallax/stacking memiliki fallback untuk mobile dan `prefers-reduced-motion`. Pada perangkat kecil, sederhanakan atau matikan efek berat jika diperlukan.
- Jaga performa: utamakan `transform` dan `opacity`, hindari animasi layout mahal, dan jangan memasang event listener scroll yang memicu render React pada setiap frame jika tidak diperlukan.

## 7. Admin Dashboard

Perbaiki tampilan dashboard agar lebih ringkas dan mudah digunakan tanpa mengubah alur bisnis yang sudah berfungsi.

- Ringkas kartu-kartu statistik agar tidak memenuhi seluruh viewport.
- Grafik kunjungan memiliki pilihan tampilan yang mudah dipahami, misalnya grafik dan ringkasan angka/tabel sederhana, sesuai data yang tersedia.
- Tampilkan metrik sesuai arti datanya. `daily_page_views` mencatat page views, bukan otomatis unique visitors. Jangan menyebut page views sebagai unique visitors.
- Pada pengelolaan katalog, sediakan tampilan list dan grid/icon jika tidak membuat UI terlalu kompleks. Pertahankan pencarian dan aksi utama.
- Pastikan Admin dapat mengatur pin Top 5 dengan jelas.
- Pertahankan CRUD yang sudah ada untuk data yang memang dikelola dari dashboard (kendaraan, hero slides, promosi, gallery, testimoni, dan data penjualan sesuai implementasi yang tersedia).
- Jangan menambahkan CRUD untuk konten statis seperti FAQ, kontak, logo, dan map jika memang diputuskan tidak perlu dikelola Admin.

## 8. Audit dan perbaikan Login Page setelah penghapusan `site_settings`

Status database production yang sudah diverifikasi: tabel `site_settings` dan `faqs` tidak ditemukan (`to_regclass` menghasilkan NULL). Tidak ada view di schema `public` yang definisinya merujuk ke kedua tabel tersebut. Login page harus diperiksa dan diperbaiki agar tidak memiliki ketergantungan pada `site_settings`.

1. Audit seluruh kode login, layout autentikasi, server actions/route handlers, middleware, Auth.js callbacks, dan query database yang berjalan saat halaman login dibuka atau saat proses login.
2. Cari semua referensi ke `site_settings` di seluruh aplikasi, khususnya login page/layout login. Hapus query dan ketergantungan runtime terhadap tabel yang sudah tidak ada. Jika halaman publik masih membutuhkan nama/logo/kontak, gunakan konfigurasi statis atau aset lokal.
3. Gunakan branding statis dari konfigurasi aplikasi atau aset lokal di `public` untuk logo/nama yang ditampilkan pada login page. Sediakan fallback yang aman jika aset tidak tersedia.
4. Autentikasi Admin harus tetap menggunakan tabel `admin_users` dan mekanisme verifikasi password hash yang sudah digunakan aplikasi. Jangan mengganti sistem autentikasi tanpa alasan teknis yang kuat.
5. Pastikan halaman login dapat dirender pada schema production saat ini. Login tidak boleh melakukan query ke `site_settings`. Jangan membuat ulang tabel tersebut untuk memperbaiki login.
6. Periksa bahwa role Admin (`admin`/`superadmin` sesuai constraint schema aktual) diproses konsisten dalam JWT/session dan pemeriksaan akses route. Jangan menganggap role tersedia di session sebelum memverifikasinya.
7. Pastikan halaman login memiliki state loading, error message yang aman, validasi input, dan tampilan responsif. Jangan membocorkan apakah username tertentu terdaftar atau menampilkan detail internal database kepada pengguna.
8. Jangan menambahkan kredensial default lemah, hardcode password, menampilkan `password_hash`, atau melakukan reset akun secara otomatis.
9. `site_settings` dan `faqs` sudah tidak ada di production. Jangan membuat ulang keduanya, jangan mengembalikan ketergantungan aplikasi ke tabel tersebut, dan jangan menjalankan DROP/ALTER database production dari proses build.
10. Verifikasi alur: halaman login terbuka, Admin yang valid dapat masuk, kredensial salah ditolak dengan pesan aman, session bertahan sesuai konfigurasi, dan route admin tetap terlindungi.

Penting: kondisi database production sudah diperiksa pada 25 Desember 2026: `site_settings` dan `faqs` tidak ada; tidak ada view `public` yang merujuk keduanya. Tetap periksa schema pada environment yang digunakan aplikasi (local/staging/production) karena bisa berbeda. Jika masih ada kode yang query tabel tersebut, perbaiki kode; jangan membuat tabel pengganti secara otomatis.

## 9. SEO, aksesibilitas, dan kualitas akhir

- Gunakan heading hierarchy yang benar, alt text gambar yang bermakna, metadata halaman, canonical yang sesuai, sitemap, dan robots configuration sesuai struktur proyek.
- Gambar harus memiliki ukuran/rasio yang sesuai dan loading strategy yang wajar. Lazy-load gambar di bawah fold, tetapi jangan menunda gambar hero utama secara tidak perlu.
- Pastikan kontras teks, fokus keyboard, label tombol, dan interaksi touch dapat digunakan.
- Jangan mengorbankan Core Web Vitals demi animasi. Prioritaskan LCP, CLS, dan INP yang baik.
- Uji setidaknya viewport mobile dan desktop, termasuk Gallery ketika pointer hover, keluar dari Gallery, fokus keyboard, lightbox, dan reduced-motion.

## 10. Kriteria selesai

Revisi dapat dianggap selesai jika:

- Homepage mengikuti susunan section terbaru dan Gallery memiliki dua marquee yang bergerak berlawanan arah.
- Animasi Gallery berhenti ketika pointer berada di area Gallery; hover gambar menampilkan overlay dan caption hanya jika tersedia.
- Pengunjung dapat melihat gambar lebih besar melalui lightbox jika fitur tersebut diterapkan.
- File gambar tidak disimpan sebagai binary/Base64 di Neon. Saat development file berada di filesystem lokal; database hanya menyimpan path dan metadata.
- Kode upload aman dan hanya dapat digunakan Admin.
- Halaman `/katalog` menampilkan kendaraan aktual dengan pencarian/filter yang sesuai schema.
- Top 5 menggunakan pin pada data kendaraan, bukan tabel terpisah.
- Stok tidak dibuat-buat dan tidak dibangun menjadi inventaris kompleks tanpa keputusan model data.
- Efek parallax/stacking berjalan halus dan memiliki fallback untuk mobile serta reduced-motion.
- Login page tidak lagi bergantung pada `site_settings` dan autentikasi Admin tetap berfungsi pada schema production yang tidak memiliki `site_settings` maupun `faqs`.
- Tidak ada error lint, type-check, atau build yang diperkenalkan oleh revisi ini.


## 11. Snapshot schema Neon production (hasil audit 25 Desember 2026)

Target yang diperiksa: project `daihatsu-test`, database `neondb`, branch `production` (`br-withered-haze-biek9t89`). Jadikan ini baseline audit, tetapi tetap verifikasi ulang sebelum implementasi karena schema dapat berubah.

- `site_settings`: TIDAK ADA.
- `faqs`: TIDAK ADA.
- `gallery_items`: ada; kolom `id`, `title`, `image_url`, `alt_text`, `is_published`, `sort_order`, `created_at`, `updated_at`. Tidak ada kolom `caption`.
- `vehicles`: ada; mencakup `category`, `price_label`, `price_from_idr`, `is_published`, `sort_order`. Belum ada `is_pinned` dan belum ada kolom kuantitas stok.
- `hero_slides`: ada; mencakup `media_type`, `media_url`, `caption`, `alt_text`, `is_published`, `sort_order`.
- `monthly_sales`: ada; relasi ke `vehicles`, unique per kendaraan/bulan. View `vehicle_sales_summary` dan `monthly_sales_summary` juga ada.
- `daily_page_views`: menyimpan `page_views` per tanggal dan path; bukan unique visitors. View ringkasan harian/bulanan tersedia.
- Tabel lain yang ada: `admin_users`, `promotion_vehicles`, `promotions`, `suggestions`, `testimonials`.
- Record count saat audit: `admin_users` = 1; `vehicles` = 0; `gallery_items` = 0; `hero_slides` = 0; `monthly_sales` = 0; `promotions` = 0; `testimonials` = 0.
- Tidak ditemukan view pada schema `public` yang merujuk ke `site_settings` atau `faqs`.

Jangan menghapus tabel lain berdasarkan snapshot ini. Jangan membuat seed data palsu. Untuk Top 5 pin, ajukan migration `vehicles.is_pinned` sebagai perubahan skema terpisah dan terkontrol. Untuk Gallery, gunakan `gallery_items.title` sebagai teks opsional yang tampil saat hover dan `image_url` sebagai referensi file; database tidak menyimpan isi binary gambar.
