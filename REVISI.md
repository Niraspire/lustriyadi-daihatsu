REVISI — Adopsi Fitur Branch Darrel ke Main
Project: Lustriyadi Daihatsu — Niraspire Labs
Sumber implementasi: branch darrel pada repository Niraspire/lustriyadi-daihatsu
Target implementasi: branch kerja baru yang dibuat dari main
Status: Spesifikasi implementasi dan hardening
Tujuan: Mengadopsi fitur terpilih dari Darrel tanpa mengganti fondasi aplikasi utama atau menggabungkan riwayat Git yang tidak berhubungan.
0. Instruksi utama untuk coding agent
Baca file ini sampai selesai sebelum mengubah kode. Setelah itu audit repository main, struktur database yang sedang digunakan, dan file referensi di branch darrel.

Jangan merge branch darrel ke main. Kedua branch memiliki root commit berbeda dan tidak mempunyai common ancestor. Gunakan darrel sebagai referensi source code, lalu port fitur yang disetujui ke branch baru yang dibuat dari main, misalnya feature/darrel-adoption.

Prinsip kerja:
1. Pertahankan arsitektur, desain, data, autentikasi, dan fitur main yang sudah berjalan.
2. Adopsi fitur secara selektif. Jangan menyalin seluruh branch atau menimpa semua file main dengan file Darrel.
3. Sebelum mengedit file, bandingkan implementasi main dan Darrel serta petakan dependensi setiap fitur.
4. Gunakan komponen, server actions, validasi, dan helper yang sudah ada jika masih sesuai. Hindari duplikasi.
5. Jangan menghapus data, tabel, kolom, route, aset, environment variable, atau konfigurasi yang sudah digunakan.
6. Jangan memasukkan node_modules/, graphify-out/, tsconfig.tsbuildinfo, .next/, .vercel/, file .env, secret, atau cache ke Git.
7. Jangan membuat data kendaraan, spesifikasi, harga, stok, penjualan, testimoni, atau promo fiktif untuk production.
8. Jangan menjalankan schema.sql secara keseluruhan pada database production. Database production sudah memiliki data dan skema yang berkembang melalui migration.
9. Kerjakan satu kelompok fitur pada satu waktu. Jalankan pemeriksaan setelah tiap kelompok agar regresi mudah dilacak.
10. Jangan mengklaim build, test, upload, atau integrasi berhasil sebelum benar-benar menjalankannya.
File referensi Darrel
- Admin account manager: components/admin/AdminUsersManager.tsx
- Vehicle media manager: components/admin/VehicleMediaFields.tsx
- Vehicle detail modal: components/public/VehicleDetailModal.tsx
- Vehicle image slider: components/public/VehicleImageSlider.tsx
- Blob upload route: app/api/upload/blob/route.ts
- Upload client: lib/upload-client.ts
- Blob helpers: lib/blob.ts
- Hero manager: components/admin/HeroManager.tsx
- Vehicle/catalog actions: app/admin/actions.ts
- Vehicle data mapping and query: lib/queries.ts
- Vehicle schema migration Darrel: database/migrations/002_add_vehicle_details_and_gallery.sql
- Pin migration Darrel: database/migrations/001_add_vehicles_is_pinned.sql
1. Fitur yang harus diadopsi
1.1 Vehicle Detail Modal
Tambahkan detail kendaraan yang dibuka ketika pengunjung memilih kartu kendaraan pada katalog. Gunakan modal, bukan membuat marketplace atau alur checkout baru.

