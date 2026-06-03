# Prompt AI Codegen: Audio Telegraph

Buatkan website single-page bernama **"Audio Telegraph"** untuk membantu komunikasi antara pengamat lapangan dan operator audio/mixer saat event berlangsung.

Website ini **bukan untuk mengontrol volume perangkat atau mixer secara otomatis**. Website hanya berfungsi sebagai alat komunikasi visual dan real-time agar pengamat lapangan dapat memberi permintaan level volume, lalu operator audio dapat mengonfirmasi bahwa volume sudah disesuaikan di mixer.

## Konsep Utama

Website bekerja seperti **engine telegraph** pada kapal. Pengamat lapangan mengirim permintaan level volume menggunakan slider. Operator audio melihat permintaan tersebut, mengatur mixer secara manual, lalu menggeser slider konfirmasi untuk memberi tahu bahwa volume sudah diatur.

## Teknologi yang Digunakan

Gunakan:

- React + Vite
- Firebase Firestore untuk sinkronisasi real-time
- Firebase Hosting compatible
- CSS biasa atau Tailwind CSS
- Mobile-first responsive design
- Bahasa UI: Indonesia
- Dark theme modern dengan aksen merah/oranye seperti sketsa konsep

---

## 1. Room / Session Event

Saat membuka website, pengguna bisa membuat atau masuk ke room event menggunakan kode room.

Contoh kode room:

- `PENSI-2026`
- `CLASSMEET-AUDIO`
- `EVENT-AUDIO-01`

Semua data slider, catatan, dan player tersimpan berdasarkan room.

Tidak perlu login untuk versi awal, cukup pilih role:

- Pengamat Lapangan
- Operator Audio

---

## 2. Player Audio/Video Menggunakan Piped API

Sediakan search bar atau input link YouTube.

Pengguna bisa memasukkan link YouTube atau kata kunci pencarian.

Gunakan Piped API untuk mengambil data video/audio.

Buat konfigurasi base URL Piped API, misalnya:

```env
VITE_PIPED_API_BASE=https://pipedapi.kavin.rocks
```

Endpoint yang digunakan:

- Search video berdasarkan keyword
- Ambil detail stream berdasarkan video ID

Tampilkan:

- Judul audio/video
- Durasi
- Thumbnail jika tersedia
- Tombol play/pause
- Audio/video player HTML5 jika stream berhasil didapatkan

Jika Piped API gagal, tampilkan pesan error yang jelas dan sediakan input manual untuk judul audio.

---

## 3. Volume Communication Panel

Buat dua panel utama:

- Microphone
- Backsound

Setiap panel memiliki dua nilai:

- **Diminta Lapangan**
- **Sudah Diatur Operator**

Gunakan slider visual.

Boleh dibuat dengan satu track slider yang memiliki dua marker:

- Marker hijau = permintaan dari pengamat lapangan
- Marker biru = konfirmasi dari operator audio

Atau gunakan dua slider terpisah:

- Slider pertama: Volume Diminta
- Slider kedua: Volume Diatur

Nilai slider dari `0` sampai `100`.

### Aturan Role

Jika role adalah **Pengamat Lapangan**:

- Bisa mengubah slider **Diminta Lapangan**
- Bisa menulis catatan lapangan
- Tidak bisa mengubah slider **Sudah Diatur Operator**

Jika role adalah **Operator Audio**:

- Bisa melihat permintaan dari lapangan
- Bisa mengubah slider **Sudah Diatur Operator**
- Bisa mengontrol player audio/video
- Tidak bisa mengubah slider **Diminta Lapangan**

---

## 4. Status Selisih Volume

Untuk setiap panel, tampilkan status otomatis:

- Jika nilai **Diminta Lapangan** sama dengan **Sudah Diatur Operator**:
  - Status: `Sesuai`
- Jika nilai **Diminta Lapangan** lebih tinggi:
  - Status: `Perlu dinaikkan`
- Jika nilai **Diminta Lapangan** lebih rendah:
  - Status: `Perlu diturunkan`

Tampilkan juga angka selisihnya.

Contoh:

- Microphone: Diminta `70`, Diatur `55`, selisih `+15`, status `Perlu dinaikkan`
- Backsound: Diminta `40`, Diatur `60`, selisih `-20`, status `Perlu diturunkan`

