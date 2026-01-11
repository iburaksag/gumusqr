import express from 'express';
import db, { getNextId, save } from '../database/db.js';

const router = express.Router();

// Get all categories
router.get('/', (req, res) => {
  try {
    const categories = db.data.categories
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      .map(cat => ({
        ...cat,
        product_count: db.data.products.filter(p => p.category_id === cat.id).length
      }));
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single category
router.get('/:id', (req, res) => {
  try {
    const category = db.data.categories.find(c => c.id === parseInt(req.params.id));
    if (!category) {
      return res.status(404).json({ error: 'Kategori bulunamadı' });
    }
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create category
router.post('/', async (req, res) => {
  try {
    const { name, description, sort_order, is_active } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Kategori adı gerekli' });
    }
    
    const newCategory = {
      id: getNextId('categories'),
      name,
      description: description || '',
      sort_order: sort_order || 0,
      is_active: is_active !== undefined ? is_active : 1,
      created_at: new Date().toISOString()
    };
    
    db.data.categories.push(newCategory);
    await save();
    
    res.status(201).json(newCategory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update category
router.put('/:id', async (req, res) => {
  try {
    const { name, description, sort_order, is_active } = req.body;
    const id = parseInt(req.params.id);
    
    const index = db.data.categories.findIndex(c => c.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Kategori bulunamadı' });
    }
    
    const existing = db.data.categories[index];
    db.data.categories[index] = {
      ...existing,
      name: name || existing.name,
      description: description !== undefined ? description : existing.description,
      sort_order: sort_order !== undefined ? sort_order : existing.sort_order,
      is_active: is_active !== undefined ? is_active : existing.is_active
    };
    
    await save();
    res.json(db.data.categories[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete category
router.delete('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    const index = db.data.categories.findIndex(c => c.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Kategori bulunamadı' });
    }
    
    // Check if category has products
    const productCount = db.data.products.filter(p => p.category_id === id).length;
    if (productCount > 0) {
      return res.status(400).json({ error: 'Bu kategoride ürünler var. Önce ürünleri silin veya taşıyın.' });
    }
    
    db.data.categories.splice(index, 1);
    await save();
    
    res.json({ message: 'Kategori silindi' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reorder categories
router.post('/reorder', async (req, res) => {
  try {
    const { orders } = req.body;
    
    for (const order of orders) {
      const cat = db.data.categories.find(c => c.id === order.id);
      if (cat) {
        cat.sort_order = order.sort_order;
      }
    }
    
    await save();
    res.json({ message: 'Sıralama güncellendi' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
