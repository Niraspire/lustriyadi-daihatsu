# DESIGN.md — Daihatsu Personal Sales Website

> Dokumen ini mendefinisikan kebutuhan produk, struktur informasi, alur pengguna, perilaku fitur, dan persyaratan fungsional untuk website personal sales kendaraan Daihatsu.
>
> **Batas dokumen:** tidak menetapkan visual style, warna, tipografi, font, bentuk komponen, dekorasi, shadow, radius, gradient, animasi, atau motion. Seluruh keputusan visual ditentukan secara terpisah oleh designer.

---

## 1. Project Overview

### 1.1 Product Description

Website pemasaran dan katalog kendaraan untuk seorang personal sales Daihatsu yang melayani calon pelanggan di Purwokerto dan area pemasaran yang disepakati.

Website terdiri dari dua area utama:

1. **Public Website** — membantu pengunjung mengenal sales, melihat katalog kendaraan, membaca informasi promo, melihat galeri dan testimoni, serta menghubungi sales melalui WhatsApp.
2. **Admin Dashboard** — memungkinkan satu administrator mengelola data kendaraan, promo, galeri, testimoni, dan informasi dasar website tanpa perlu menghubungi developer untuk perubahan konten rutin.

Website ini merupakan kanal pemasaran milik personal sales. Website tidak boleh menimbulkan kesan sebagai website resmi Daihatsu, dealer resmi, atau sistem internal perusahaan apabila tidak memiliki otorisasi untuk menyatakan hal tersebut.

### 1.2 Product Goals

- Memudahkan calon pelanggan menemukan informasi kendaraan yang dipasarkan.
- Menyediakan informasi kendaraan dan promo yang dapat diperbarui oleh administrator.
- Memperjelas identitas dan kanal komunikasi personal sales.
- Mengarahkan pengunjung yang tertarik ke percakapan WhatsApp.
- Menyediakan testimoni sebagai referensi pengalaman pelanggan.
- Memberikan administrator cara sederhana untuk mengelola konten website.

### 1.3 Success Criteria

Keberhasilan versi awal dinilai dari hal-hal berikut:

- Pengunjung dapat menemukan kendaraan dan informasi penting tanpa kebingungan.
- CTA WhatsApp berfungsi dan membuka percakapan dengan konteks yang sesuai.
- Administrator dapat membuat, membaca, mengubah, dan menghapus konten pada modul yang termasuk scope.
- Perubahan konten yang dipublikasikan di dashboard tercermin pada public website.
- Website dapat digunakan pada perangkat desktop dan mobile.
- Tidak ada halaman publik yang menampilkan data placeholder, testimoni fiktif, promo kedaluwarsa, atau harga yang tidak diberikan atau diverifikasi oleh klien.

---

## 2. Users and Permissions

### 2.1 Public Visitor

Pengunjung tidak perlu login untuk:

- Membuka homepage.
- Melihat profil dan informasi kontak sales.
- Menjelajahi katalog kendaraan.
- Membuka detail kendaraan.
- Melihat galeri foto.
- Melihat promo yang sedang dipublikasikan.
- Membaca testimoni yang telah disetujui.
- Menghubungi sales melalui WhatsApp.

Pengunjung tidak dapat mengakses dashboard, membuat atau mengubah konten, atau melihat data internal administrator.

### 2.2 Administrator / Sales Owner

Versi awal mendukung **satu akun administrator**.

Administrator dapat:

- Login dan logout.
- Melihat ringkasan dashboard sederhana.
- Mengelola kendaraan.
- Mengelola promo.
- Mengelola galeri.
- Mengelola testimoni.
- Mengubah informasi dasar profil sales dan kontak.
- Mengubah konten banner utama jika pengaturan banner diaktifkan dalam implementasi.

Tidak ada registrasi publik, multi-user, role management, atau pembagian permission lanjutan pada versi awal.

### 2.3 Authorization Requirements

- Semua route admin wajib memerlukan sesi autentikasi yang valid.
- Pengunjung publik tidak boleh melakukan operasi create, update, atau delete.
- Kredensial administrator tidak boleh disimpan dalam source code atau ditampilkan pada browser.
- Logout harus mengakhiri sesi administrator.
- Jika sesi berakhir, akses ke halaman admin harus meminta login kembali.

---

## 3. Scope and Constraints

### 3.1 Included in the Basic Package

**Public Website**

- Responsive homepage / landing page.
- Profil personal sales dan informasi kontak.
- Katalog dengan maksimal **5 model kendaraan unggulan** pada versi awal.
- Halaman detail kendaraan.
- Galeri foto kendaraan.
- Informasi dan poster promo.
- Testimoni pelanggan yang kontennya disediakan klien.
- CTA WhatsApp.
- SEO dasar untuk halaman utama dan halaman konten yang relevan.

