# PRD — Website Sales Daihatsu Purwokerto

**Versi:** 1.4 · **Status:** Draft implementasi · **Prototype:** Vercel + Neon

## Ringkasan

Website profil dan katalog untuk sales Daihatsu di Purwokerto/Banyumas. Tujuannya membantu calon pelanggan melihat informasi kendaraan, promo, galeri, testimoni, serta beberapa video pilihan dari akun sosial sales, lalu menghubungi sales melalui WhatsApp. Website ini milik sales independen dan bukan situs resmi Daihatsu.

## Pengguna

- **Pengunjung:** melihat konten publik dan menghubungi sales; tidak perlu akun.
- **Admin:** satu akun untuk mengelola konten melalui dashboard; tidak ada registrasi publik atau multi-role.

## Scope V1

### Website publik

Buat satu landing page responsif dengan navigasi, hero, profil sales, katalog, promo, galeri, testimoni, video media sosial pilihan, kontak, dan footer. Katalog maksimal lima model; setiap kartu menampilkan nama, foto, ringkasan, harga jika diberikan klien, dan tombol konsultasi WhatsApp. Tidak perlu halaman detail kendaraan atau fitur marketplace. Promo menampilkan judul, deskripsi, poster, dan periode; promo di luar periode aktif tidak ditampilkan sebagai promo aktif. Galeri dan testimoni hanya menampilkan konten yang diterbitkan. Bagian video menampilkan beberapa postingan publik Facebook/Instagram yang dipilih klien dari postingan pinned. Setiap video mengacu pada permalink tertentu dan ditampilkan melalui embed resmi jika didukung; bukan feed otomatis, bukan postingan terbaru, dan tidak mengikuti perubahan pin secara otomatis. Daftar URL video disimpan sebagai konfigurasi statis di proyek, bukan di database atau Admin Dashboard. Jika pilihan video diganti, developer memperbarui konfigurasi dan melakukan deployment ulang. Sertakan tautan ke postingan asli sebagai fallback bila embed gagal. Jangan mengunduh, mengunggah, atau menyimpan file video.

WhatsApp menggunakan nomor dan pesan awal dari pengaturan website. SEO dasar mencakup metadata, Open Graph, sitemap, robots.txt, URL yang rapi, dan alt text; jangan menjanjikan peringkat pencarian.

### Admin

Buat dashboard untuk satu admin dengan halaman login yang memiliki tepat dua input: username dan password. Username awal yang disiapkan adalah `supriyadi`; password baru ditentukan oleh pemilik melalui proses setup yang aman dan tidak boleh ditulis di repository, PRD, prompt, SQL, atau `.env.example`. Gunakan tabel `admin_users` pada Neon untuk menyimpan username dan password hash (bcrypt atau algoritma password-hashing yang direkomendasikan), bukan password asli. Gunakan Auth.js Credentials Provider dengan sesi JWT/cookie yang aman, atau mekanisme setara yang sudah ada di repository; jangan membangun autentikasi dari nol jika library yang sesuai sudah tersedia. Sesi memiliki masa berlaku terbatas, cookie `HttpOnly`, `Secure` pada production, dan `SameSite=Lax`. Validasi kredensial dan otorisasi dilakukan di server. Lindungi setiap Server Action/Route Handler yang mengubah data; middleware atau menyembunyikan tombol saja tidak cukup. Batasi percobaan login secara sederhana dan berikan jeda/lockout sementara setelah beberapa kegagalan. Tidak ada halaman registrasi, reset password publik, multi-user, atau role management.

Setelah login, admin dapat mengelola maksimal lima kendaraan, promo, item galeri, dan testimoni; mengatur publish/unpublish dan urutan tampil; serta mengubah profil sales, teks hero, nomor WhatsApp, area layanan, dan tautan sosial. Admin tidak mengelola video media sosial karena daftar video berasal dari konfigurasi statis. Form memiliki validasi, konfirmasi hapus, dan pesan berhasil/gagal. Dashboard cukup menampilkan ringkasan sederhana; jangan membuat analytics, CRM, booking, atau activity log kompleks.

## Database dan penyimpanan

Gunakan **Neon PostgreSQL** sebagai satu-satunya database aplikasi. Jangan gunakan Supabase atau MySQL. Struktur awal dibuat dari file `database/schema.sql` yang disimpan di repository dan dapat dijalankan melalui Neon SQL Editor. Gunakan enam tabel saja: `admin_users`, `vehicles`, `promotions`, `gallery_items`, `testimonials`, dan `site_settings`. `site_settings` hanya memiliki satu record. Terapkan primary key UUID pada tabel konten/admin, foreign key hanya jika memang diperlukan, timestamp `created_at` dan `updated_at`, serta index sederhana untuk konten publik dan urutan tampil. Aturan maksimal lima kendaraan divalidasi pada aplikasi; jangan membuat trigger atau sistem tambahan khusus untuk aturan ini.

