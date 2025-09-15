const express = require('express');
const Campaign = require('../models/Campaign');
const jwt = require('jsonwebtoken');
const config = require('../config');

const router = express.Router();

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).send('Unauthorized');
  const token = auth.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, config.JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) { res.status(401).send('Unauthorized'); }
}

router.post('/', authMiddleware, async (req, res) => {
  const { name, audienceRule, message } = req.body;
  const suggestedMessages = [
    `Hey {firstName}, we thought you'd love a special offer.`,
    `Hi {firstName} — exclusive deal for our valued customers!`
  ];
  const camp = await Campaign.create({ userId: req.user.id, name, audienceRule, message, suggestedMessages });
  res.json(camp);
});

router.get('/', authMiddleware, async (req, res) => {
  const campaigns = await Campaign.find({ userId: req.user.id });
  res.json(campaigns);
});

module.exports = router;