Modal harus mendukung:
- Nama model dan varian kendaraan.
- Harga mulai / harga OTR numerik jika memang diberikan oleh client.
- Tahun produksi.
- Kapasitas dan spesifikasi mesin.
- Jenis bahan bakar.
- Transmisi.
- Kapasitas penumpang.
- Dimensi kendaraan.
- Fitur eksterior, interior, dan keselamatan.
- Pilihan warna.
- Daftar varian dan harga setiap varian.
- Galeri foto dan video kendaraan.
- CTA WhatsApp yang menyertakan nama kendaraan dan varian yang sedang dilihat.
Ketentuan UX:
- Jangan menampilkan label atau baris spesifikasi yang nilainya kosong.
- Jangan mengarang spesifikasi, harga, tahun, warna, atau ketersediaan.
- Modal harus bisa ditutup dengan tombol close dan tombol Escape.
- Kunci scroll halaman di belakang modal saat modal terbuka, lalu pulihkan saat modal ditutup.
- Fokus keyboard harus tetap berada dalam konteks modal; kembalikan fokus ke elemen pemicu setelah modal ditutup.
- Perhatikan prefers-reduced-motion.
- Pada mobile, modal harus nyaman discroll dan tidak terpotong viewport.
- Jangan membuka modal ketika pengguna sedang menekan tombol atau kontrol navigasi slider.
1.2 Vehicle Image Slider dan galeri multi-foto
Satu kendaraan mendukung:
- Maksimal 15 foto.
- Foto pertama menjadi gambar utama / cover.
- Urutan foto dapat diubah dari Admin.
- Navigasi next/previous dan thumbnail.
- Swipe pada perangkat touchscreen.
- Autoplay hanya bila sesuai UX dan berhenti saat reduced-motion aktif atau saat pengguna berinteraksi.
- Autoplay tidak boleh mengganggu video yang sedang diputar.
- Gambar memiliki alt text yang bermakna; jangan mengulang nama file sebagai alt text jika tidak informatif.
Saat Admin menghapus atau mengubah urutan foto, pastikan daftar URL yang disimpan tetap konsisten dan foto utama tidak terlepas dari galeri.
1.3 Video kendaraan
Satu kendaraan mendukung maksimal 6 video.
- Format upload: MP4, WebM, atau MOV jika format tersebut didukung penuh oleh browser dan storage.
- Maksimum ukuran file video: 50 MB sesuai konstanta Darrel.
- Simpan URL, judul opsional, dan MIME type pada data video.
- Jangan autoplay video bersuara.
- Jangan mengunduh ulang video dari Facebook/Instagram atau menyimpan konten pihak ketiga tanpa izin.
- Bila URL video eksternal digunakan, pastikan URL merupakan file media langsung atau sumber embed yang memang didukung. Jangan menganggap URL halaman posting sosial sebagai file video.
- Tampilkan fallback yang jelas bila browser tidak dapat memutar format video.
1.4 Vehicle specifications dan variants
Admin dapat mengelola field berikut pada katalog:
- production_year
- engine_capacity
- engine_spec
- fuel_type
- transmission
- seating_capacity
- dimensions
- exterior_features
- interior_features
- safety_features
- available_colors
- variants_json berisi array varian dan informasi harga.
- price_from_idr untuk harga numerik dasar.
Validasi:
- Harga numerik tidak boleh negatif.
- Tahun produksi dibatasi 1990–2100.
- variants_json dan videos_json harus berupa JSON array bila tidak null.
- Semua input teks dibatasi panjangnya dan di-trim.
- Harga yang belum diberikan client harus tetap kosong, bukan diisi perkiraan.
- price_label boleh tetap dipakai untuk label tampilan yang diberikan client; jangan menghapusnya.
1.5 Admin Account Management
Tambahkan halaman Admin Management pada route /admin/admins dengan UI yang konsisten dengan dashboard main.

Fitur:
- Daftar akun Admin.
- Membuat akun Admin.
- Mengubah username / display name sesuai aturan aplikasi.
- Mengubah password dengan hashing yang aman (bcrypt atau mekanisme existing).
- Mengubah status aktif/nonaktif.
- Menghapus akun dengan konfirmasi.
- Menampilkan role, status, waktu login terakhir, serta waktu pembuatan bila tersedia.
- Membuka kembali akun yang terkena lockout.
- Mendukung role admin dan superadmin.
Aturan keamanan wajib:
- Tidak ada registrasi publik.
- Semua create/update/delete/unlock harus memverifikasi sesi dan role di server action, bukan hanya menyembunyikan tombol di UI.
- Hanya superadmin yang boleh mengelola akun Admin lain dan memberikan role superadmin.
- Admin biasa hanya boleh mengelola password akunnya sendiri sesuai kebijakan aplikasi; tidak boleh mengubah role dirinya sendiri.
- Jangan izinkan akun terakhir yang aktif dihapus atau dinonaktifkan.
- Jangan izinkan pengguna menghapus atau menonaktifkan dirinya sendiri jika itu dapat menghilangkan akses admin terakhir.
- Jangan mengembalikan password_hash ke client.
- Setelah akun dinonaktifkan atau dihapus, sesi lama harus ditolak saat otorisasi server berikutnya dilakukan.
- Pastikan pemeriksaan role dilakukan ulang dari database pada operasi sensitif; jangan hanya percaya role dari data client.
- Hindari escalation: payload dari browser tidak boleh menentukan hak akses yang tidak dimiliki session aktif.
1.6 Vercel Blob direct upload
Gunakan @vercel/blob untuk penyimpanan gambar dan video. Neon hanya menyimpan URL serta metadata, bukan binary file.

