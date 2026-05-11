const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const FEEDBACK_FILE = path.join(__dirname, '../data/feedback.csv');

function ensureDataDir() {
  const dataDir = path.join(__dirname, '../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function initFeedbackFile() {
  ensureDataDir();
  if (!fs.existsSync(FEEDBACK_FILE)) {
    fs.writeFileSync(FEEDBACK_FILE, 'timestamp,feedback,language\n');
  }
}

initFeedbackFile();

router.post('/', async (req, res) => {
  try {
    const { feedback, language } = req.body;
    
    if (!feedback || feedback.trim() === '') {
      return res.status(400).json({ error: 'Feedback is required' });
    }

    const timestamp = new Date().toISOString();
    const sanitizedFeedback = feedback.replace(/"/g, '""').replace(/\n/g, ' ');
    
    const csvLine = `"${timestamp}","${sanitizedFeedback}","${language || 'en'}"\n`;
    
    fs.appendFileSync(FEEDBACK_FILE, csvLine);
    
    console.log('Feedback saved:', { timestamp, language });
    
    res.json({ success: true, message: 'Feedback saved successfully' });
  } catch (error) {
    console.error('Error saving feedback:', error);
    res.status(500).json({ error: 'Failed to save feedback' });
  }
});

router.get('/', async (req, res) => {
  try {
    if (!fs.existsSync(FEEDBACK_FILE)) {
      return res.json([]);
    }
    
    const content = fs.readFileSync(FEEDBACK_FILE, 'utf-8');
    const lines = content.trim().split('\n');
    
    if (lines.length <= 1) {
      return res.json([]);
    }
    
    const feedback = lines.slice(1).map(line => {
      const match = line.match(/^"([^"]*)","([^"]*)","([^"]*)"$/);
      if (match) {
        return {
          timestamp: match[1],
          feedback: match[2],
          language: match[3]
        };
      }
      return null;
    }).filter(Boolean);
    
    res.json(feedback.reverse());
  } catch (error) {
    console.error('Error reading feedback:', error);
    res.status(500).json({ error: 'Failed to read feedback' });
  }
});

module.exports = router;