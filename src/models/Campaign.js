const mongoose = require('mongoose');
const CampaignSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String,
  audienceRule: mongoose.Schema.Types.Mixed,
  message: String,
  suggestedMessages: [String],
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });
module.exports = mongoose.model('Campaign', CampaignSchema);