**Admin Dashboard**

- Satu akun administrator.
- Dashboard pengelolaan konten sederhana.
- CRUD kendaraan.
- CRUD promo.
- CRUD galeri.
- CRUD testimoni.
- Pengaturan profil sales dan informasi kontak.
- Penggantian konten banner utama hanya jika disepakati sebagai bagian implementasi.

**Deployment and Infrastructure**

- Deployment website ke domain yang disepakati.
- Domain .com dan hosting untuk satu tahun pertama sesuai paket.
- Konfigurasi HTTPS/SSL apabila didukung oleh provider hosting.

### 3.2 Explicitly Out of Scope

Jangan membuat halaman, menu, database workflow, atau kontrol UI untuk fitur berikut dalam versi paket Basic kecuali ada persetujuan perubahan scope:

- Compare Cars.
- Credit Simulation.
- Advanced Smart Filtering.
- Sales Performance Analytics.
- Lead Intelligence Center atau CRM.
- Booking Management dan kalender booking.
- Integrasi stok kendaraan dealer.
- Integrasi sistem pihak ketiga.
- Multi-user dan role management.
- Trade-in appraisal workflow.
- Virtual showroom atau live video session.
- Delivery tracking.
- Customer account atau customer portal.
- Referral management.
- Event management.
- Advanced marketing attribution atau A/B testing.

### 3.3 Content and Data Constraints

- Klien menyediakan nama, deskripsi, harga (jika akan ditampilkan), spesifikasi, foto kendaraan, poster promo, periode promo, syarat dan ketentuan, testimoni, foto profil, nomor WhatsApp, dan informasi kontak.
- Maksimal lima model kendaraan unggulan menjadi batas konten awal, bukan batas teknis permanen aplikasi.
- Informasi promo hanya ditampilkan untuk wilayah Purwokerto dan area lain yang secara eksplisit dikonfirmasi klien.
- Tidak ada deteksi lokasi otomatis yang menentukan kelayakan promo.
- Website tidak menyatakan stok real-time. Ketersediaan kendaraan harus dikonfirmasi langsung oleh sales.
- Informasi harga dan promo harus berasal dari klien dan menampilkan ketentuan atau periode yang relevan.
- Testimoni hanya boleh dipublikasikan setelah klien memastikan keaslian dan memperoleh izin penggunaan identitas, foto, atau kutipan pelanggan.

---

## 4. Information Architecture

### 4.1 Public Website Sitemap

```text
Public Website
├── Home
├── Vehicles
│   └── Vehicle Detail
├── Promotions
│   └── Promotion Detail (optional; may be handled as detail section/page)
├── Gallery
├── Testimonials
└── Contact / About Sales
```

Navigasi publik minimal harus memberi akses ke Home, Vehicles, Promotions, Gallery, About/Contact. Testimonials dapat ditampilkan sebagai section pada homepage dan/atau halaman khusus sesuai kebutuhan konten.

### 4.2 Admin Dashboard Sitemap

```text
Admin Dashboard
├── Login
├── Overview
├── Vehicles
│   ├── Vehicle List
│   ├── Add Vehicle
│   └── Edit Vehicle
├── Promotions
│   ├── Promotion List
│   ├── Add Promotion
│   └── Edit Promotion
├── Gallery
│   ├── Gallery List
│   ├── Upload Image
│   └── Edit Image Details
├── Testimonials
│   ├── Testimonial List
│   ├── Add Testimonial
│   └── Edit Testimonial
└── Website Settings
    ├── Sales Profile
    ├── Contact Information
    └── Homepage Banner (if included)
```

---

## 5. Public Website Requirements

### 5.1 Homepage

**Purpose:** memperkenalkan personal sales, menampilkan pilihan kendaraan dan promo, serta mengarahkan pengunjung untuk menghubungi sales.

**Required sections:**

1. **Main Navigation**
   - Link ke halaman atau section utama.
   - CTA kontak/WhatsApp.
   - Navigasi mobile yang dapat dibuka dan ditutup.
2. **Hero / Main Introduction**
   - Nama atau identitas personal sales.
   - Pesan pengantar singkat yang disediakan atau disetujui klien.
   - CTA menuju katalog atau WhatsApp.
   - Gambar utama jika aset telah disediakan.
3. **Featured Vehicles**
   - Menampilkan kendaraan yang ditandai sebagai unggulan.
   - Setiap item mengarah ke halaman detail kendaraan.
