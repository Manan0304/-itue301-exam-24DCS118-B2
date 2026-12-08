const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'name, email and password are required' });
    const existing = await Customer.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ success: false, message: 'Email is already registered' });
    const customer = await Customer.create({ name, email, phone, password: await bcrypt.hash(password, 10), role: 'customer' });
    res.status(201).json({ success: true, customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role } });
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const customer = await Customer.findOne({ email: req.body.email?.toLowerCase() }).select('+password');
    if (!customer || !(await bcrypt.compare(req.body.password || '', customer.password))) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    const token = jwt.sign({ id: customer._id.toString(), role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ success: true, token, customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role } });
  } catch (error) { next(error); }
});
module.exports = router;