Folder yang digunakan:
- vehicles/
- promotions/
- gallery/
- hero/
- settings/ bila masih diperlukan oleh bagian aplikasi yang aktif.
Alur upload yang diharapkan:
1. Admin memilih file.
2. Client memeriksa format dan ukuran untuk feedback awal.
3. Server memverifikasi session Admin.
4. Server menghasilkan izin/token upload dengan folder, content type, dan batas ukuran yang diizinkan.
5. File dikirim ke Vercel Blob.
6. URL Blob dikembalikan ke UI.
7. URL baru disimpan ke Neon hanya ketika Admin menyimpan perubahan record.
8. UI menampilkan status, progress, dan error upload.
Ketentuan environment:
- BLOB_READ_WRITE_TOKEN hanya boleh berada di environment server.
- Jangan menambahkan token ke NEXT_PUBLIC_*.
- Local development boleh menggunakan fallback local storage yang sudah ada.
- Production harus menggunakan Vercel Blob; jangan mengandalkan filesystem sementara Vercel.
- Bila Blob belum dikonfigurasi di production, tampilkan pesan yang jelas dan jangan melaporkan upload berhasil.
- Pastikan environment Development dan Production di Vercel memiliki konfigurasi Blob yang benar.
Batas file sesuai implementasi yang diadopsi:
Media	Format	Batas
Gambar	JPEG, PNG, WebP	4 MB
Video	MP4, WebM, MOV	50 MB
Hardening upload:
- Pemeriksaan di browser hanya untuk UX; validasi server tetap wajib.
- Jangan mengandalkan MIME type yang dikirim browser sebagai bukti isi file.
- Untuk upload server-side, periksa magic bytes / signature file.
- Untuk direct-to-Blob upload, pastikan alur callback/validasi setelah upload tidak membiarkan file dengan content type palsu atau ekstensi tidak sesuai dipakai sebagai media aplikasi. Hapus upload yang gagal validasi.
- Batasi folder upload dengan allowlist, jangan menerima pathname bebas dari client.
- Buat nama file unik; jangan gunakan nama file asli sebagai path storage tanpa sanitasi.
- Batasi ukuran dan jumlah file per kendaraan.
- Jangan membuat endpoint publik untuk menghapus Blob.
- Operasi delete hanya boleh menghapus Blob yang memang dikelola aplikasi dan berasal dari domain storage yang dikenali.
- URL eksternal tidak boleh diteruskan ke del() Blob.
- Jangan pernah menghapus file lama sebelum record database berhasil diperbarui.
- Saat record dihapus, kumpulkan URL media terkait dan hapus hanya URL managed yang tidak direferensikan oleh record lain.
- Tangani orphaned uploads: file yang berhasil diupload tetapi form dibatalkan sebelum disimpan harus memiliki mekanisme cleanup atau daftar pending upload yang dapat dibersihkan. Jangan menghapus file yang sudah direferensikan record lain.
1.7 Top 5 kendaraan dengan fitur pin
Gunakan vehicles.is_pinned sebagai penanda pilihan Admin untuk lima kendaraan unggulan di homepage.
- Tidak perlu tabel Top 5 baru.
- Admin dapat pin/unpin kendaraan dari Catalog Manager.
- Maksimal lima kendaraan boleh dipin.
- Hanya kendaraan yang is_published = true yang boleh tampil di homepage.
- Urutan tampil mengikuti sort_order.
- Jika kurang dari lima kendaraan dipin, tampilkan jumlah yang ada; jangan mengisi slot dengan data buatan.
- Jangan menyamakan Top 5 pilihan Admin dengan ranking unit terjual.
- Data penjualan aktual tetap berasal dari monthly_sales dan view vehicle_sales_summary.
1.8 Pertahankan fitur Hero upload by link
Pemeriksaan source code Darrel menunjukkan fitur ini sebenarnya sudah tersedia. Pada components/admin/HeroManager.tsx ada pilihan Upload file dan Upload link, serta pemilih jenis media image / video dan input URL HTTPS. Jangan membuat implementasi kedua atau menghapus kontrol ini saat porting.