4. **Promotions Preview**
   - Menampilkan promo aktif yang relevan dengan wilayah pemasaran.
   - Promo yang sudah kedaluwarsa tidak boleh tampil sebagai promo aktif.
5. **Sales Profile**
   - Foto (jika tersedia), nama, deskripsi singkat, area pemasaran, dan kanal komunikasi.
6. **Gallery Preview**
   - Menampilkan sebagian foto yang dipilih untuk ditampilkan.
   - Link menuju galeri lengkap bila halaman galeri dibuat terpisah.
7. **Testimonials Preview**
   - Hanya testimoni yang berstatus published/approved.
8. **Contact CTA**
   - Tombol WhatsApp dan informasi kontak yang telah diverifikasi.
9. **Footer**
   - Navigasi ringkas, informasi sales, kontak, dan catatan bahwa website merupakan kanal personal sales.

**Behavior:**

- Klik kendaraan membuka detail kendaraan yang sesuai.
- Klik promo membuka detail promo atau informasi lengkapnya.
- CTA WhatsApp membuka tautan WhatsApp dengan pesan awal yang relevan.
- Konten yang belum dipublikasikan tidak boleh terlihat pada halaman publik.

### 5.2 Vehicle Catalog

**Purpose:** menampilkan kendaraan yang dikelola administrator.

**Required information per vehicle:**

- Nama/model kendaraan.
- Gambar utama.
- Deskripsi singkat.
- Kategori atau tipe kendaraan bila disediakan.
- Harga atau informasi harga jika disetujui klien untuk dipublikasikan.
- Ringkasan spesifikasi pilihan jika datanya tersedia.
- Status publikasi.
- Link menuju detail kendaraan.

**Behavior:**

- Hanya kendaraan berstatus Published yang tampil.
- Kendaraan Draft tidak dapat dibuka oleh pengunjung publik.
- Kendaraan yang dihapus tidak lagi muncul pada katalog.
- Jika belum ada kendaraan published, tampilkan empty state yang informatif.
- Katalog versi Basic tidak memerlukan advanced filtering. Pencarian atau filter lanjutan tidak termasuk scope.

### 5.3 Vehicle Detail

**Purpose:** memberi informasi yang cukup agar pengunjung memahami kendaraan dan dapat menghubungi sales.

**Required content:**

- Nama/model kendaraan.
- Gambar utama dan galeri terkait.
- Deskripsi kendaraan.
- Spesifikasi yang diberikan dan diverifikasi klien.
- Harga atau keterangan harga, jika disediakan.
- Informasi promo yang terkait, jika ada.
- CTA WhatsApp.

**Behavior:**

- Gambar galeri dapat dibuka untuk melihat versi yang lebih besar.
- CTA WhatsApp menyertakan nama kendaraan pada pesan awal.
- Jika harga tidak tersedia atau tidak boleh dipublikasikan, tampilkan instruksi untuk meminta penawaran, bukan angka perkiraan buatan.
- Jangan menyatakan ketersediaan stok secara real-time.

### 5.4 Promotions

**Purpose:** menampilkan informasi dan poster promo yang sedang berlaku di wilayah pemasaran yang disetujui.

**Required content per promotion:**

- Nama/judul promo.
- Poster atau gambar promo.
- Deskripsi.
- Periode mulai dan berakhir.
- Area berlaku.
- Syarat dan ketentuan.
- Kendaraan terkait jika relevan.
- CTA WhatsApp.
- Status publikasi.

**Behavior:**

- Promo dapat berstatus Draft atau Published.
- Promo yang melewati tanggal berakhir tidak ditampilkan sebagai promo aktif.
- Promo mendatang tidak ditampilkan sebagai promo aktif sebelum tanggal mulai.
- Tanggal dan area berlaku harus dapat dibaca pengunjung.
- CTA WhatsApp menyertakan nama promo pada pesan awal.
- Jangan menampilkan klaim diskon, hadiah, atau benefit yang tidak diberikan klien.

### 5.5 Gallery

**Purpose:** menampilkan dokumentasi foto kendaraan, aktivitas sales, atau materi visual yang telah disetujui klien.

**Required content:**

- Gambar.
- Judul atau caption (opsional).
- Kategori atau pengelompokan sederhana (opsional).
- Urutan tampil.
- Status publikasi.

**Behavior:**

- Hanya gambar published yang tampil.
- Pengunjung dapat membuka gambar untuk melihat detailnya.
- Gambar yang dihapus dari pengelolaan tidak lagi tampil di halaman publik.
- Gambar harus memiliki alternatif teks yang sesuai.

### 5.6 Testimonials

**Purpose:** memberikan bukti pengalaman pelanggan untuk membantu membangun kepercayaan.

