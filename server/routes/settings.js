import express from 'express';
import db, { save } from '../database/db.js';

const router = express.Router();

// Get all settings
router.get('/', (req, res) => {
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

// Update settings
router.put('/', async (req, res) => {
  try {
    const settings = req.body;
    
    for (const [key, value] of Object.entries(settings)) {
      const existing = db.data.settings.find(s => s.key === key);
      if (existing) {
        existing.value = value;
      } else {
        db.data.settings.push({ key, value });
      }
    }
    
    await save();
    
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
