const express = require('express');
const multer = require('multer');
const { parse } = require('csv-parse');
const Customer = require('../models/Customer');
const jwt = require('jsonwebtoken');
const config = require('../config');

const upload = multer();
const router = express.Router();

// Middleware to authenticate user via JWT
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).send('Unauthorized');
  const token = auth.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, config.JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).send('Unauthorized');
  }
}

// Route to upload CSV file
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const text = req.file.buffer.toString();

  parse(text, { columns: true, trim: true }, async (err, records) => {
    if (err) {
      console.error("CSV parse error:", err);
      return res.status(400).json({ error: 'Invalid CSV format' });
    }

    const created = [];

    try {
      for (const r of records) {
        const existing = await Customer.findOne({ email: r.email, userId: req.user.id });
        const order = r.orderAmount ? {
          orderId: r.orderId || '',
          amount: parseFloat(r.orderAmount || 0),
          date: r.orderDate ? new Date(r.orderDate) : new Date()
        } : null;

        if (existing) {
          if (order) existing.orders.push(order);
          existing.name = existing.name || r.name;
          existing.phone = existing.phone || r.phone;
          await existing.save();
          created.push(existing);
        } else {
          const c = await Customer.create({
            userId: req.user.id,
            name: r.name,
            email: r.email,
            phone: r.phone,
            orders: order ? [order] : []
          });
          created.push(c);
        }
      }

      return res.json({ imported: created.length });

    } catch (error) {
      console.error("Database error:", error);
      return res.status(500).json({ error: 'Server error during CSV processing' });
    }
  });
});

// Route to get all customers for logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const customers = await Customer.find({ userId: req.user.id });
    return res.json(customers);
  } catch (error) {
    console.error("Fetch error:", error);
    return res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

module.exports = router;