Gunakan driver resmi `@neondatabase/serverless` untuk query dari server Next.js. `DATABASE_URL` harus memakai pooled connection string Neon untuk request aplikasi di Vercel. Gunakan direct/unpooled connection hanya untuk operasi administrasi atau migrasi yang memerlukannya. Semua query dijalankan di server, memakai parameterized query/tagged template; jangan pernah mengirim connection string atau kredensial database ke browser. Jangan menambahkan ORM atau lapisan repository generik kecuali repository saat ini sudah memakainya dan ada alasan jelas untuk mempertahankannya. Tidak perlu RLS karena database hanya diakses oleh backend menggunakan kredensial server; jangan membuat endpoint database publik.

Neon hanya menyimpan data terstruktur, bukan file gambar. Untuk prototype gunakan **Vercel Blob** sebagai penyimpanan foto kendaraan, poster promo, galeri, dan hero. Simpan URL/path aset di kolom database; jangan menyimpan binary gambar di PostgreSQL. Batasi upload pada format gambar yang diizinkan (JPEG, PNG, WebP) dan ukuran maksimum sekitar 4 MB untuk jalur server-upload sederhana. Validasi sesi admin, tipe MIME, dan ukuran file sebelum upload. Hapus file lama dari Blob saat aset diganti/dihapus agar tidak menumpuk. Simpan `BLOB_READ_WRITE_TOKEN` hanya sebagai environment variable server.

## Arsitektur prototype

Deploy satu aplikasi Next.js ke Vercel. Website publik dan dashboard menggunakan repository, aplikasi, deployment, dan domain yang sama; admin berada di route `/admin/login` dan `/admin` dengan layout terpisah. Jangan membuat aplikasi admin terpisah, subdomain, domain kedua, microservices, atau backend terpisah. Pertahankan framework, struktur, dan dependensi yang sudah benar di repository. Untuk prototype, siapkan environment server-side minimal berupa `DATABASE_URL`, `AUTH_SECRET`, dan `BLOB_READ_WRITE_TOKEN`; `DIRECT_URL` atau `DATABASE_URL_UNPOOLED` bersifat opsional untuk pekerjaan database langsung/migrasi. Jangan menulis nilai rahasia di `.env.example`; cukup cantumkan nama dan deskripsi placeholder. Pastikan `.env.local` diabaikan Git.

Vercel hanya menjadi hosting prototype. Belum perlu membeli hosting production. Saat aplikasi dipindahkan nanti, Neon dan Vercel Blob dapat tetap digunakan; host baru harus mendukung runtime Node.js/Next.js, koneksi HTTPS keluar ke Neon, serta environment variables. Jangan mengasumsikan shared hosting PHP biasa dapat menjalankan Next.js.

## Konten yang disediakan klien

Klien menyediakan logo/aset brand, foto kendaraan, nama model/varian, deskripsi dan harga jika ingin ditampilkan, materi promo, testimoni beserta izin publikasi, URL postingan publik yang dipilih dari pinned Facebook/Instagram, profil sales, area layanan, nomor WhatsApp, dan tautan sosial. Jangan mengarang harga, spesifikasi, promo, testimoni, rating, atau klaim sebagai kanal resmi Daihatsu. Jika URL video belum diberikan, sembunyikan bagian video sampai konten tersedia.

## Kualitas minimum

Semua operasi tulis harus memverifikasi sesi admin di server. Validasi input dan file di server; query harus terparameterisasi. Jangan mengekspos `DATABASE_URL`, `AUTH_SECRET`, atau `BLOB_READ_WRITE_TOKEN` ke browser. Pastikan halaman responsif, navigasi keyboard, alt text, serta loading, empty, error, dan not-found state. Lazy-load gambar dan embed; jangan autoplay video. Jalankan lint, typecheck, build, dan tes browser yang tersedia untuk halaman publik, login, akses tanpa izin, CRUD, publish/unpublish, dan upload. Jangan mengklaim tes berhasil bila belum dijalankan.

## Di luar scope V1

Upload/hosting/transcoding MP4, feed sosial otomatis, sinkronisasi status pinned, pengelolaan video di admin, Meta Graph API/OAuth, Compare Cars, simulasi kredit, filter lanjutan, integrasi stok dealer, booking, CRM, lead intelligence, analytics penjualan, pembayaran, multi-admin/role, notifikasi, Customer Suggestions Kanban, dan maintenance rutin. Perubahan di luar scope perlu persetujuan biaya dan waktu.

## Kriteria selesai

Website publik dan Admin Dashboard berjalan pada satu aplikasi/domain Vercel; login dua kolom username/password berfungsi untuk satu admin; seluruh tabel dapat dibuat dari `database/schema.sql`; admin dapat mengelola modul yang disetujui; pengunjung hanya melihat konten yang diterbitkan; data dan gambar tetap tersedia setelah redeploy; CTA WhatsApp benar; video hanya menampilkan permalink yang dipilih klien dan memiliki tautan fallback; tidak ada kredensial/secret di repository; serta pemeriksaan build dan tes minimum yang tersedia berhasil.
