const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: String,
  amount: Number,
  date: Date
});

const customerSchema = new mongoose.Schema({
  userId: String,
  name: String,
  email: String,
  phone: String,
  orders: [orderSchema]
});

module.exports = mongoose.model('Customer', customerSchema);
