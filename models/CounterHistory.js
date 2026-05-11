const mongoose = require('mongoose');

const counterHistorySchema = new mongoose.Schema({
  counterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Counter',
    required: true,
    index: true
  },
  guestId: {
    type: String,
    required: true,
    index: true
  },
  date: {
    type: String,
    required: true
  },
  count: {
    type: Number,
    required: true
  }
}, { timestamps: true });

counterHistorySchema.index({ counterId: 1, date: 1 });

module.exports = mongoose.model('CounterHistory', counterHistorySchema);