**Required content:**

- Nama atau nama tampilan pelanggan.
- Kutipan testimoni.
- Kendaraan terkait (opsional).
- Rating (opsional, hanya jika benar-benar diberikan pelanggan).
- Foto (opsional dan harus memiliki izin).
- Status approval/publication.

**Behavior:**

- Hanya testimoni yang telah disetujui administrator yang tampil.
- Tidak boleh membuat testimoni contoh seolah-olah berasal dari pelanggan nyata.
- Administrator dapat menyembunyikan testimoni tanpa menghapus datanya.
- Testimoni tanpa izin publikasi identitas atau foto harus menggunakan informasi yang telah disamarkan atau tidak menampilkan aset tersebut.

### 5.7 About Sales and Contact

**Purpose:** menjelaskan identitas personal sales dan menyediakan kanal komunikasi.

**Required content:**

- Nama sales.
- Foto profil (jika tersedia).
- Deskripsi singkat.
- Area pemasaran yang disetujui.
- Nomor WhatsApp.
- Email atau kanal lain jika disediakan.
- Link media sosial jika disediakan.

**Behavior:**

- Nomor telepon dan link kontak harus dapat digunakan dari perangkat mobile.
- WhatsApp CTA membuka percakapan dengan nomor yang dikonfigurasi administrator.
- Informasi kontak tidak boleh menggunakan placeholder pada production.

### 5.8 WhatsApp CTA

CTA WhatsApp dapat muncul pada homepage, katalog, detail kendaraan, promo, dan bagian kontak.

**Message context:**

- Homepage: pesan umum untuk konsultasi kendaraan.
- Vehicle detail: menyebut model kendaraan yang sedang dilihat.
- Promotion: menyebut promo yang sedang dilihat.
- Contact: pesan umum untuk menghubungi sales.

**Behavior:**

- Gunakan nomor WhatsApp yang dikonfigurasi administrator.
- Pesan awal harus di-URL-encode dengan benar.
- Jika nomor belum dikonfigurasi, jangan menampilkan link yang rusak.
- CTA tidak boleh menyatakan bahwa pesan telah terkirim sebelum pengunjung benar-benar mengirimkannya melalui WhatsApp.

---

## 6. Admin Dashboard Requirements

### 6.1 Login

**Fields:**

- Email atau username sesuai implementasi autentikasi.
- Password.

**Behavior:**

- Validasi input wajib.
- Tampilkan pesan error yang jelas jika kredensial salah.
- Jangan mengungkap apakah email/username terdaftar melalui pesan error yang terlalu spesifik.
- Setelah login berhasil, arahkan administrator ke Overview.
- Sediakan logout.
- Tidak ada public registration.

### 6.2 Overview

**Purpose:** menjadi pintu masuk ke modul pengelolaan konten.

**Included:**

- Navigasi ke Vehicles, Promotions, Gallery, Testimonials, dan Website Settings.
- Ringkasan jumlah konten yang dikelola bila tersedia dari database.
- Informasi singkat tentang konten yang perlu diperiksa, misalnya promo yang segera berakhir.

**Not included:**

- Sales analytics.
- Traffic analytics.
- Revenue dashboard.
- Lead conversion.
- Campaign attribution.
- CRM pipeline.

Overview tidak boleh menampilkan angka penjualan atau statistik palsu.

### 6.3 Vehicle Management (CRUD)

**Vehicle list fields:**

- Thumbnail.
- Nama kendaraan.
- Status publikasi.
- Tanggal terakhir diperbarui.
- Aksi edit dan delete.

**Create/Edit fields:**

- Nama/model kendaraan (wajib).
- Slug atau URL identifier.
- Deskripsi singkat.
- Deskripsi lengkap.
- Gambar utama.
- Galeri terkait.
- Kategori/tipe (opsional).
- Harga atau teks harga (opsional dan mengikuti data klien).
- Spesifikasi yang tersedia (opsional per field).
- Featured status.
- Publication status: Draft / Published.

**Behavior:**

- Validasi field wajib.
- Slug harus unik.
- Administrator dapat menyimpan sebagai Draft atau Published.
- Administrator dapat mengubah dan menghapus kendaraan.
- Tampilkan konfirmasi sebelum penghapusan.
- Jika kendaraan terkait dengan promo atau galeri, berikan informasi konsekuensi sebelum penghapusan.
- Terapkan batas maksimal lima model unggulan pada konten awal sesuai paket.

### 6.4 Promotion Management (CRUD)

**Promotion list fields:**

- Poster thumbnail.
- Nama promo.
- Tanggal mulai.
- Tanggal berakhir.
- Area berlaku.
- Status publikasi.

