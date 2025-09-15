const express = require('express');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const generateJwt = require('../utils/generateJwt');
const config = require('../config');

const client = new OAuth2Client(config.GOOGLE_CLIENT_ID);
const router = express.Router();

router.post('/google', async (req, res) => {
  const { idToken } = req.body;
  try {
    const ticket = await client.verifyIdToken({ idToken, audience: config.GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    let user = await User.findOne({ googleId: payload.sub });
    if (!user) {
      user = await User.create({ googleId: payload.sub, email: payload.email, name: payload.name, picture: payload.picture });
    }
    const token = generateJwt(user);
    res.json({ token, user: { id: user._id, email: user.email, name: user.name, picture: user.picture } });
  } catch (err) {
    console.error(err);
    res.status(401).json({ error: 'Invalid Google token' });
  }
});

module.exports = router;