---

## 5. Notes by Observer

Buat kolom catatan dari pengamat lapangan.

Catatan tersinkron secara real-time.

Contoh placeholder:

```text
Contoh: Mic MC kurang jelas di barisan belakang.
Contoh: Backsound terlalu menutupi suara pembicara.
```

Operator dapat membaca catatan tetapi tidak mengeditnya.

---

## 6. Activity Log

Tambahkan log sederhana:

- Waktu ketika pengamat mengubah permintaan volume
- Waktu ketika operator mengonfirmasi pengaturan
- Waktu ketika catatan diperbarui

Contoh:

```text
19:42 - Pengamat meminta Microphone ke 75
19:43 - Operator mengatur Microphone ke 75
19:45 - Catatan diperbarui
```

---

## 7. UI Layout

Buat tampilan modern dan mudah dibaca saat event.

Struktur halaman:

1. Header
   - Nama app: Audio Telegraph
   - Kode room
   - Role aktif
2. Search/Input Player
   - Search bar / input link YouTube
   - Player area
   - Title
   - Duration
3. Volume Panel
   - Microphone panel
   - Backsound panel
4. Notes by Observer
5. Activity Log

### Desain

- Background gelap
- Border merah/oranye seperti garis sketsa
- Teks putih besar dan jelas
- Slider besar agar mudah digunakan di HP
- Gunakan label yang jelas:
  - `Diminta Lapangan`
  - `Sudah Diatur Operator`
  - `Sesuai`
  - `Perlu Dinaikkan`
  - `Perlu Diturunkan`
- Pastikan responsive di layar HP.

---

## 8. Firebase Firestore Structure

Gunakan struktur data seperti ini:

```js
rooms/{roomId}
{
  roomId: string,
  currentMedia: {
    title: string,
    duration: string,
    videoId: string,
    thumbnail: string,
    streamUrl: string
  },
  microphone: {
    requested: number,
    confirmed: number,
    updatedByObserverAt: timestamp,
    updatedByOperatorAt: timestamp
  },
  backsound: {
    requested: number,
    confirmed: number,
    updatedByObserverAt: timestamp,
    updatedByOperatorAt: timestamp
  },
  observerNote: string,
  updatedAt: timestamp
}

rooms/{roomId}/logs/{logId}
{
  message: string,
  createdAt: timestamp,
  role: "observer" | "operator"
}
```

---

## 9. Tambahan UX

- Saat slider diminta dan slider operator belum sama, tampilkan badge **Menunggu operator**.
- Saat sudah sama, tampilkan badge **Sudah disesuaikan**.
- Tambahkan tombol reset room untuk mengatur semua nilai kembali ke default:
  - Microphone requested: `50`
  - Microphone confirmed: `50`
  - Backsound requested: `50`
  - Backsound confirmed: `50`
  - Catatan kosong
- Reset hanya boleh dilakukan oleh operator.

---

## 10. Batasan Penting

- Jangan mencoba membaca volume sistem/perangkat karena browser tidak bisa mengaksesnya secara langsung.
- Jangan mencoba mengontrol mixer fisik.
- Semua slider bersifat manual sebagai alat komunikasi.
- Player Piped hanya untuk membantu memutar sumber audio/video.
- Jika API Piped gagal, website tetap harus bisa dipakai untuk komunikasi volume manual.

---

## Output yang Diinginkan

Buat project React + Vite yang siap dijalankan.

Sertakan file `.env.example` untuk konfigurasi Firebase dan Piped API.

Buat komponen yang rapi:

- `App.jsx`
- `components/RoomSelector.jsx`
- `components/MediaPlayer.jsx`
- `components/VolumePanel.jsx`
- `components/NotesPanel.jsx`
- `components/ActivityLog.jsx`
- `firebase.js`
- `pipedApi.js`

Berikan instruksi singkat cara menjalankan project:

```bash
npm install
npm run dev
npm run build
```

Pastikan tidak ada error saat build.

---

## Catatan Nama Aplikasi

Nama utama yang digunakan: **Audio Telegraph**.

Alternatif nama lain:

- Sound Telegraph
- Volume Bridge
- Stage Audio Relay
