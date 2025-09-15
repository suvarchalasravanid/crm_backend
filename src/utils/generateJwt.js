const jwt = require('jsonwebtoken');
const config = require('../config');
module.exports = function generateJwt(user) {
  const payload = { id: user._id, email: user.email };
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: '7d' });
};