**Create/Edit fields:**

- Nama promo (wajib).
- Poster (wajib jika promo menggunakan poster).
- Deskripsi.
- Tanggal mulai.
- Tanggal berakhir.
- Area berlaku.
- Syarat dan ketentuan.
- Kendaraan terkait (opsional).
- WhatsApp message context (default dari nama promo).
- Status: Draft / Published.

**Behavior:**

- Tanggal berakhir tidak boleh lebih awal dari tanggal mulai.
- Administrator dapat mengedit dan menghapus promo.
- Promo kedaluwarsa tidak lagi ditampilkan sebagai promo aktif.
- Status kedaluwarsa dapat ditunjukkan di dashboard.
- Administrator harus dapat melihat preview sebelum publikasi.

### 6.5 Gallery Management (CRUD)

**Gallery list fields:**

- Thumbnail.
- Caption/judul.
- Kategori jika digunakan.
- Status.
- Urutan tampil.

**Create/Edit fields:**

- File gambar.
- Alt text.
- Caption (opsional).
- Kategori (opsional).
- Urutan tampil.
- Status publikasi.

**Behavior:**

- Validasi tipe file dan ukuran file.
- Tampilkan preview sebelum menyimpan.
- Administrator dapat mengganti gambar, mengubah metadata, mengurutkan, memublikasikan, menyembunyikan, dan menghapus gambar.
- Gambar yang tidak lagi digunakan tidak boleh tetap tampil di public website.

### 6.6 Testimonial Management (CRUD)

**Testimonial list fields:**

- Nama tampilan pelanggan.
- Kutipan singkat.
- Kendaraan terkait.
- Status publikasi.
- Tanggal dibuat.

**Create/Edit fields:**

- Nama tampilan pelanggan.
- Kutipan testimoni.
- Kendaraan terkait (opsional).
- Rating (opsional).
- Foto (opsional).
- Alt text foto (jika ada).
- Approval/publication status.

**Behavior:**

- Administrator dapat menambah, membaca, mengubah, menghapus, dan mengubah status publikasi.
- Testimoni baru sebaiknya tersimpan sebagai Draft sampai disetujui.
- Tampilkan konfirmasi sebelum penghapusan.
- Jangan menyediakan data testimoni palsu sebagai konten production.

### 6.7 Website Settings

**Sales Profile fields:**

- Nama sales.
- Deskripsi singkat.
- Foto profil (opsional).
- Area pemasaran.

**Contact fields:**

- Nomor WhatsApp.
- Email (opsional).
- Link media sosial (opsional).

**Homepage content fields:**

- Hero title.
- Hero description.
- Hero image/banner jika pengelolaan banner termasuk implementasi.
- CTA label dan destination yang diizinkan.

**Behavior:**

- Perubahan harus divalidasi sebelum disimpan.
- Pengunjung hanya melihat nilai terbaru yang telah tersimpan dan dipublikasikan.
- Jika banner management tidak termasuk kesepakatan final, banner dikelola melalui konfigurasi awal oleh developer dan bukan melalui modul admin.

---

## 7. Core User Journeys

### 7.1 Visitor Finds a Vehicle

1. Pengunjung membuka homepage.
2. Pengunjung melihat kendaraan unggulan atau membuka katalog.
3. Pengunjung memilih satu kendaraan.
4. Website menampilkan detail dan galeri kendaraan.
5. Pengunjung memilih CTA WhatsApp.
6. WhatsApp terbuka dengan pesan awal yang menyebut kendaraan.
7. Pengunjung memutuskan apakah akan mengirim pesan.

**Success condition:** pengunjung dapat berpindah dari katalog ke detail kendaraan dan membuka percakapan WhatsApp tanpa link rusak.

### 7.2 Visitor Checks a Promotion

1. Pengunjung membuka bagian Promotions.
2. Pengunjung melihat promo yang sedang aktif.
3. Pengunjung memeriksa area berlaku, periode, dan syarat.
4. Pengunjung memilih CTA WhatsApp.
5. WhatsApp terbuka dengan nama promo pada pesan awal.

**Success condition:** pengunjung dapat memahami masa berlaku dan cakupan promo sebelum menghubungi sales.

### 7.3 Administrator Creates a Vehicle

1. Administrator login.
2. Administrator membuka Vehicle Management.
3. Administrator memilih Add Vehicle.
4. Administrator mengisi informasi dan mengunggah gambar.
5. Administrator menyimpan sebagai Draft atau Published.
6. Jika Published, kendaraan muncul di public catalog.

**Success condition:** data tersimpan dan hanya konten Published tampil pada public website.

### 7.4 Administrator Publishes a Promotion

