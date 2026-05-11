const express = require('express');
const router = express.Router();
const Counter = require('../models/Counter');
const CounterHistory = require('../models/CounterHistory');

router.get('/:guestId', async (req, res) => {
  try {
    const { guestId } = req.params;
    const counters = await Counter.find({ guestId }).sort({ createdAt: -1 });

    const today = new Date().toISOString().split('T')[0];
    const updatedCounters = [];

    for (const counter of counters) {
      if (counter.lastResetDate !== today && counter.currentCount > 0) {
        await CounterHistory.create({
          counterId: counter._id,
          guestId: counter.guestId,
          date: counter.lastResetDate || counter.createdAt.toISOString().split('T')[0],
          count: counter.currentCount
        });

        counter.currentCount = 0;
        counter.lastResetDate = today;
        await counter.save();
      }
      updatedCounters.push(counter);
    }

    res.json(updatedCounters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { guestId, title, emoji, color, cycleSize } = req.body;
    const today = new Date().toISOString().split('T')[0];

    const counter = new Counter({
      guestId,
      title,
      emoji,
      color,
      cycleSize: cycleSize || 108,
      currentCount: 0,
      lastResetDate: today
    });

    await counter.save();
    res.status(201).json(counter);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { currentCount, title, emoji, color, cycleSize } = req.body;
    const counter = await Counter.findById(req.params.id);

    if (!counter) {
      return res.status(404).json({ error: 'Counter not found' });
    }

    if (currentCount !== undefined) counter.currentCount = currentCount;
    if (title !== undefined) counter.title = title;
    if (emoji !== undefined) counter.emoji = emoji;
    if (color !== undefined) counter.color = color;
    if (cycleSize !== undefined) counter.cycleSize = cycleSize;

    await counter.save();
    res.json(counter);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Counter.findByIdAndDelete(req.params.id);
    await CounterHistory.deleteMany({ counterId: req.params.id });
    res.json({ message: 'Counter deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;