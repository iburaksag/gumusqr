import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Import routes
import authRouter, { authMiddleware } from './routes/auth.js';
import publicRouter from './routes/public.js';
import categoriesRouter from './routes/categories.js';
import productsRouter from './routes/products.js';
import settingsRouter from './routes/settings.js';

// Public routes (no auth required)
app.use('/api/public', publicRouter);
app.use('/api/auth', authRouter);

// Protected routes (auth required)
app.use('/api/categories', authMiddleware, categoriesRouter);
app.use('/api/products', authMiddleware, productsRouter);
app.use('/api/settings', authMiddleware, settingsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Production: Serve frontend from client/dist
const clientDistPath = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  
  // SPA fallback - tüm route'ları index.html'e yönlendir
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
  console.log('✓ Serving frontend from client/dist');
}

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Bir hata oluştu' });
});

// Start server - tüm network interface'lerden erişilebilir
app.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔════════════════════════════════════════════╗
║           GumusQR API Server               ║
╠════════════════════════════════════════════╣
║  Local:   http://localhost:${PORT}            ║
║  Network: http://0.0.0.0:${PORT}              ║
╚════════════════════════════════════════════╝
  `);
});
