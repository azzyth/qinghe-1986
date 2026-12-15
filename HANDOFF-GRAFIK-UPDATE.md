# Handoff: grafik-update

Untuk agent yang melanjutkan perbaikan grafik *The Scent of 1986*. Baca sampai habis sebelum mengubah kode.

## Aturan di branch ini

- Kerjakan di branch `grafik-update`. `main` belum berisi perubahan ini.
- **Aturan otomatis di `GEMINI.md` (naikkan versi, skill `qinghe-release`, push ke `main`) tidak berlaku untuk pekerjaan ini.** Pemilik proyek memutuskan: grafik saja, tanpa kenaikan versi dan tanpa rilis. Push ke `main` memicu build, rilis, dan deploy GitHub Pages, jadi lakukan hanya kalau pemilik memintanya.
- Jangan mengubah cerita, quest, dialog, logika permainan, atau format save. Save lama harus tetap terbuka.
- Kerjakan per area. Setelah satu area selesai, tunjukkan gambar sebelum/sesudah, tunggu persetujuan pemilik, lalu commit.

## Status

| Tahap | Area | Status |
|---|---|---|
| 1 | Alun-alun desa, toko Su, tepi sungai, karakter, potret, kamera, cahaya, UI | Selesai dibuat |
| 2 | Seluruh desa | Selesai dibuat — Beta v1.0.0, di-merge ke `main` |
| 3 | Kota | Belum |
| 4 | Interior | Belum, masih memakai gambar lama |
| 5 | Peta alam (hutan pinus, kolam teratai, kebun teh, kuil) | Belum |
| 6 | Lima tempat baru | Belum |

Tanah, pohon, rumah, karakter, cahaya, dan UI baru dipakai bersama, jadi tahap 2, 3, dan 5 sudah ikut berubah sebagian. Yang tersisa di sana adalah penataan dan benda yang masih bergaya lama.

## Keputusan yang sudah disetujui pemilik

- **Arah:** pixel art dengan cahaya lembut, bernuansa Tiongkok 1986. Warna **tetap cerah**, bukan seperti foto pudar. Nostalgia datang dari arsitektur, Hanzi, benda, dan cahaya.
- **Acuan OMORI:** hanya keindahan grafik, sprite, dan dunianya. Tidak ada area mimpi, dan tidak ada aset OMORI yang disalin.
- **Arsitektur:** Jiangnan (dinding putih, genteng hitam, kanal, jembatan batu). Unsur Jepang diganti: torii menjadi paifang, dan lentera batu tōrō diganti.
- **Bahasa:** papan, poster, dan slogan memakai Hanzi sederhana. Dialog dan petunjuk tetap bahasa Inggris. Qinghe ditulis 清河.
- **Aset:** semua gambar dibuat lewat kode, tanpa file gambar. Game harus tetap bisa dibuka langsung dari `index.html` (`file://`).
- **Platform:** fokus PC. Tampilan mobile tidak dipoles, tapi jangan sampai rusak.
- **Kamera:** tinggi dunia sekitar 360 piksel, skala selalu bilangan bulat. Roda mouse ke bawah menjauh, ke atas mendekat.
- **Karakter:** chibi, garis luar gelap lembut, jalan 4 frame. Warna baju dan ciri tiap orang dipertahankan.
- **Potret:** 96×96 dengan ekspresi neutral, smile, shy, sad, surprised. Max dan Rine paling detail.
- **UI:** buku harian 1986. HUD hanya hari, waktu, dan tujuan; sisanya di Diary.
- **Lima tempat baru**, masing-masing peta terpisah, hanya teks inspeksi tanpa quest:
  - dari kota: gang lama 弄堂 (jemuran, sepeda), stasiun kereta kecil, halaman pabrik traktor (tempat kerja ayah Max)
  - dari desa: bioskop terbuka, warung mi/sarapan

## Letak kode

Seni baru ada di `art/`, dimuat sebagai script biasa setelah Three.js, dan tersedia lewat `window.QART`.