Pertahankan dan verifikasi hal berikut:
- Admin dapat memilih Upload file untuk mengirim gambar melalui Vercel Blob / local fallback pada development.
- Admin dapat memilih Upload link untuk memasukkan URL media eksternal.
- Mode link mendukung image dan video sesuai kemampuan rendering yang benar-benar ada.
- URL harus absolute HTTPS, valid, tidak mengandung username/password, dan tidak boleh menunjuk localhost atau alamat jaringan privat.
- Untuk image, URL harus menunjuk file gambar yang bisa diakses publik secara langsung, bukan halaman artikel, halaman preview, atau halaman berbagi file.
- Untuk video melalui elemen <video>, URL harus menunjuk file video langsung dengan MIME type yang sesuai. URL halaman YouTube/Facebook/Instagram bukan direct video file.
- Preview harus tampil sebelum slide disimpan.
- Simpan URL pada hero_slides.media_url; jangan menambah kolom atau tabel khusus hanya untuk URL.
- Bedakan sumber file Blob dan URL eksternal saat cleanup: mengganti/menghapus URL eksternal tidak boleh mencoba menghapus file tersebut dari Blob.
- Jika menggunakan next/image, pastikan domain remote yang didukung dikonfigurasi dengan aman. Jangan menambahkan wildcard host yang tidak diperlukan. Bila memakai elemen <img> untuk URL eksternal dinamis, wajib gunakan loading="lazy", decoding="async", referrerPolicy="no-referrer", alt text, dan fallback error.
- Jangan melakukan server-side fetch ke URL yang dikirim pengguna tanpa perlindungan SSRF. Untuk kebutuhan ini, cukup validasi URL dan tampilkan langsung di browser; jangan membuat proxy gambar bebas.
- Berikan helper text bahwa link harus direct public media URL. Link Google Drive halaman preview / share biasa tidak otomatis merupakan direct image URL.
Tidak perlu migration database untuk fitur ini karena hero_slides.media_url sudah tersedia.
2. Kondisi database Neon production yang sudah diperiksa
Target database yang diperiksa:
- Project: daihatsu-test
- Branch: production
- Database: neondb
2.1 Tabel yang sudah ada dan harus dipakai
- vehicles
- hero_slides
- admin_users
- gallery_items
- promotions
- promotion_vehicles
- monthly_sales
- testimonials
- suggestions
- tabel/view statistik kunjungan
- view vehicle_sales_summary
- view monthly_sales_summary
2.2 Skema yang sudah tersedia sebelum adopsi
vehicles sudah memiliki:
- id, name, variant, description, price_label, image_url
- is_published, sort_order, created_at, updated_at
- category
- price_from_idr
price_from_idr sudah ada dan memiliki CHECK agar nilainya tidak negatif. Jangan menambah kolom duplikat.

hero_slides sudah memiliki:
- id, media_type, media_url, caption, alt_text
- is_published, sort_order, created_at, updated_at
admin_users sudah memiliki:
- id, username, password_hash, is_active
- failed_login_attempts, locked_until, last_login_at
- created_at, updated_at
- display_name, role, created_by
Constraint role sudah membatasi nilai menjadi admin atau superadmin. Tidak perlu membuat tabel akun baru atau menambah kolom role lagi.

gallery_items sudah memiliki:
- id, title, image_url, alt_text
- is_published, sort_order, created_at, updated_at
promotions sudah memiliki:
- id, title, description, poster_url
- starts_at, ends_at, is_published, sort_order
- service_area, terms, applies_to_all_vehicles
Relasi kendaraan-promo sudah memakai promotion_vehicles. Jangan membuat tabel relasi promo baru.

