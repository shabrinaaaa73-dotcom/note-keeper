# 📝 NoteKeeper

Aplikasi catatan sederhana berbasis React Native + Expo dengan penyimpanan lokal menggunakan AsyncStorage. Data catatan tetap tersimpan walaupun aplikasi ditutup sepenuhnya.

---

## ✨ Daftar Fitur

### 🟢 Level 1 — Fitur Core
- **CREATE** — Tambah catatan baru via TextInput (validasi: menolak input kosong)
- **READ** — Memuat data tersimpan saat app dibuka (`useEffect` + `JSON.parse` + `setState`)
- **DELETE** — Hapus catatan dengan konfirmasi Alert (`filter` + sinkron ke storage)
- **AsyncStorage** — Semua data disimpan dengan `JSON.stringify` setiap ada perubahan
- **FlatList** — Menampilkan daftar catatan dengan `keyExtractor` yang unik
- **Empty State** — Pesan khusus saat daftar masih kosong (`ListEmptyComponent`)
- **Persistensi** — Data tetap ada setelah aplikasi ditutup total ✅

### 🟡 Level 2 — Fitur Pengembangan

| Fitur | Status |
|-------|--------|
| ✏️ **UPDATE / Edit teks** — Tap tombol ✏️ untuk mengedit teks catatan yang sudah ada via modal | ✅ |
| 🔄 **Toggle Status Selesai** — Tap teks catatan untuk menandai selesai/belum (dengan coretan) | ✅ |
| 🌙 **Dark Mode Tersimpan** — Toggle tema gelap yang disimpan di key terpisah & dimuat saat buka | ✅ |
| 🔎 **Search / Filter** — TextInput pencarian real-time berdasarkan isi teks catatan | ✅ |
| 📊 **Statistik Tersimpan** — Counter total catatan dibuat tersimpan di AsyncStorage | ✅ |
| 🗑️ **Konfirmasi Hapus** — Alert konfirmasi sebelum menghapus item maupun hapus semua | ✅ |
| 🧹 **Hapus Semua** — Tombol "Hapus Semua" yang membersihkan seluruh catatan | ✅ |

### 🔴 Level 3 — Fitur Bonus
- **Timestamp** — Setiap catatan menyimpan dan menampilkan tanggal pembuatan

---

## 📸 Screenshot

> **Catatan:** Ganti placeholder di bawah ini dengan screenshot asli dari HP kamu.

### 1. Daftar Catatan (Light Mode)
```
[ Screenshot: daftar catatan dengan beberapa item, tombol tambah, dan search bar ]
screenshots/daftar.jpeg
```

### 2. Fitur Level 2 — Edit & Dark Mode
```
[ Screenshot: modal edit sedang terbuka / tampilan dark mode aktif ]
screenshots/edit.jpeg
```

### 3. Bukti Persistensi (Sebelum & Sesudah Tutup App)
```
[ Screenshot kiri: catatan sebelum app ditutup ]
[ Screenshot kanan: catatan masih ada setelah app dibuka kembali ]
screenshots/sebelum.jpeg
screenshots/sesudah.jpeg
```

---

## 🚀 Cara Menjalankan

### Prasyarat
- Node.js (v18 atau lebih baru)
- Expo Go terinstal di HP (Android / iOS)
- npm atau yarn

### Langkah-langkah

```bash
# 1. Clone repository
git clone https://github.com/USERNAME/note-keeper.git
cd note-keeper

# 2. Install dependencies
npm install

# 3. Jalankan Expo
npx expo start

# 4. Scan QR code dengan Expo Go di HP kamu
```

---

## 🧪 Test Case

| # | Skenario | Langkah | Hasil yang Diharapkan |
|---|----------|---------|----------------------|
| 1 | **Create** | Ketik teks → tap "Tambah" | Catatan muncul di atas daftar dengan tanggal |
| 2 | **Update (Edit)** | Tap ✏️ → ubah teks → tap "Simpan" | Teks catatan berubah, tersimpan otomatis |
| 3 | **Update (Toggle)** | Tap teks catatan | Status berubah selesai/belum, teks dicoret |
| 4 | **Delete** | Tap 🗑️ → konfirmasi "Hapus" | Catatan terhapus dari daftar dan storage |
| 5 | **Persistensi** | Tutup app sepenuhnya → buka lagi | Semua catatan masih ada persis seperti sebelumnya |
| 6 | **Search** | Ketik kata kunci di search bar | Daftar terfilter real-time sesuai kata kunci |
| 7 | **Dark Mode** | Tap 🌙 → tutup app → buka lagi | Tema gelap aktif dan tetap tersimpan |

---

## 🛠️ Tech Stack

| Teknologi | Versi | Kegunaan |
|-----------|-------|----------|
| React Native | 0.81.5 | Framework UI mobile |
| Expo | ~54.0.35 | Toolchain & build |
| AsyncStorage | 2.2.0 | Persistensi data lokal |
| React | 19.1.0 | Library UI |

---

## 🔗 Link

- **Expo Snack:** [https://snack.expo.dev/@USERNAME/note-keeper](https://snack.expo.dev/@shb73/note-keeper) *(ganti dengan link Snack kamu)*

## 📁 Struktur Proyek

```
note-keeper/
├── App.js          # Komponen utama (CRUD + AsyncStorage + UI)
├── package.json    # Dependencies
├── README.md       # Dokumentasi ini
└── screenshots/    # Screenshot untuk README
    ├── 01_daftar_catatan.png
    ├── 02_fitur_edit_darkmode.png
    ├── 03_persistensi_sebelum.png
    └── 03_persistensi_sesudah.png
```

---

## 💡 Catatan Teknis

- Setiap perubahan data selalu membuat array baru terlebih dahulu sebelum memanggil `setNotes()` dan `simpanKeStorage()`, untuk menghindari bug akibat `setState` yang bersifat async.
- Dark mode, counter total catatan, dan daftar catatan masing-masing disimpan di key AsyncStorage yang terpisah agar mudah dikelola secara independen.
- Fitur edit menggunakan overlay modal yang muncul di atas konten utama tanpa navigasi halaman baru, sehingga pengalaman pengguna tetap mulus.
