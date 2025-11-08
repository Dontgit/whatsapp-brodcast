# WhatsApp Broadcast Application

Aplikasi broadcast WhatsApp berbasis web menggunakan Node.js, Express.js, EJS, dan whatsapp-web.js.

## Fitur

- 🔐 Autentikasi menggunakan QR Code yang ditampilkan di website
- 📱 Kirim pesan ke satu nomor
- 📢 Broadcast pesan ke banyak nomor sekaligus
- ⏱️ Pengaturan delay antar pesan
- 📊 Real-time progress tracking saat broadcast
- 🔌 WebSocket untuk update real-time
- 💾 Session WhatsApp tersimpan (tidak perlu scan QR setiap kali)

## Instalasi

1. Clone atau download project ini

2. Install dependencies:
```bash
npm install
```

3. Jalankan aplikasi:
```bash
npm start
```

Atau untuk development dengan auto-reload:
```bash
npm run dev
```

4. Buka browser dan akses: `http://localhost:3000`

## Cara Penggunaan

### 1. Login WhatsApp
- Buka aplikasi di browser
- Scan QR Code yang muncul menggunakan WhatsApp Anda
- Buka WhatsApp > Menu (titik tiga) > Perangkat Tertaut > Tautkan Perangkat
- Scan QR Code di website

### 2. Kirim Pesan Tunggal
- Setelah login, klik "Go to Broadcast"
- Masukkan nomor WhatsApp (format: 628123456789)
- Ketik pesan Anda
- Klik "Kirim Pesan"

### 3. Broadcast ke Banyak Nomor
- Di halaman broadcast, masukkan daftar nomor (satu nomor per baris)
- Format nomor: 628123456789 (tanpa tanda +)
- Ketik pesan broadcast
- Atur delay antar pesan (rekomendasi: 2000-5000ms)
- Klik "Mulai Broadcast"
- Lihat progress secara real-time

## Struktur Project

```
whatsapp-broadcast/
├── server.js                 # Main server file
├── package.json             # Dependencies
├── views/
│   ├── index.ejs           # Home page (QR Code login)
│   └── broadcast.ejs       # Broadcast page
├── public/
│   ├── css/
│   │   └── style.css       # Styling
│   └── js/
│       ├── main.js         # Main page logic
│       └── broadcast.js    # Broadcast page logic
└── .wwebjs_auth/           # WhatsApp session (auto-generated)
```

## API Endpoints

### GET /
Halaman utama untuk login dengan QR Code

### GET /broadcast
Halaman broadcast (hanya bisa diakses setelah login)

### GET /api/status
Mendapatkan status koneksi WhatsApp

### POST /api/send-message
Kirim pesan ke satu nomor

Request body:
```json
{
  "number": "628123456789",
  "message": "Hello!"
}
```

### POST /api/broadcast
Broadcast pesan ke banyak nomor

Request body:
```json
{
  "numbers": ["628123456789", "628987654321"],
  "message": "Hello everyone!",
  "delay": 2000
}
```

### POST /api/logout
Logout dari WhatsApp

## WebSocket Events

### Client -> Server
- `connection`: Koneksi baru

### Server -> Client
- `qr`: QR Code untuk scan
- `ready`: WhatsApp siap digunakan
- `authenticated`: Autentikasi berhasil
- `auth_failure`: Autentikasi gagal
- `disconnected`: WhatsApp terputus
- `broadcast_progress`: Progress broadcast real-time

## Teknologi yang Digunakan

- **Node.js**: Runtime JavaScript
- **Express.js**: Web framework
- **EJS**: Template engine
- **whatsapp-web.js**: Library WhatsApp Web
- **Socket.io**: Real-time communication
- **QRCode**: Generate QR Code
- **Bootstrap 5**: UI framework
- **Font Awesome**: Icons

## Catatan Penting

1. **Delay Antar Pesan**: Disarankan menggunakan delay minimal 2000ms (2 detik) untuk menghindari spam detection oleh WhatsApp

2. **Session**: Session WhatsApp tersimpan di folder `.wwebjs_auth/`. Jangan hapus folder ini jika ingin tetap login

3. **Format Nomor**: Gunakan format internasional tanpa tanda + (contoh: 628123456789)

4. **Limit**: WhatsApp mungkin membatasi jumlah pesan yang dapat dikirim dalam waktu tertentu. Gunakan dengan bijak

## Troubleshooting

### QR Code tidak muncul
- Pastikan dependencies terinstall dengan benar
- Coba restart aplikasi
- Hapus folder `.wwebjs_auth/` dan scan ulang

### Pesan tidak terkirim
- Pastikan format nomor benar (628xxx tanpa +)
- Cek koneksi internet
- Pastikan nomor terdaftar di WhatsApp

### Session expired
- Hapus folder `.wwebjs_auth/`
- Restart aplikasi
- Scan QR Code ulang

## License

ISC

## Disclaimer

Gunakan aplikasi ini dengan bijak dan sesuai dengan ketentuan WhatsApp. Penggunaan untuk spam atau aktivitas ilegal adalah tanggung jawab pengguna.
