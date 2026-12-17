# 🐾 CatMatch — Sistem Rekomendasi Ras Kucing

**CatMatch** adalah aplikasi web sistem rekomendasi ras kucing yang membantu calon pemilik menemukan ras kucing paling sesuai dengan gaya hidup, lingkungan tempat tinggal, dan preferensi perawatan mereka.

Aplikasi ini memadukan perhitungan deterministik **Weighted Similarity Scoring (WSM / SAW)** dengan **Google Gemini AI** untuk memahami input bahasa alami (*natural language*) dan menyusun penjelasan rekomendasi yang mudah dipahami.

---

## ✨ Fitur Utama

- **Rekomendasi Deterministik (Weighted Similarity Scoring):** Menghitung persentase kecocokan ras kucing secara konsisten dan transparan berdasarkan lingkungan tempat tinggal, tingkat aktivitas, kasih sayang, kebutuhan grooming, toleransi rontok bulu, kebutuhan sosial, vokalisasi, keramahan terhadap anak & anjing, serta ukuran tubuh.
- **Input Bahasa Alami & Penjelasan AI (Google Gemini API):** Pengguna dapat menuliskan preferensi secara bebas untuk diparsing otomatis ke form preferensi, serta mendapatkan penjelasan naratif hasil rekomendasi tanpa memengaruhi skor peringkat deterministik.
- **Eksplorasi & Manajemen Dataset Ras Kucing:** Terintegrasi dengan [The Cat API](https://thecatapi.com/) dan dataset master ras kucing (`data/master_breeds.csv`) yang tersimpan di **SQLite**, lengkap dengan pencarian, filter, modal detail ras, laporan kualitas data, serta ekspor dataset ke JSON/CSV.
- **Antarmuka Modern & Bilingual:** Mendukung **Bahasa Indonesia** dan **Bahasa Inggris**, dilengkapi visualisasi *breakdown* skor kecocokan dan tampilan responsif.

---

## 🛠️ Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Backend:** Node.js, Express.js, Drizzle ORM, SQLite (`better-sqlite3`)
- **Integrasi:** The Cat API, Google Gemini API (`@google/generative-ai`)

---

## 🚀 Cara Menjalankan Proyek

### Prasyarat
- Node.js >= 18
- npm

### 1. Instalasi Dependensi

```bash
# Install dependensi backend
npm install

# Install dependensi frontend
npm --prefix client install
```

### 2. Konfigurasi Environment

Salin file `.env.example` menjadi `.env`, lalu isi API key yang diperlukan:

```bash
cp .env.example .env
```

```env
THE_CAT_API_KEY=YOUR_API_KEY_HERE
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE   # Opsional (untuk input bahasa alami & penjelasan AI)
PORT=3000
NODE_ENV=development
```

### 3. Inisialisasi Database & Data Ras Kucing

```bash
# Buat tabel SQLite
npm run migrate

# Import dataset master ras kucing (atau sinkronisasi dari The Cat API)
npm run import:master
# atau:
npm run sync
```

### 4. Build Frontend & Jalankan Server

```bash
# Build React frontend ke client/dist
npm run build

# Jalankan server (development)
npm run dev

# atau production
npm start
```

Untuk pengembangan frontend secara terpisah (Vite HMR):
```bash
npm run client:dev
```

Server berjalan di: `http://localhost:3000`

---

## 📡 API Endpoints

### Rekomendasi
| Method | Path | Deskripsi |
|--------|------|-----------|
| `POST` | `/api/recommend` | Hitung rekomendasi ras kucing dari preferensi terstruktur |
| `POST` | `/api/recommend/parse` | Parse input bahasa alami (*natural language*) menjadi preferensi JSON |
| `GET` | `/api/recommend/status` | Status sistem rekomendasi & ketersediaan Gemini AI |
| `GET` | `/api/recommend/breeds/:id` | Detail lengkap satu ras kucing |

### Dataset & Breed
| Method | Path | Deskripsi |
|--------|------|-----------|
| `GET` | `/api/breeds` | Daftar semua breed dari database (mendukung `?name=&origin=&page=&limit=`) |
| `GET` | `/api/breeds/:id` | Detail satu breed |
| `POST` | `/api/breeds/sync` | Trigger sinkronisasi data breed dari The Cat API |
| `GET` | `/api/breeds/export` | Export dataset JSON |
| `GET` | `/api/breeds/report` | Laporan kualitas data (*data quality report*) |
| `GET` | `/api/health` | Health check server |

---

## 📁 Struktur Proyek

```text
├── .env.example                # Template konfigurasi environment
├── client/                     # Frontend React + TypeScript + Tailwind CSS
│   └── src/
│       ├── api/                # HTTP client ke backend
│       ├── components/         # Navbar, Footer, ScoreBar, BreedDetailModal, Mascot
│       ├── context/            # LanguageContext (ID / EN)
│       ├── pages/              # HomePage, RecommendPage, ResultPage, DatasetPage
│       ├── types/              # TypeScript interfaces
│       └── utils/              # Terjemahan deskripsi breed
├── src/                        # Backend Express.js + Drizzle ORM
│   ├── config/                 # Validasi env & bobot scoring (scoringWeights.js)
│   ├── db/                     # Koneksi SQLite, schema, migrasi
│   ├── routes/                 # Endpoint /api/breeds & /api/recommend
│   ├── services/               # Recommendation engine, Gemini AI, Cat API, Sync
│   ├── utils/                  # Data transformer, quality report, temperament parser
│   └── app.js                  # Entry point server
├── scripts/                    # CLI sync, import master data, export dataset, & test
├── data/                       # Master CSV & database lokal SQLite
└── public/                     # Fallback static assets
```