| File | Isi |
|---|---|
| `art/core.js` | Alat gambar: `P` (kotak), `disc`, `poly`, `line`, `curve`, `outline`, `hanzi`, warna, RNG sendiri (`seed`, `R`, `ri`) |
| `art/people.js` | `person(look, frame, view, blink)`, `portrait(...)`, `cat()` |
| `art/world.js` | `ground`, `tree`, `house`, `getProp` (daftar `PROPS`), `stall`, `FURNITURE`, `icon`, `SIGNS` (nama toko ke Hanzi) |

Fungsi terkait di `index.html`:

- `building`, `stall`, `prop`, `furn`, `tree`: menaruh benda di peta. `prop(kind, x, y, [x, y, w, h])` juga memblokir petak.
- `dressVillage`: dekorasi alun-alun dan sungai. Pakai pola yang sama untuk area lain.
- `buildVillage`, `buildTownAndNature`, `buildInteriors`, `room`: isi peta.
- `FURN`: gambar perabot lama. Entri di `QART.FURNITURE` menimpanya.
- `SKY` dan `drawLight`: warna waktu dan lampu. `cur.glows` berisi `[x, y, radius, jenis]` dengan jenis `win`, `fire`, `tv`, `bulb`.
- `cur.occl`: benda yang menjadi transparan saat Max di belakangnya.
- `cur.paint`: gambar tambahan di atas tanah. `cur.critters`: ayam dan bebek.
- `zoomGoal`, `applyZoom`: kamera. `hud`, `renderDiary`: UI.

`scripts/build-web.mjs` dan `.github/workflows/build.yml` sudah ikut menyalin folder `art`.

## Jebakan

- **Jangan mengubah jumlah atau urutan panggilan `rnd()`** saat membangun peta. Letak benda bergantung padanya. Untuk gambar, pakai RNG milik `QART`.
- **Jangan mengubah urutan atau jumlah `drop()`.** Save menyimpan status bunga berdasarkan urutan.
- Buat kanvas seni lewat `QART.mk`, yang memakai `willReadFrequently`. Tanpa itu, `outline` membaca piksel dari GPU dan game tersendat.
- Ukuran tapak `building` dan `furn` menentukan petak yang diblokir. Pertahankan ukurannya saat menggambar ulang.
- Hanzi terbaca baik mulai 14 piksel. Pada 12 piksel, huruf rumit seperti 岭 agak menyatu.
- `index.html` memakai akhir baris CRLF di Windows.

## Cara menguji

1. Buka `index.html?debug`. Objek `window.G` tersedia di konsol.
2. Pindah tempat dan waktu setelah permainan dimulai: `G.S.min = 1085; G.go('village', 17, 24)`. `S.min` adalah menit sejak tengah malam. Nama semua peta ada di `G.MAPS`.
3. Lihat tiap area pada siang (600), senja (1085), dan malam (1230), di semua tingkat zoom.
4. Pastikan konsol bersih. Saat mulai, game memeriksa apakah semua tempat penting masih bisa dicapai (`unreachable in`, `blocked spot`).
5. Muat save dari versi `main` dan pastikan hari, uang, dan barang tetap sama.

Hasil uji tahap 1: 20 peta terbuka tanpa error, save versi asli terbuka utuh, dan permainan baru berjalan. Script per frame 8–9 ms dibanding 4–7 ms di versi asli, diukur di Chrome tanpa GPU. Kelancaran di PC sungguhan belum diukur. Satu cerita penuh sampai tamat belum dimainkan ulang.

## Pertanyaan terbuka untuk pemilik

- **Keputusan sungai desa:** tetap bisa **diinjak** (sesuai keputusan pemilik pada 2026-12-15).
- Save lama yang posisinya tepat di benda baru (misalnya sepeda di dekat toko Su) akan memunculkan Max di titik awal desa.

## Langkah berikutnya

Tahap 2, seluruh desa: rapikan halaman sekolah, rumah-rumah selatan, ladang lavender (barisnya terlihat terlalu rapat saat zoom jauh), kebun jeruk, dan bukit, dengan dekorasi bergaya `dressVillage`.
