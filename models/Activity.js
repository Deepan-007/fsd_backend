const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: '' },
  category: { type: String, enum: ['recycling', 'planting', 'cleanup', 'conservation', 'other'], default: 'other' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  pointsAwarded: { type: Number, default: 0 },
  aiVerification: {
    result: { type: String, enum: ['real', 'fake', 'unverified'], default: 'unverified' },
    confidence: { type: Number, default: 0 },
    adminOverride: { type: Boolean, default: false },
  },
  submittedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Activity', activitySchema);
