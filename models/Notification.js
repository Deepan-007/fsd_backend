const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['announcement', 'alert', 'reward'], default: 'announcement' },
  sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
