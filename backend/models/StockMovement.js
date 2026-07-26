const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true }, // snapshot in case product is later renamed/deleted
  type: { type: String, enum: ['IN', 'OUT'], required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitCost: { type: Number },   // snapshot of costPrice at time of movement (relevant for IN)
  unitPrice: { type: Number },  // snapshot of salePrice at time of movement (relevant for OUT/sale)
  reason: { type: String, enum: ['PURCHASE', 'SALE', 'RETURN', 'DAMAGE', 'CORRECTION'], required: true },
  note: { type: String, maxlength: 300 },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recordedByName: { type: String, required: true },
}, { timestamps: true });

stockMovementSchema.index({ createdAt: -1 });
stockMovementSchema.index({ product: 1 });

module.exports = mongoose.model('StockMovement', stockMovementSchema);
