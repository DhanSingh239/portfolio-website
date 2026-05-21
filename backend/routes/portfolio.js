const express = require('express');
const { dbGet, dbAll, dbRun } = require('../models/database');
const requireAdminAuth = require('../middleware/adminAuth');

const router = express.Router();

// Get portfolio info
router.get('/info', async (req, res) => {
  try {
    const portfolio = await dbGet('SELECT * FROM portfolio LIMIT 1');
    res.json(portfolio || {});
  } catch (err) {
    res.status(500).json({ error: 'Unable to load portfolio info' });
  }
});

// Update portfolio info
router.put('/info', requireAdminAuth, async (req, res) => {
  try {
    const { name, title, bio, email, phone, location, profileImage } = req.body;
    const existingPortfolio = await dbGet('SELECT id FROM portfolio LIMIT 1');

    if (existingPortfolio) {
      await dbRun(`
        UPDATE portfolio 
        SET name = ?, title = ?, bio = ?, email = ?, phone = ?, location = ?, profileImage = ?
        WHERE id = ?
      `, [name, title, bio, email, phone, location, profileImage, existingPortfolio.id]);
    } else {
      await dbRun(`
        INSERT INTO portfolio (name, title, bio, email, phone, location, profileImage)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [name, title, bio, email, phone, location, profileImage]);
    }

    res.json({ message: 'Portfolio updated' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to update portfolio info' });
  }
});

module.exports = router;
