const mongoose = require('mongoose');

const phoneModelSchema = new mongoose.Schema({
  modelNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
  phoneName: { type: String, required: true, trim: true },
  brand: { type: String, default: 'Infinix' },
}, { timestamps: true });

module.exports = mongoose.model('PhoneModel', phoneModelSchema);
