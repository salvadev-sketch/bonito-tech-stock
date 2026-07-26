const express = require('express');
const Category = require('../models/Category');
const auth = require('./middleware');
const router = express.Router();

const DEFAULTS = ['Screen Protectors', 'Batteries', 'Anti-Shock Cases', 'Phone Covers'];

async function ensureDefaults() {
  const count = await Category.countDocuments();
  if (count === 0) {
    await Category.insertMany(DEFAULTS.map(name => ({ name })));
  }
}

// List categories (owner or attendant) — auto-seeds the 4 defaults on first call
router.get('/', auth(), async (req, res) => {
  await ensureDefaults();
  const categories = await Category.find().sort('name');
  res.json(categories);
});

// Add a category (owner only)
router.post('/', auth(['owner']), async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: 'Category name is required' });
    const category = await Category.create({ name: name.trim() });
    res.status(201).json(category);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Category already exists' });
    res.status(500).json({ message: err.message });
  }
});

// Delete a category (owner only)
router.delete('/:id', auth(['owner']), async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Category deleted' });
});

module.exports = router;