monthly_sales sudah memakai relasi vehicle_id, sales_month, units_sold, dan notes. View vehicle_sales_summary sudah menghitung sold_count per kendaraan. Jangan membuat tabel Top 5 atau tabel ringkasan penjualan duplikat.
2.3 Kondisi record saat audit
Saat pemeriksaan production:
- vehicles: 6 record.
- hero_slides: 5 record.
- gallery_items: 0 record.
- admin_users: 1 record.
- vehicles belum memiliki kendaraan yang di-pin sebelum migration.
Jangan menghapus atau menimpa record yang sudah ada. Jangan menganggap database kosong.
2.4 Migration kendaraan yang telah diterapkan
Migration additive berikut sudah diuji pada branch sementara Neon dan diterapkan ke branch production. Perubahan tidak menambah tabel baru dan tidak menghapus/mengubah record lama.

Kolom yang ditambahkan ke vehicles:
Kolom	Tipe	Tujuan
is_pinned	BOOLEAN NOT NULL DEFAULT FALSE	Pilihan Top 5 Admin
production_year	SMALLINT	Tahun produksi
engine_capacity	VARCHAR(80)	Kapasitas mesin
engine_spec	TEXT	Spesifikasi mesin
fuel_type	VARCHAR(60)	Jenis bahan bakar
transmission	VARCHAR(120)	Transmisi
seating_capacity	VARCHAR(60)	Kapasitas penumpang
dimensions	VARCHAR(200)	Dimensi kendaraan
exterior_features	TEXT	Fitur eksterior
interior_features	TEXT	Fitur interior
safety_features	TEXT	Fitur keselamatan
available_colors	TEXT	Pilihan warna
variants_json	JSONB	Array data varian dan harga
gallery_images	TEXT[]	Daftar URL foto kendaraan
videos_json	JSONB	Array metadata video
Constraint/index yang telah ditambahkan:
- vehicles_production_year_range: tahun harus null atau 1990–2100.
- vehicles_variants_json_array: variants_json harus null atau JSON array.
- vehicles_videos_json_array: videos_json harus null atau JSON array.
- idx_vehicles_pinned_order: index untuk query kendaraan yang dipin dan dipublikasikan.
Penting: Jangan jalankan ulang migration production ini secara manual. Coding agent harus membuat migration file yang tercatat di Git untuk dokumentasi/reproduksibilitas, dengan guard idempotent untuk constraint yang sudah ada. Migration tersebut tidak boleh menghapus data atau mengubah nilai lama.

Contoh DDL yang sudah diterapkan:
ALTER TABLE public.vehicles
  ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS production_year SMALLINT,
  ADD COLUMN IF NOT EXISTS engine_capacity VARCHAR(80),
  ADD COLUMN IF NOT EXISTS engine_spec TEXT,
  ADD COLUMN IF NOT EXISTS fuel_type VARCHAR(60),
  ADD COLUMN IF NOT EXISTS transmission VARCHAR(120),
  ADD COLUMN IF NOT EXISTS seating_capacity VARCHAR(60),
  ADD COLUMN IF NOT EXISTS dimensions VARCHAR(200),
  ADD COLUMN IF NOT EXISTS exterior_features TEXT,
  ADD COLUMN IF NOT EXISTS interior_features TEXT,
  ADD COLUMN IF NOT EXISTS safety_features TEXT,
  ADD COLUMN IF NOT EXISTS available_colors TEXT,
  ADD COLUMN IF NOT EXISTS variants_json JSONB,
  ADD COLUMN IF NOT EXISTS gallery_images TEXT[],
  ADD COLUMN IF NOT EXISTS videos_json JSONB;

-- Constraints berikut sudah ada pada production. Saat membuat migration
-- yang dapat dijalankan ulang, cek pg_constraint sebelum menambahkannya.
ALTER TABLE public.vehicles
  ADD CONSTRAINT vehicles_production_year_range
  CHECK (production_year IS NULL OR (production_year >= 1990 AND production_year <= 2100));

ALTER TABLE public.vehicles
  ADD CONSTRAINT vehicles_variants_json_array
  CHECK (variants_json IS NULL OR jsonb_typeof(variants_json) = 'array');

ALTER TABLE public.vehicles
  ADD CONSTRAINT vehicles_videos_json_array
  CHECK (videos_json IS NULL OR jsonb_typeof(videos_json) = 'array');

CREATE INDEX IF NOT EXISTS idx_vehicles_pinned_order
  ON public.vehicles (is_published, is_pinned, sort_order)
  WHERE is_published = TRUE AND is_pinned = TRUE;
