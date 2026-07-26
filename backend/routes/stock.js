const express = require('express');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');
const auth = require('./middleware');
const router = express.Router();

// Stock IN (owner only — receiving new inventory)
router.post('/in', auth(['owner']), async (req, res) => {
  try {
    const { productId, quantity, unitCost, reason, note } = req.body;
    if (!quantity || quantity < 1) return res.status(400).json({ message: 'Quantity must be at least 1' });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.stock += Number(quantity);
    if (unitCost !== undefined) product.costPrice = unitCost;
    await product.save();

    const movement = await StockMovement.create({
      product: product._id,
      productName: product.name,
      type: 'IN',
      quantity,
      unitCost: unitCost ?? product.costPrice,
      reason: reason || 'PURCHASE',
      note,
      recordedBy: req.user.id,
      recordedByName: req.user.name,
    });

    res.status(201).json({ movement, newStock: product.stock });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Stock OUT (owner or attendant — recording a sale, damage, etc.)
router.post('/out', auth(['owner', 'attendant']), async (req, res) => {
  try {
    const { productId, quantity, reason, note } = req.body;
    if (!quantity || quantity < 1) return res.status(400).json({ message: 'Quantity must be at least 1' });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.stock < quantity) return res.status(400).json({ message: `Only ${product.stock} left in stock` });

    product.stock -= Number(quantity);
    await product.save();

    const movement = await StockMovement.create({
      product: product._id,
      productName: product.name,
      type: 'OUT',
      quantity,
      unitPrice: product.salePrice,
      reason: reason || 'SALE',
      note,
      recordedBy: req.user.id,
      recordedByName: req.user.name,
    });

    res.status(201).json({ movement, newStock: product.stock });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Full movement history with cost data (owner only)
router.get('/movements', auth(['owner']), async (req, res) => {
  try {
    const { from, to, product, type } = req.query;
    const filter = {};
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }
    if (product) filter.product = product;
    if (type) filter.type = type;

    const movements = await StockMovement.find(filter).sort('-createdAt').limit(500);
    res.json(movements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Attendant: view their own recorded movements (no cost data exposed)
router.get('/movements/mine', auth(['attendant']), async (req, res) => {
  const movements = await StockMovement.find({ recordedBy: req.user.id })
    .select('-unitCost')
    .sort('-createdAt')
    .limit(200);
  res.json(movements);
});

// Stock audit / evaluation (owner only) — compare a physical count against system stock
// and auto-correct any discrepancy, logging a CORRECTION movement per product so there's
// a clear audit trail of what was adjusted and why.
router.post('/audit', auth(['owner']), async (req, res) => {
  try {
    const { counts, note } = req.body; // counts: [{ productId, countedQty }]
    if (!Array.isArray(counts) || counts.length === 0) {
      return res.status(400).json({ message: 'Provide at least one product count' });
    }

    const results = [];
    for (const { productId, countedQty } of counts) {
      const product = await Product.findById(productId);
      if (!product) continue;

      const systemStock = product.stock;
      const variance = countedQty - systemStock;

      if (variance !== 0) {
        product.stock = countedQty;
        await product.save();

        await StockMovement.create({
          product: product._id,
          productName: product.name,
          type: variance > 0 ? 'IN' : 'OUT',
          quantity: Math.abs(variance),
          reason: 'CORRECTION',
          note: note || `Stock audit: system said ${systemStock}, counted ${countedQty}`,
          recordedBy: req.user.id,
          recordedByName: req.user.name,
        });
      }

      results.push({
        productId: product._id,
        productName: product.name,
        systemStock,
        countedQty,
        variance,
      });
    }

    res.json({ results });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
