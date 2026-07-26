require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

const allowedOrigins = (process.env.FRONTEND_ORIGIN || '').split(',').map(o => o.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
}));
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/phone-models', require('./routes/phoneModels'));
app.use('/api/products', require('./routes/products'));
app.use('/api/stock', require('./routes/stock'));
app.use('/api/reports', require('./routes/reports'));

app.get('/', (req, res) => res.json({ status: 'Stock Tracker API running' }));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('[db] connected to MongoDB');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`[server] stock-tracker API listening on :${PORT}`));
  })
  .catch(err => {
    console.error('[server] failed to connect to MongoDB, exiting:', err.message);
    process.exit(1);
  });
