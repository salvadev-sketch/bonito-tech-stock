const express = require('express');
const PhoneModel = require('../models/PhoneModel');
const auth = require('./middleware');
const router = express.Router();

const DEFAULTS = [
  { modelNumber: 'X606', phoneName: 'Infinix Hot 6' },
  { modelNumber: 'X608', phoneName: 'Infinix Hot 6 Pro' },
  { modelNumber: 'X622', phoneName: 'Infinix Hot S3X' },
  { modelNumber: 'X623', phoneName: 'Infinix Hot 6X' },
  { modelNumber: 'X624', phoneName: 'Infinix Hot 7' },
  { modelNumber: 'X625', phoneName: 'Infinix Hot 7 Pro' },
  { modelNumber: 'X650', phoneName: 'Infinix Hot 8 Lite' },
  { modelNumber: 'X650B', phoneName: 'Infinix Hot 8' },
  { modelNumber: 'X6511', phoneName: 'Infinix Smart 6' },
  { modelNumber: 'X6525', phoneName: 'Infinix Smart 8' },
  { modelNumber: 'X655', phoneName: 'Infinix Hot 9' },
  { modelNumber: 'X656', phoneName: 'Infinix Smart 4' },
  { modelNumber: 'X657', phoneName: 'Infinix Smart 5' },
  { modelNumber: 'X658E', phoneName: 'Infinix Hot 10i' },
  { modelNumber: 'X659B', phoneName: 'Infinix Hot 10i' },
  { modelNumber: 'X665', phoneName: 'Infinix Hot 12i' },
  { modelNumber: 'X680', phoneName: 'Infinix Hot 9 Lite' },
  { modelNumber: 'X680B', phoneName: 'Infinix Hot 9 Play' },
  { modelNumber: 'X6812', phoneName: 'Infinix Hot 11S' },
  { modelNumber: 'X6816', phoneName: 'Infinix Hot 12 Play' },
  { modelNumber: 'X6817', phoneName: 'Infinix Hot 12' },
  { modelNumber: 'X682B', phoneName: 'Infinix Hot 10' },
  { modelNumber: 'X683', phoneName: 'Infinix Note 8i' },
  { modelNumber: 'X6831', phoneName: 'Infinix Hot 30' },
  { modelNumber: 'X6836', phoneName: 'Infinix Hot 40' },
  { modelNumber: 'X6882', phoneName: 'Infinix Hot 50i' },
  { modelNumber: 'KC8', phoneName: 'Spark 4', brand: 'Tecno' },
  { modelNumber: 'KD7', phoneName: 'Spark 5 Pro', brand: 'Tecno' },
  { modelNumber: 'KE5', phoneName: 'Spark Go 2020', brand: 'Tecno' },
  { modelNumber: 'KE5K', phoneName: 'Spark 6 Go', brand: 'Tecno' },
  { modelNumber: 'KE6', phoneName: 'Spark 6 Air', brand: 'Tecno' },
  { modelNumber: 'KF6', phoneName: 'Spark 7', brand: 'Tecno' },
  { modelNumber: 'KF6P', phoneName: 'Spark 7T', brand: 'Tecno' },
  { modelNumber: 'KF7J', phoneName: 'Spark 7P', brand: 'Tecno' },
  { modelNumber: 'KF8', phoneName: 'Spark 7 Pro', brand: 'Tecno' },
  { modelNumber: 'KG5', phoneName: 'Spark Go 2022', brand: 'Tecno' },
  { modelNumber: 'KG5H', phoneName: 'Spark Go 2022', brand: 'Tecno' },
  { modelNumber: 'KG5K', phoneName: 'Spark 8C', brand: 'Tecno' },
  { modelNumber: 'KG5P', phoneName: 'Spark 9', brand: 'Tecno' },
  { modelNumber: 'KG6K', phoneName: 'Spark 8', brand: 'Tecno' },
  { modelNumber: 'KG6P', phoneName: 'Spark 8T', brand: 'Tecno' },
  { modelNumber: 'KG7', phoneName: 'Spark 8 Pro', brand: 'Tecno' },
  { modelNumber: 'KH6', phoneName: 'Spark 9T', brand: 'Tecno' },
  { modelNumber: 'KI5', phoneName: 'Spark 10', brand: 'Tecno' },
  { modelNumber: 'KI5K', phoneName: 'Spark 10C', brand: 'Tecno' },
  { modelNumber: 'KI5Q', phoneName: 'Spark 10 Pro', brand: 'Tecno' },
  { modelNumber: 'KI7', phoneName: 'Spark 20', brand: 'Tecno' },
  { modelNumber: 'KI8', phoneName: 'Spark 10 5G', brand: 'Tecno' },
  { modelNumber: 'KJ5', phoneName: 'Spark 20C', brand: 'Tecno' },
  { modelNumber: 'KJ6', phoneName: 'Spark 20 Pro', brand: 'Tecno' },
  { modelNumber: 'KL6', phoneName: 'Spark 30', brand: 'Tecno' },
  { modelNumber: 'KL7', phoneName: 'Spark 30 Pro', brand: 'Tecno' },
];

async function ensureDefaults() {
  const count = await PhoneModel.countDocuments();
  if (count === 0) await PhoneModel.insertMany(DEFAULTS);
}

// List all phone models (owner or attendant) — auto-seeds defaults on first call
router.get('/', auth(), async (req, res) => {
  await ensureDefaults();
  const { brand } = req.query;
  const filter = brand ? { brand } : {};
  const models = await PhoneModel.find(filter).sort('phoneName');
  res.json(models);
});

// Add a phone model (owner only)
router.post('/', auth(['owner']), async (req, res) => {
  try {
    const { modelNumber, phoneName, brand } = req.body;
    if (!modelNumber || !phoneName) return res.status(400).json({ message: 'Model number and phone name are required' });
    const model = await PhoneModel.create({ modelNumber, phoneName, brand: brand || 'Infinix' });
    res.status(201).json(model);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Model number already exists' });
    res.status(500).json({ message: err.message });
  }
});

// Delete a phone model (owner only)
router.delete('/:id', auth(['owner']), async (req, res) => {
  await PhoneModel.findByIdAndDelete(req.params.id);
  res.json({ message: 'Phone model deleted' });
});

module.exports = router;
