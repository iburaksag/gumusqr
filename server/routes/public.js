import express from 'express';
import db from '../database/db.js';

const router = express.Router();

// Get menu data (categories with products)
router.get('/menu', (req, res) => {
  try {
    const categories = db.data.categories
      .filter(c => c.is_active === 1)
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    
    const products = db.data.products
      .filter(p => p.is_active === 1)
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    
    const menu = categories.map(category => ({
      id: category.id,
      name: category.name,
      description: category.description,
      products: products
        .filter(p => p.category_id === category.id)
        .map(p => ({
          id: p.id,
          name: p.name,
          description: p.description,
          price: p.price,
          image_path: p.image_path
        }))
    }));
    
    res.json(menu);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get settings
router.get('/settings', (req, res) => {
  try {
    const settingsObj = {};
    db.data.settings.forEach(s => {
      settingsObj[s.key] = s.value;
    });
    res.json(settingsObj);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
