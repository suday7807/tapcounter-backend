const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  guestId: {
    type: String,
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  emoji: {
    type: String,
    default: '📊'
  },
  color: {
    type: String,
    default: '#6366F1'
  },
  currentCount: {
    type: Number,
    default: 0
  },
  lastResetDate: {
    type: String,
    default: ''
  },
  cycleSize: {
    type: Number,
    default: 108
  }
}, { timestamps: true });

module.exports = mongoose.model('Counter', counterSchema);