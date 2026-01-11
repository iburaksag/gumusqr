# 🍰 GumusQR - Dijital QR Menü Sistemi

Pastaneler için modern, mobil uyumlu dijital QR menü sistemi.

## 📦 Proje Yapısı

```
GumusQR/
├── server/              # Node.js Backend
│   ├── database/        # JSON veritabanı
│   ├── routes/          # API endpoints
│   ├── uploads/         # Ürün görselleri
│   └── index.js         # Ana sunucu
├── client/              # React Frontend
│   ├── src/pages/Menu/  # QR Menü (/)
│   └── src/pages/Admin/ # Admin Panel (/admin)
└── package.json         # Root scripts
```

## 🚀 Local Development

```bash
# 1. Backend
cd server && npm install && npm start

# 2. Frontend (yeni terminal)
cd client && npm install && npm run dev
```

**URL'ler:**
- Menü: http://localhost:5173
- Admin: http://localhost:5173/admin
- API: http://localhost:3001

**Giriş:** `admin` / `gumus123`

## 🌐 Production Deployment (Render)

### Build Komutları (Render Dashboard'da gir):
```
Build Command: cd client && npm install && npm run build && cd ../server && npm install
Start Command: cd server && npm start
```

### Environment Variables:
```
NODE_ENV=production
JWT_SECRET=gumusqr-super-secret-key-degistir
```

## 📱 Nasıl Çalışır

**Development:**
```
localhost:5173 (Frontend) ──► localhost:3001 (Backend API)
```

**Production:**
```
gumuspastanesi.com
├── /           → Menü (static)
├── /admin      → Admin Panel (static)
└── /api/*      → Backend API
```

Tek domain, tek sunucu - backend hem API'yi hem frontend'i serve eder.

## 🎨 Özellikler

- ✅ Modern mobil uyumlu tasarım
- ✅ Kategori bazlı menü yönetimi
- ✅ Görsel yükleme (WebP optimizasyonu)
- ✅ JWT authentication
- ✅ Türkçe arayüz

## 📄 Lisans

MIT
