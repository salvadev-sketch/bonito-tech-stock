const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('./middleware');
const { authLimiter } = require('./rateLimiter');
const router = express.Router();

const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '30d' });

// One-time setup: creates the first OWNER account. Only works while no users exist yet,
// so it can't be used to create extra accounts later.
router.post('/setup', authLimiter, async (req, res) => {
  try {
    const count = await User.countDocuments();
    if (count > 0) return res.status(403).json({ message: 'Setup already completed. Ask the owner to create your account.' });

    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password are required' });

    const user = await User.create({ name, email, password, role: 'owner' });
    const token = generateToken(user);
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Email already in use' });
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.isActive) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    const token = generateToken(user);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Current user
router.get('/me', auth(), async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

// Owner: list all users (e.g. to manage the shop attendant account)
router.get('/users', auth(['owner']), async (req, res) => {
  const users = await User.find().select('-password').sort('-createdAt');
  res.json(users);
});

// Owner: create a new user (e.g. the shop attendant)
router.post('/users', auth(['owner']), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!['owner', 'attendant'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
    const user = await User.create({ name, email, password, role });
    res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Email already in use' });
    res.status(500).json({ message: err.message });
  }
});

// Owner: activate/deactivate a user or change their role
router.patch('/users/:id', auth(['owner']), async (req, res) => {
  try {
    const { isActive, role, password } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (role && ['owner', 'attendant'].includes(role)) user.role = role;
    if (password) user.password = password;
    await user.save();
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role, isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
