const express = require('express');
const { dbAll, dbGet, dbRun } = require('../models/database');
const requireAdminAuth = require('../middleware/adminAuth');

const router = express.Router();
const MAX_COMPANY_LENGTH = 160;
const MAX_POSITION_LENGTH = 160;
const MAX_DESCRIPTION_LENGTH = 1200;
const MAX_DATE_LENGTH = 30;

function normalizeString(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function getExperienceId(req, res) {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1 || String(id) !== req.params.id) {
    res.status(400).json({ error: 'Valid experience id is required' });
    return null;
  }
  return id;
}

function normalizeExperiencePayload(body) {
  const experience = {
    company: normalizeString(body.company, MAX_COMPANY_LENGTH),
    position: normalizeString(body.position, MAX_POSITION_LENGTH),
    description: normalizeString(body.description, MAX_DESCRIPTION_LENGTH),
    startDate: normalizeString(body.startDate, MAX_DATE_LENGTH),
    endDate: normalizeString(body.endDate, MAX_DATE_LENGTH),
    currentlyWorking: body.currentlyWorking ? 1 : 0
  };

  if (!experience.company || !experience.position) {
    return { error: 'Company and position are required' };
  }

  if (!experience.startDate) {
    return { error: 'Start date is required' };
  }

  return { experience };
}

// Get all experience
router.get('/', async (req, res) => {
  try {
    const exp = await dbAll('SELECT * FROM experience ORDER BY order_num DESC');
    res.json(exp);
  } catch (err) {
    res.status(500).json({ error: 'Unable to load experience' });
  }
});

// Get experience by ID
router.get('/:id', async (req, res) => {
  try {
    const id = getExperienceId(req, res);
    if (!id) return;

    const exp = await dbGet('SELECT * FROM experience WHERE id = ?', [id]);
    if (!exp) return res.status(404).json({ error: 'Experience not found' });
    res.json(exp);
  } catch (err) {
    res.status(500).json({ error: 'Unable to load experience' });
  }
});

// Add experience
router.post('/', requireAdminAuth, async (req, res) => {
  try {
    const { experience, error } = normalizeExperiencePayload(req.body);
    if (error) return res.status(400).json({ error });

    const result = await dbRun(`
      INSERT INTO experience (company, position, description, startDate, endDate, currentlyWorking)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      experience.company,
      experience.position,
      experience.description,
      experience.startDate,
      experience.endDate,
      experience.currentlyWorking
    ]);

    res.status(201).json({ id: result.id, message: 'Experience added' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to add experience' });
  }
});

// Update experience
router.put('/:id', requireAdminAuth, async (req, res) => {
  try {
    const id = getExperienceId(req, res);
    if (!id) return;

    const { experience, error } = normalizeExperiencePayload(req.body);
    if (error) return res.status(400).json({ error });

    const result = await dbRun(`
      UPDATE experience 
      SET company = ?, position = ?, description = ?, startDate = ?, endDate = ?, currentlyWorking = ?
      WHERE id = ?
    `, [
      experience.company,
      experience.position,
      experience.description,
      experience.startDate,
      experience.endDate,
      experience.currentlyWorking,
      id
    ]);

    if (!result.changes) {
      return res.status(404).json({ error: 'Experience not found' });
    }

    res.json({ message: 'Experience updated' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to update experience' });
  }
});

// Delete experience
router.delete('/:id', requireAdminAuth, async (req, res) => {
  try {
    const id = getExperienceId(req, res);
    if (!id) return;

    const result = await dbRun('DELETE FROM experience WHERE id = ?', [id]);
    if (!result.changes) {
      return res.status(404).json({ error: 'Experience not found' });
    }

    res.json({ message: 'Experience deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to delete experience' });
  }
});

module.exports = router;
