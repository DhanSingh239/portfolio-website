const express = require('express');
const { dbAll, dbRun } = require('../models/database');
const requireAdminAuth = require('../middleware/adminAuth');

const router = express.Router();
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 2000;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Get all messages
router.get('/', requireAdminAuth, async (req, res) => {
  try {
    const messages = await dbAll('SELECT * FROM messages ORDER BY createdAt DESC');
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Unable to load messages' });
  }
});

// Submit contact message
router.post('/', async (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }

    if (name.length > MAX_NAME_LENGTH) {
      return res.status(400).json({ error: `Name must be ${MAX_NAME_LENGTH} characters or fewer` });
    }

    if (email.length > MAX_EMAIL_LENGTH || !emailPattern.test(email)) {
      return res.status(400).json({ error: 'A valid email address is required' });
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer` });
    }

    await dbRun(`
      INSERT INTO messages (name, email, message)
      VALUES (?, ?, ?)
    `, [name, email, message]);

    res.status(201).json({ message: 'Message received' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to submit message' });
  }
});

// Mark message as read
router.put('/:id/read', requireAdminAuth, async (req, res) => {
  try {
    await dbRun('UPDATE messages SET read = 1 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Message marked as read' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to update message' });
  }
});

// Delete message
router.delete('/:id', requireAdminAuth, async (req, res) => {
  try {
    await dbRun('DELETE FROM messages WHERE id = ?', [req.params.id]);
    res.json({ message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to delete message' });
  }
});

module.exports = router;
