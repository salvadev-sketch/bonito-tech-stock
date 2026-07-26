const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sku: { type: String, trim: true },
  category: { type: String, required: true },
  costPrice: { type: Number, required: true, default: 0 },
  salePrice: { type: Number, required: true, default: 0 },
  stock: { type: Number, required: true, default: 0 },
  lowStockThreshold: { type: Number, default: 5 },
  compatibleModels: [{ type: mongoose.Schema.Types.ObjectId, ref: 'PhoneModel' }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