1. Administrator login.
2. Administrator membuka Promotion Management.
3. Administrator membuat promo dan mengunggah poster.
4. Administrator mengisi periode, area berlaku, dan syarat.
5. Administrator melihat preview.
6. Administrator memublikasikan promo.
7. Promo tampil di halaman publik selama periode aktif.

**Success condition:** promo tampil dengan informasi yang lengkap dan tidak muncul sebagai promo aktif setelah kedaluwarsa.

### 7.5 Administrator Publishes a Testimonial

1. Administrator membuka Testimonial Management.
2. Administrator menambahkan kutipan dan informasi pelanggan.
3. Administrator memastikan konten dan izin publikasi telah dikonfirmasi klien.
4. Administrator menyimpan dan memublikasikan testimoni.
5. Testimoni muncul pada public website.

**Success condition:** hanya testimoni yang telah disetujui tampil kepada publik.

---

## 8. Component and Functional Requirements

Bagian ini mendefinisikan tanggung jawab komponen secara fungsional. Tidak ada keputusan mengenai bentuk visual atau styling.

### 8.1 Public Components

- **Site Navigation:** mengarahkan pengunjung ke halaman utama.
- **Vehicle Item:** menyajikan ringkasan satu kendaraan dan link ke detail.
- **Vehicle Gallery:** menampilkan kumpulan foto kendaraan dan membuka gambar untuk diperiksa.
- **Promotion Item:** menampilkan ringkasan promo, periode, area, dan link detail/WhatsApp.
- **Testimonial Item:** menampilkan testimoni yang disetujui.
- **WhatsApp CTA:** membuat tautan WhatsApp berdasarkan konteks halaman.
- **Contact Information:** menampilkan informasi sales yang dikonfigurasi administrator.
- **Footer Navigation:** menyediakan akses ke informasi dan halaman utama.

### 8.2 Admin Components

- **Admin Navigation:** mengarahkan administrator ke modul pengelolaan.
- **Content List:** menampilkan data, status, dan tindakan per item.
- **Content Form:** membuat dan mengubah data.
- **Image Upload Field:** mengunggah dan menampilkan preview gambar.
- **Publication Status Control:** mengatur Draft atau Published.
- **Delete Confirmation:** meminta konfirmasi sebelum data dihapus.
- **Save Feedback:** menunjukkan hasil penyimpanan atau kegagalan.

### 8.3 Shared Behavior

- Semua form harus memiliki label dan validasi yang dapat dipahami.
- Field wajib harus ditandai dan diperiksa sebelum penyimpanan.
- Pesan kesalahan harus menjelaskan bagian yang perlu diperbaiki.
- Tombol submit harus mencegah pengiriman berulang selama proses penyimpanan.
- Setelah operasi berhasil, tampilkan konfirmasi dan perbarui daftar atau konten terkait.
- Jika operasi gagal, data yang telah diinput tidak boleh hilang tanpa alasan.
- Aksi delete membutuhkan konfirmasi.

---

## 9. Content Model (Conceptual)

Struktur berikut adalah model konseptual untuk membantu perancangan halaman dan form. Implementasi database dapat menyesuaikan stack yang dipilih.

### 9.1 Vehicle

- `id`
- `name`
- `slug`
- `short_description`
- `description`
- `category` (optional)
- `price_label` (optional)
- `main_image`
- `specifications` (only fields supplied/verified by client)
- `is_featured`
- `status` (`draft`, `published`)
- `created_at`
- `updated_at`

### 9.2 Promotion

- `id`
- `title`
- `slug` (optional)
- `description`
- `poster_image`
- `start_at`
- `end_at`
- `service_area`
- `terms_and_conditions`
- `related_vehicle_id` (optional)
- `status` (`draft`, `published`)
- `created_at`
- `updated_at`

### 9.3 Gallery Item

- `id`
- `image_url`
- `alt_text`
- `caption` (optional)
- `category` (optional)
- `sort_order`
- `status` (`draft`, `published`)
- `created_at`
- `updated_at`

### 9.4 Testimonial

- `id`
- `customer_display_name`
- `quote`
- `related_vehicle_id` (optional)
- `rating` (optional)
- `customer_image` (optional)
- `image_alt_text` (optional)
- `status` (`draft`, `published`)
- `consent_confirmed`
- `created_at`
- `updated_at`

### 9.5 Sales Profile / Website Settings

- `id`
- `sales_name`
- `sales_description`
- `profile_image` (optional)
- `service_area`
- `whatsapp_number`
- `email` (optional)
- `social_links` (optional)
- `homepage_title`
- `homepage_description`
- `homepage_banner` (only if included in admin scope)
- `updated_at`

