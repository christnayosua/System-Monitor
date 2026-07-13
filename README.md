# System Monitor Widget 🖥️

Widget pemantau performa sistem desktop yang minimalis, modern, dan sangat ringan, dibangun menggunakan **Tauri v2**, **Rust** di sisi backend, serta **Vanilla HTML, CSS, dan JavaScript (Chart.js)** di sisi frontend. 

Widget ini dirancang dengan gaya *frameless overlay* transparan (glassmorphism) yang melayang di atas aplikasi lain (always on top) dan dapat digeser posisinya secara bebas di layar monitor Anda.

## ✨ Fitur Utama

- 📊 **Dual Monitoring Real-time**: Memantau utilisasi CPU dan RAM secara real-time melalui visualisasi diagram lingkaran (doughnut chart) ganda yang elegan.
- ⚙️ **Top Processes Manager**: Menampilkan daftar 5 proses teratas yang paling banyak memakan sumber daya sistem. Anda dapat mengganti filter pengurutan berdasarkan pemakaian CPU atau RAM.
- 🛑 **Kill Process Utility**: Memungkinkan Anda mematikan proses yang memakan resource berlebih langsung dari widget dengan konfirmasi modal kustom yang aman.
- 🪟 **Frameless & Draggable Widget**: Tampilan tanpa frame jendela bawaan OS dengan bar khusus (*drag handle*) di bagian atas yang memiliki animasi responsif saat disentuh untuk menggeser posisi widget.
- 💎 **Premium Glassmorphic Design**: Desain visual transparan dengan efek blur latar belakang (*backdrop blur*), bayangan halus, dan skema warna kontras tinggi.

## 🛠️ Tech Stack

- **Backend**: Rust (menggunakan library `sysinfo` untuk mengambil statistik OS)
- **Frontend**: Vanilla HTML5, CSS3, ES6 JavaScript, Chart.js (CDN)
- **Framework**: Tauri v2 (menghubungkan webview frontend dengan sistem operasi lokal secara aman)

## 🚀 Cara Menjalankan secara Lokal

### Prasyarat
Pastikan Anda sudah menginstal alat-alat pengembangan berikut di komputer Anda:
- [Rust & Cargo](https://www.rust-lang.org/tools/install)
- [Node.js](https://nodejs.org/) (npm)

### Langkah-langkah
1. **Clone repository ini** (setelah diunggah ke GitHub):
   ```bash
   git clone <URL_REPOSITORI_ANDA>
   cd System-Monitor
   ```

2. **Instal dependensi frontend**:
   ```bash
   npm install
   ```

3. **Jalankan aplikasi dalam mode pengembangan**:
   ```bash
   npm run tauri dev
   ```
   Tauri akan mengompilasi kode Rust dan membuka widget secara otomatis di layar Anda.

***

*Dibuat untuk kebutuhan pemantauan performa sistem yang praktis dan estetik.*