2.5 Skema yang tidak dipakai
- site_settings sudah dihapus dari database production sesuai keputusan pemilik.
- faqs tidak digunakan sebagai tabel; FAQ adalah konten statis di kode.
- Jangan membuat ulang kedua tabel tersebut.
- Jangan membuat tabel baru khusus Top 5, Admin, Hero URL, atau vehicle media selama struktur yang ada masih mencukupi.
2.6 Schema drift yang harus dirapikan di repository
File schema.sql pada Darrel masih mendeklarasikan site_settings, padahal tabel tersebut tidak ada di Neon production dan sudah diputuskan tidak digunakan.

Selain itu, definisi monthly_sales di schema.sql Darrel tidak sama dengan database production. Production menggunakan vehicle_id, sales_month, units_sold, dan notes; view vehicle_sales_summary mengagregasi penjualan berdasarkan kendaraan.

Tugas coding agent:
- Jangan menjalankan schema.sql lama pada production.
- Selaraskan dokumentasi/schema baseline agar mencerminkan keputusan saat ini.
- Hilangkan deklarasi site_settings jika memang tidak ada fitur aktif yang memerlukannya.
- Jangan menambah faqs.
- Pastikan definisi monthly_sales, vehicle_sales_summary, dan view statistik sama dengan skema production yang benar.
- Pertahankan driver @neondatabase/serverless dan query parameterized yang sudah digunakan.
- Jangan mengganti Neon dengan Supabase atau database lain.
3. Detail implementasi database dan data mapping
3.1 Vehicle mapping
Pastikan lib/types.ts, lib/queries.ts, app/admin/actions.ts, dan komponen Admin/Public memakai field baru dengan mapping konsisten.
- image_url tetap menjadi fallback gambar utama / legacy.
- gallery_images menjadi daftar foto tambahan/utama; gunakan helper getVehicleImages yang sudah ada jika sesuai.
- videos_json diparse sebagai array terstruktur dan divalidasi sebelum disimpan.
- variants_json diparse sebagai array terstruktur dan divalidasi sebelum disimpan.
- is_pinned dipetakan sebagai boolean.
- sold_count dibaca dari view vehicle_sales_summary, bukan diasumsikan sebagai kolom biasa di vehicles.
- price_from_idr sudah ada; query tetap memeriksa skema bila aplikasi perlu kompatibel dengan database lama, tetapi production sudah memilikinya.
Jangan menggunakan SELECT * bila query hanya membutuhkan beberapa kolom. Gunakan alias yang konsisten dengan tipe TypeScript.
3.2 Penjualan dan Top 5
- Top 5 homepage adalah daftar editorial berdasarkan is_pinned.
- Grafik / jumlah penjualan harus menggunakan monthly_sales atau vehicle_sales_summary sesuai kebutuhan.
- Jangan mengisi sold_count menggunakan angka acak.
- Jangan membuat trigger atau tabel tambahan untuk Top 5.
- Pastikan pin/unpin memeriksa batas lima kendaraan di server action.
- Saat kendaraan di-unpublish, jangan tampilkan di homepage walaupun masih is_pinned = true.
3.3 Media replacement dan delete
Saat mengganti foto utama, galeri, video, poster promo, atau slide Hero:
1. Validasi media baru.
2. Simpan perubahan record database.
3. Setelah database sukses, hapus media lama yang dikelola aplikasi dan tidak lagi direferensikan.
4. Jangan pernah menghapus URL eksternal.
5. Jika database gagal, jangan hapus media lama.
6. Bila URL yang sama dipakai record lain, jangan menghapus file tersebut.
Untuk kendaraan, bandingkan himpunan URL lama dan baru dari image_url, gallery_images, serta videos_json sebelum melakukan cleanup.
4. Hero Section: file upload dan external URL
Jangan membuat tabel baru. hero_slides.media_url adalah tempat menyimpan hasil Blob URL atau URL eksternal.

