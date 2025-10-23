# Galaxy Hall - Sederhana

Website pemesanan gedung sederhana menggunakan Flask + MongoDB Atlas.

Persyaratan:
- Python 3.8+
- Virtualenv (opsional)
- Set environment variable MONGODB_URI ke connection string MongoDB Atlas Anda.

Menjalankan (Windows PowerShell):

```powershell
python -m venv .venv; .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Opsi A - gunakan .env (direkomendasikan untuk development lokal):

1. Copy `.env.example` ke `.env` dan isi `MONGODB_URI` serta `FLASK_SECRET`.
2. Jalankan:

```powershell
python app.py
```

Opsi B - set environment variable secara manual (session PowerShell):

```powershell
$env:MONGODB_URI = 'mongodb+srv://username:password@cluster0.../galaxy_hall?retryWrites=true&w=majority'
$env:FLASK_SECRET = 'secret'
python app.py
```

Catatan:
- Template awal menyertakan file `static/img/background.jpg` sebagai placeholder — ganti dengan gambar galaksi.
- Admin login sederhana: username `admin`, password `password` (hanya demo).
- Untuk menambahkan data gedung ke database, masukkan dokumen pada koleksi `halls` dengan fields: name, capacity, price, status.