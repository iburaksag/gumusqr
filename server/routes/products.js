import express from 'express';
import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import db, { getNextId, save } from '../database/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = express.Router();

// Multer config
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Sadece JPEG, PNG ve WebP formatları desteklenir'));
    }
  }
});

// Helper: Save and optimize image
async function saveImage(buffer, filename) {
  const uploadsDir = path.join(__dirname, '../uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  const webpFilename = `${filename}.webp`;
  const filepath = path.join(uploadsDir, webpFilename);
  
  await sharp(buffer)
    .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 90 })
    .toFile(filepath);
  
  return webpFilename;
}

// Helper: Delete image
function deleteImage(imagePath) {
  if (!imagePath) return;
  const filepath = path.join(__dirname, '../uploads', imagePath);
  if (fs.existsSync(filepath)) {
    fs.unlinkSync(filepath);
  }
}

// Get all products
router.get('/', (req, res) => {
  try {
    const products = db.data.products
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      .map(prod => {
        const category = db.data.categories.find(c => c.id === prod.category_id);
        return { ...prod, category_name: category?.name || '' };
      });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get products by category
router.get('/category/:categoryId', (req, res) => {
  try {
    const categoryId = parseInt(req.params.categoryId);
    const products = db.data.products
      .filter(p => p.category_id === categoryId)
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single product
router.get('/:id', (req, res) => {
  try {
    const product = db.data.products.find(p => p.id === parseInt(req.params.id));
    if (!product) {
      return res.status(404).json({ error: 'Ürün bulunamadı' });
    }
    const category = db.data.categories.find(c => c.id === product.category_id);
    res.json({ ...product, category_name: category?.name || '' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create product
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { category_id, name, description, price, sort_order, is_active } = req.body;
    
    if (!category_id || !name || !price) {
      return res.status(400).json({ error: 'Kategori, ürün adı ve fiyat gerekli' });
    }
    
    const category = db.data.categories.find(c => c.id === parseInt(category_id));
    if (!category) {
      return res.status(400).json({ error: 'Geçersiz kategori' });
    }
    
    let imagePath = null;
    if (req.file) {
      const filename = `product_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      imagePath = await saveImage(req.file.buffer, filename);
    }
    
    const newProduct = {
      id: getNextId('products'),
      category_id: parseInt(category_id),
      name,
      description: description || '',
      price: parseFloat(price),
      image_path: imagePath,
      sort_order: parseInt(sort_order) || 0,
      is_active: is_active !== undefined ? parseInt(is_active) : 1,
      created_at: new Date().toISOString()
    };
    
    db.data.products.push(newProduct);
    await save();
    
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update product
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { category_id, name, description, price, sort_order, is_active, remove_image } = req.body;
    
    const index = db.data.products.findIndex(p => p.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Ürün bulunamadı' });
    }
    
    const existing = db.data.products[index];
    let imagePath = existing.image_path;
    
    if (remove_image === 'true' || remove_image === true) {
      deleteImage(existing.image_path);
      imagePath = null;
    }
    
    if (req.file) {
      deleteImage(existing.image_path);
      const filename = `product_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      imagePath = await saveImage(req.file.buffer, filename);
    }
    
    db.data.products[index] = {
      ...existing,
      category_id: category_id ? parseInt(category_id) : existing.category_id,
      name: name || existing.name,
      description: description !== undefined ? description : existing.description,
      price: price !== undefined ? parseFloat(price) : existing.price,
      image_path: imagePath,
      sort_order: sort_order !== undefined ? parseInt(sort_order) : existing.sort_order,
      is_active: is_active !== undefined ? parseInt(is_active) : existing.is_active
    };
    
    await save();
    res.json(db.data.products[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete product
router.delete('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    const index = db.data.products.findIndex(p => p.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Ürün bulunamadı' });
    }
    
    deleteImage(db.data.products[index].image_path);
    db.data.products.splice(index, 1);
    await save();
    
    res.json({ message: 'Ürün silindi' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reorder products
router.post('/reorder', async (req, res) => {
  try {
    const { orders } = req.body;
    
    for (const order of orders) {
      const prod = db.data.products.find(p => p.id === order.id);
      if (prod) {
        prod.sort_order = order.sort_order;
      }
    }
    
    await save();
    res.json({ message: 'Sıralama güncellendi' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