---

## 10. UI States and Feedback Requirements

### 10.1 Public Website

- **Loading:** konten utama tidak boleh terlihat sebagai data kosong ketika permintaan masih berlangsung.
- **Empty catalog:** tampilkan informasi bahwa kendaraan belum tersedia dan arahkan pengunjung untuk menghubungi sales bila sesuai.
- **No active promotion:** tampilkan pesan bahwa tidak ada promo aktif saat ini; jangan menampilkan promo kedaluwarsa sebagai pengganti.
- **Missing image:** tampilkan fallback yang tetap menjaga informasi kendaraan dapat dipahami.
- **Unavailable content:** halaman yang tidak ditemukan harus memberikan navigasi kembali yang jelas.
- **WhatsApp configuration missing:** CTA tidak boleh mengarah ke URL yang tidak valid.

### 10.2 Admin Dashboard

- **Loading list:** berikan indikator bahwa data sedang dimuat.
- **Empty list:** jelaskan bahwa belum ada konten dan sediakan tindakan untuk menambah konten.
- **Form validation error:** tampilkan pesan pada field terkait.
- **Save success:** berikan konfirmasi bahwa data tersimpan.
- **Save failure:** berikan pesan kegagalan dan pertahankan input yang belum tersimpan jika memungkinkan.
- **Delete confirmation:** jelaskan item yang akan dihapus.
- **Upload failure:** jelaskan bila format atau ukuran file tidak didukung.
- **Session expired:** arahkan kembali ke login.

---

## 11. Responsive and Accessibility Requirements

Persyaratan berikut bersifat fungsional dan tidak mengatur visual styling.

- Seluruh halaman publik dan admin harus dapat digunakan pada desktop, tablet, dan smartphone.
- Tidak boleh ada konten atau fungsi penting yang hilang pada viewport mobile.
- Semua navigasi dan kontrol harus dapat digunakan melalui keyboard.
- Semua input harus memiliki label yang terhubung dengan field terkait.
- Gambar informatif harus menyediakan alt text.
- Status tidak boleh disampaikan hanya melalui warna; sertakan teks atau label.
- CTA dan kontrol interaktif harus memiliki nama atau label yang jelas bagi assistive technology.
- Form harus dapat dipahami tanpa bergantung pada placeholder sebagai satu-satunya label.
- Informasi penting harus tetap dapat diakses ketika gambar gagal dimuat.

---

## 12. SEO and Content Requirements

SEO dasar mencakup:

- Page title yang relevan untuk homepage dan halaman kendaraan.
- Meta description yang sesuai dengan isi halaman.
- URL slug yang mudah dipahami untuk halaman kendaraan dan promo bila menggunakan halaman detail.
- Heading structure yang konsisten secara semantik.
- Alt text untuk gambar informatif.
- Informasi area pemasaran yang ditulis secara natural dan sesuai fakta.
- Open Graph metadata dasar jika didukung implementasi.

Jangan:

- Menggunakan klaim "website resmi Daihatsu" tanpa otorisasi.
- Membuat harga, promo, spesifikasi, testimoni, alamat, atau informasi dealer yang tidak diberikan klien.
- Mengulang kata kunci lokasi secara berlebihan.
- Membuat halaman kendaraan atau promo kosong hanya untuk menambah jumlah URL.

---

## 13. Non-Functional Requirements

### 13.1 Performance

- Optimalkan ukuran gambar sebelum atau ketika diunggah.
- Gunakan format gambar modern jika didukung platform.
- Hindari memuat gambar berukuran penuh ketika thumbnail sudah mencukupi.
- Halaman katalog dan detail harus tetap dapat digunakan pada koneksi mobile yang wajar.

### 13.2 Security

- Lindungi seluruh route admin.
- Gunakan penyimpanan password yang aman melalui provider autentikasi atau hashing yang sesuai.
- Validasi file upload berdasarkan MIME type dan ukuran.
- Jangan mempercayai validasi client-side saja.
- Simpan secret dan credential di environment variables.
- Jangan mengekspos service-role key atau credential database ke browser.
- Batasi hak akses database sesuai kebutuhan public read dan admin write.

### 13.3 Reliability and Maintenance

- Konten publik harus berasal dari data yang tersimpan, bukan hardcoded pada banyak tempat.
- Perubahan data satu kendaraan harus tercermin secara konsisten pada seluruh tempat kendaraan tersebut ditampilkan.
- Sediakan prosedur backup sesuai kemampuan provider hosting/database.
- Jelaskan kapasitas hosting dan kebijakan perpanjangan kepada klien.
- Masa domain dan hosting satu tahun tidak otomatis berarti maintenance, perubahan fitur, atau penambahan konten tanpa batas.

