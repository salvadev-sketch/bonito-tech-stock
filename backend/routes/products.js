const express = require('express');
const Product = require('../models/Product');
const auth = require('./middleware');
const router = express.Router();

// List all active products (owner or attendant) — supports ?category= and ?model= filters
router.get('/', auth(), async (req, res) => {
  const { category, model } = req.query;
  const filter = { isActive: true };
  if (category) filter.category = category;
  if (model) filter.compatibleModels = model;
  const products = await Product.find(filter).populate('compatibleModels', 'modelNumber phoneName').sort('name');
  res.json(products);
});

// Low stock alerts (owner or attendant — attendant should see this too, to flag the owner)
router.get('/alerts/low-stock', auth(), async (req, res) => {
  const products = await Product.find({
    isActive: true,
    $expr: { $lte: ['$stock', '$lowStockThreshold'] },
  }).sort('stock');
  res.json(products);
});

// Create product (owner only)
router.post('/', auth(['owner']), async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update product (owner only)
router.put('/:id', auth(['owner']), async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Soft-delete product (owner only)
router.delete('/:id', auth(['owner']), async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product removed' });
});

module.exports = router;
