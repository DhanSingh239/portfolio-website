const express = require('express');
const { dbAll, dbRun } = require('../models/database');
const requireAdminAuth = require('../middleware/adminAuth');

const router = express.Router();
const MAX_CATEGORY_LENGTH = 80;
const MAX_SKILL_NAME_LENGTH = 120;

function normalizeString(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function normalizeCategoryParam(req, res) {
  const category = normalizeString(req.params.category, MAX_CATEGORY_LENGTH);
  if (!category) {
    res.status(400).json({ error: 'Valid skill category is required' });
    return null;
  }
  return category;
}

function normalizeSkillPayload(body) {
  const skill = {
    category: normalizeString(body.category, MAX_CATEGORY_LENGTH),
    skillName: normalizeString(body.skillName, MAX_SKILL_NAME_LENGTH),
    proficiency: Number(body.proficiency)
  };

  if (!skill.category || !skill.skillName) {
    return { error: 'Category and skill name are required' };
  }

  if (!Number.isInteger(skill.proficiency) || skill.proficiency < 0 || skill.proficiency > 100) {
    return { error: 'Proficiency must be an integer between 0 and 100' };
  }

  return { skill };
}

// Get all skills grouped by category
router.get('/', async (req, res) => {
  try {
    const skills = await dbAll('SELECT * FROM skills ORDER BY category, order_num ASC');
    
    // Group by category
    const grouped = {};
    skills.forEach(skill => {
      if (!grouped[skill.category]) {
        grouped[skill.category] = [];
      }
      grouped[skill.category].push(skill);
    });

    res.json(grouped);
  } catch (err) {
    res.status(500).json({ error: 'Unable to load skills' });
  }
});

// Get skills by category
router.get('/:category', async (req, res) => {
  try {
    const category = normalizeCategoryParam(req, res);
    if (!category) return;

    const skills = await dbAll('SELECT * FROM skills WHERE category = ? ORDER BY order_num ASC', [category]);
    res.json(skills);
  } catch (err) {
    res.status(500).json({ error: 'Unable to load skills' });
  }
});

// Add skill
router.post('/', requireAdminAuth, async (req, res) => {
  try {
    const { skill, error } = normalizeSkillPayload(req.body);
    if (error) return res.status(400).json({ error });

    const result = await dbRun(`
      INSERT INTO skills (category, skillName, proficiency)
      VALUES (?, ?, ?)
    `, [skill.category, skill.skillName, skill.proficiency]);

    res.status(201).json({ id: result.id, message: 'Skill added' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to add skill' });
  }
});

module.exports = router;