### 13.4 Privacy

- Jangan mengumpulkan data pribadi pengunjung yang tidak dibutuhkan.
- Nomor WhatsApp pengunjung tidak perlu disimpan ke database hanya karena mereka mengklik CTA WhatsApp.
- Jangan memublikasikan testimoni, nama, atau foto pelanggan tanpa izin.
- Batasi data administrator dan kredensial agar tidak dapat diakses pengunjung publik.

---

## 14. Acceptance Checklist

### Public Website

- [ ] Homepage menampilkan profil sales, kendaraan unggulan, promo, galeri, testimoni, dan kontak sesuai konten yang tersedia.
- [ ] Katalog hanya menampilkan kendaraan Published.
- [ ] Detail kendaraan menampilkan informasi yang telah disediakan dan diverifikasi.
- [ ] Promo menampilkan periode, area, dan syarat yang benar.
- [ ] Promo kedaluwarsa tidak tampil sebagai promo aktif.
- [ ] Galeri hanya menampilkan gambar Published.
- [ ] Testimoni hanya menampilkan konten yang disetujui.
- [ ] WhatsApp CTA bekerja pada homepage, kendaraan, promo, dan kontak.
- [ ] Tidak ada klaim stok real-time tanpa sumber data resmi.
- [ ] Tidak ada placeholder atau data demonstrasi pada production.
- [ ] Halaman dapat digunakan pada desktop dan mobile.

### Admin Dashboard

- [ ] Administrator dapat login dan logout.
- [ ] Pengunjung publik tidak dapat membuka halaman admin.
- [ ] Administrator dapat membuat, membaca, mengubah, dan menghapus kendaraan.
- [ ] Administrator dapat membuat, membaca, mengubah, dan menghapus promo.
- [ ] Administrator dapat mengunggah, mengubah, mengurutkan, dan menghapus gambar galeri.
- [ ] Administrator dapat membuat, membaca, mengubah, menghapus, dan memublikasikan testimoni.
- [ ] Administrator dapat mengubah profil sales dan informasi kontak yang termasuk scope.
- [ ] Form menampilkan validasi dan feedback penyimpanan.
- [ ] Penghapusan memerlukan konfirmasi.
- [ ] Konten Published tercermin pada public website.

### Delivery

- [ ] Domain yang disepakati telah terhubung.
- [ ] HTTPS/SSL aktif jika didukung provider.
- [ ] Deployment production berhasil.
- [ ] Administrator menerima akses login secara aman.
- [ ] Klien menerima penjelasan singkat cara mengelola konten.
- [ ] Periode domain dan hosting serta ketentuan perpanjangan disampaikan kepada klien.

---

## 15. Assumptions and Open Decisions

Hal-hal berikut harus dikonfirmasi bersama klien sebelum implementasi final:

1. Nama sales, deskripsi profil, foto, nomor WhatsApp, dan area pemasaran yang akan ditampilkan.
2. Lima model kendaraan awal beserta spesifikasi dan harga yang boleh dipublikasikan.
3. Apakah detail kendaraan perlu menampilkan varian atau cukup model unggulan.
4. Materi foto kendaraan dan hak penggunaan aset.
5. Poster promo, periode, area berlaku, dan syarat promosi.
6. Testimoni asli serta izin publikasinya.
7. Provider hosting, kapasitas penyimpanan, batas trafik, backup, dan dukungan database.
8. Apakah penggantian hero banner melalui admin termasuk scope final atau dikelola developer.
9. Apakah halaman Promo dan Gallery dibuat sebagai halaman tersendiri atau section pada homepage.
10. Siapa yang bertanggung jawab memperbarui harga, promo, dan informasi kendaraan setelah website diserahkan.

Jika sebuah informasi belum dikonfirmasi, jangan membuat asumsi faktual atau mengisi data palsu. Gunakan placeholder yang jelas pada tahap desain dan minta konten final sebelum production.

---

## 16. Implementation Principle

Bangun versi awal sebagai website personal sales dengan CMS sederhana. Prioritaskan alur yang benar, pengelolaan konten yang dapat digunakan administrator non-teknis, keamanan akses admin, dan keakuratan informasi.

Jangan menambahkan modul yang tidak termasuk scope hanya untuk membuat dashboard terlihat lebih lengkap. Fitur lanjutan harus diperlakukan sebagai perubahan scope atau fase pengembangan terpisah.

**Source of truth:** dokumen ini mendefinisikan kebutuhan fungsional dan pengalaman pengguna. Keputusan visual sepenuhnya berada di luar cakupan dokumen ini dan ditentukan oleh designer.
