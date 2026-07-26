const express = require('express');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');
const auth = require('./middleware');
const router = express.Router();

// Overview summary (owner only)
router.get('/summary', auth(['owner']), async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });
    const totalCostValue = products.reduce((s, p) => s + p.costPrice * p.stock, 0);
    const totalRetailValue = products.reduce((s, p) => s + p.salePrice * p.stock, 0);
    const lowStockCount = products.filter(p => p.stock <= p.lowStockThreshold).length;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const todayMovements = await StockMovement.find({ createdAt: { $gte: startOfToday } });
    const todayIn = todayMovements.filter(m => m.type === 'IN').reduce((s, m) => s + m.quantity, 0);
    const todayOut = todayMovements.filter(m => m.type === 'OUT').reduce((s, m) => s + m.quantity, 0);
    const todaySalesRevenue = todayMovements
      .filter(m => m.type === 'OUT' && m.reason === 'SALE')
      .reduce((s, m) => s + (m.unitPrice || 0) * m.quantity, 0);

    res.json({
      totalProducts: products.length,
      totalCostValue,
      totalRetailValue,
      lowStockCount,
      todayIn,
      todayOut,
      todaySalesRevenue,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