Pada Admin Hero Manager, tampilkan dua mode yang jelas:
- Upload file: mengunggah file gambar melalui mekanisme media upload.
- Gunakan URL: menempelkan URL publik dari penyedia eksternal.
Mode URL harus memiliki:
- Pilihan jenis media (image / video) jika renderer mendukung keduanya.
- Input URL dengan validasi HTTPS.
- Preview sebelum menyimpan.
- Pesan kesalahan jika URL tidak dapat dimuat.
- Helper text: gunakan direct public media URL, bukan link halaman preview/share.
- Simpan hasil ke hero_slides.media_url dan media_type.
Untuk image, gunakan URL file gambar langsung seperti .jpg, .png, atau .webp (atau URL CDN image yang mengembalikan image content type). Untuk video, gunakan URL file video langsung seperti MP4/WebM yang dapat diputar oleh browser. Jangan memperlakukan halaman YouTube/Facebook/Instagram sebagai URL file video. Jika ingin embed sosial, itu merupakan fitur terpisah dan di luar scope adopsi ini.

Untuk URL eksternal:
- Wajib HTTPS.
- Tolak URL yang malformed, credentialed URL (username:password@host), localhost, loopback, dan private IP.
- Jangan fetch URL yang dikirim Admin dari server tanpa proteksi SSRF.
- Jangan menghapus asset eksternal dari storage provider.
- Pastikan rendering menangani remote host secara aman dan punya fallback.
Status audit: implementasi Darrel sudah memiliki pilihan Upload file dan Upload link pada HeroManager.tsx. Tugasnya adalah mempertahankan, mengintegrasikan, dan mengetes kontrol tersebut di main, bukan membuat tabel/fitur URL baru.
5. Admin Dashboard dan navigasi
- Tambahkan link Manajemen Admin pada sidebar hanya untuk role yang berhak.
- Tambahkan halaman /admin/admins.
- Jangan tampilkan link pengelolaan Admin kepada role yang tidak berhak.
- Walaupun link disembunyikan, route dan seluruh server action harus tetap memverifikasi authorization.
- Pertahankan bahasa, komponen, spacing, dan visual system dari dashboard utama.
- Gunakan empty state ketika belum ada data, jangan menambahkan seed/test data di production.
- Perhatikan loading state, error state, konfirmasi hapus, dan feedback sukses/gagal.
- Setelah perubahan akun, refresh data yang relevan dan pastikan sesi akun yang dinonaktifkan tidak tetap memiliki akses.
Tidak ada kebutuhan tabel Admin baru. Gunakan admin_users yang sudah ada.
6. Rencana urutan adopsi
Kerjakan secara bertahap:
Tahap 1 — Baseline dan branch
- Pastikan working tree bersih.
- Buat branch feature/darrel-adoption dari main.
- Simpan checkpoint commit sebelum perubahan.
- Baca dan petakan struktur main.
- Bandingkan file Darrel yang disebut pada bagian 0.
- Pastikan .gitignore tetap ada dan mencakup generated files.
Tahap 2 — Database mapping dan migration tracking
- Verifikasi kolom production yang disebut pada bagian 2.
- Tambahkan file migration ke repository sebagai catatan perubahan yang sudah diterapkan.
- Migration harus idempotent: gunakan ADD COLUMN IF NOT EXISTS, CREATE INDEX IF NOT EXISTS, dan guard constraint melalui pg_constraint.
- Jangan menjalankan ulang DDL yang sudah diterapkan pada production.
- Update schema baseline/dokumentasi agar tidak menghidupkan kembali site_settings atau faqs.
- Update tipe dan query kendaraan.
Tahap 3 — Admin catalog dan media
- Adopsi VehicleMediaFields ke Catalog Manager utama.
- Tambahkan input spesifikasi dan variants.
- Tambahkan upload multi-image dan video.
- Pastikan upload, preview, reorder, remove, save, update, dan delete berfungsi.
- Pertahankan image_url untuk backward compatibility.
Tahap 4 — Public vehicle details
- Adopsi VehicleImageSlider.
- Adopsi VehicleDetailModal.
- Integrasikan ke kartu katalog / halaman katalog main.
- Pastikan keyboard, touch, mobile layout, loading, empty state, dan reduced motion berfungsi.
- Uji CTA WhatsApp.
Tahap 5 — Blob dan Hero link
- Adopsi Blob upload route dan client helper tanpa menduplikasi helper existing.
- Pastikan BLOB_READ_WRITE_TOKEN dibaca hanya di server.
- Pertahankan mode Hero Upload file dan Upload link.
- Uji URL image langsung, URL image tidak valid, URL halaman share, dan direct video URL.
- Uji production deployment dengan Blob env tersedia; jangan menganggap keberhasilan local fallback sebagai bukti Blob production bekerja.
Tahap 6 — Admin account management
- Tambahkan /admin/admins dan AdminUsersManager.
- Integrasikan role checks ke route, server actions, dan query.
- Uji admin biasa vs superadmin.
- Uji lockout/unlock, akun nonaktif, akun terakhir, dan sesi yang dicabut.
Tahap 7 — Verifikasi akhir
- Jalankan lint, typecheck, logic tests, dan production build.
- Uji alur di browser.
- Periksa git diff untuk setiap file yang berubah.
- Periksa network request dan console errors.
- Pastikan tidak ada secret, token, .env, node_modules, graphify-out, cache, atau artefak build dalam commit.
- Buat ringkasan fitur yang berhasil, test yang dijalankan, hasil yang gagal, dan risiko tersisa.
7. Acceptance criteria
Catalog dan Vehicle Detail
- Admin dapat menyimpan kendaraan dengan field lama tanpa wajib mengisi spesifikasi baru.
- Admin dapat mengisi spesifikasi dan beberapa varian.
- Admin dapat mengunggah hingga 15 foto dan hingga 6 video per kendaraan.
- Urutan media tersimpan dan tetap sama setelah reload.
- Pengunjung dapat membuka modal detail dari katalog.
- Modal menampilkan data yang benar dan menyembunyikan field kosong.
- Harga/varian/CTA WhatsApp sesuai kendaraan yang dipilih.
- Tidak ada detail palsu bila data belum tersedia.
Blob
- Upload file dari Admin tersimpan di Vercel Blob pada environment production.
- URL Blob disimpan ke Neon setelah record disimpan.
- Token tidak muncul di browser bundle, HTML, log client, atau response API.
- Upload ditolak untuk tipe dan ukuran yang tidak diizinkan.
- Penggantian/penghapusan tidak meninggalkan file lama yang dikelola aplikasi tanpa referensi, sejauh cleanup dapat dipastikan aman.
- URL eksternal tidak pernah dihapus menggunakan API Blob.
- Local fallback hanya digunakan saat development, bukan sebagai storage production.
Hero link
- Mode Upload file berfungsi.
- Mode Upload link berfungsi untuk direct public HTTPS media URL.
- Jenis image/video tersimpan dengan benar.
- Preview dan fallback error berfungsi.
- hero_slides.media_url digunakan; tidak ada tabel atau kolom URL baru.
- URL halaman share/preview yang bukan direct media tidak dinyatakan berhasil bila tidak dapat dirender.
Admin accounts
- Superadmin dapat membuat, mengubah, menonaktifkan, meng-unlock, dan menghapus akun sesuai aturan.
- Admin biasa tidak dapat meningkatkan role atau mengelola akun orang lain.
- Akun terakhir yang aktif tidak dapat dihapus/dinonaktifkan.
- Password hanya disimpan dalam bentuk hash.
- Semua pemeriksaan otorisasi dilakukan di server.
Regression dan kualitas
- Login, logout, dashboard, CRUD katalog, Hero, promo, Gallery, testimoni, saran, dan statistik yang sudah ada di main tidak rusak.
- Data production lama tetap tersedia.
- site_settings dan faqs tidak dibuat ulang.
- Tidak ada perubahan framework atau penambahan dependency yang tidak diperlukan.
- npm run lint, npm run typecheck, npm run test:logic, dan npm run build berhasil; bila ada kegagalan, laporkan apa adanya beserta penyebabnya.
8. Di luar scope
Jangan menambahkan hal berikut tanpa persetujuan terpisah:
- Marketplace, checkout, pembayaran, booking, atau simulasi kredit.
- Sinkronisasi stok dealer real-time.
- CRM, lead scoring, notifikasi, atau workflow penjualan kompleks.
- Social media feed otomatis atau Meta Graph API.
- Upload/transcoding video sosial pihak ketiga.
- AI chatbot.
- Tabel database baru untuk Top 5, FAQ, kontak, logo, atau Hero link.
- Mengganti Neon, Auth.js, Next.js, atau Vercel Blob yang sudah digunakan.
- Refactor besar yang tidak dibutuhkan untuk mengadopsi fitur.
Prioritas akhir: ambil manfaat fitur Darrel, tetapi main tetap menjadi fondasi dan sumber kebenaran proyek Niraspire Labs.