const express = require('express');
const router = express.Router();
const CounterHistory = require('../models/CounterHistory');
const Counter = require('../models/Counter');

router.get('/all/:guestId', async (req, res) => {
  try {
    const { guestId } = req.params;
    const history = await CounterHistory.find({ guestId })
      .sort({ date: -1 })
      .populate('counterId', 'title emoji color');

    const grouped = {};
    history.forEach(item => {
      const date = item.date;
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push({
        count: item.count,
        counter: item.counterId ? {
          _id: item.counterId._id,
          title: item.counterId.title,
          emoji: item.counterId.emoji,
          color: item.counterId.color
        } : null
      });
    });

    res.json(grouped);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:counterId', async (req, res) => {
  try {
    const history = await CounterHistory.find({ counterId: req.params.counterId })
      .sort({ date: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { counterId, guestId, date, count } = req.body;
    const history = new CounterHistory({ counterId, guestId, date, count });
    await history.save();
    res.status(201).json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/import', async (req, res) => {
  try {
    const { guestId, counters, history } = req.body;

    if (!guestId || !counters) {
      return res.status(400).json({ error: 'Invalid backup data' });
    }

    const counterMap = {};

    for (const counterData of counters) {
      let counter;
      if (counterData._id) {
        counter = await Counter.findOneAndUpdate(
          { _id: counterData._id, guestId },
          {
            guestId,
            title: counterData.title,
            emoji: counterData.emoji,
            color: counterData.color,
            currentCount: counterData.currentCount,
            lastResetDate: counterData.lastResetDate
          },
          { upsert: true, new: true }
        );
      } else {
        counter = await Counter.create({
          guestId,
          title: counterData.title,
          emoji: counterData.emoji,
          color: counterData.color,
          currentCount: counterData.currentCount,
          lastResetDate: counterData.lastResetDate
        });
      }
      counterMap[counterData.title] = counter._id;
    }

    if (history && history.length > 0) {
      for (const histData of history) {
        const counterId = counterMap[histData.counterTitle];
        if (counterId) {
          await CounterHistory.findOneAndUpdate(
            { counterId, date: histData.date },
            { guestId, count: histData.count },
            { upsert: true }
          );
        }
      }
    }

    res.json({ message: 'Backup imported successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;