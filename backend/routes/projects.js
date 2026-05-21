const express = require('express');
const { dbAll, dbGet, dbRun } = require('../models/database');
const requireAdminAuth = require('../middleware/adminAuth');

const router = express.Router();
const MAX_TITLE_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 1000;
const MAX_TECHNOLOGIES_LENGTH = 500;
const MAX_URL_LENGTH = 2048;

function normalizeProjectPayload(body) {
  const project = {
    title: normalizeString(body.title, MAX_TITLE_LENGTH),
    description: normalizeString(body.description, MAX_DESCRIPTION_LENGTH),
    technologies: normalizeString(body.technologies, MAX_TECHNOLOGIES_LENGTH),
    projectUrl: normalizeOptionalUrl(body.projectUrl),
    githubUrl: normalizeOptionalUrl(body.githubUrl),
    featured: body.featured ? 1 : 0
  };

  if (!project.title) {
    return { error: 'Project title is required' };
  }

  if (project.projectUrl === null || project.githubUrl === null) {
    return { error: 'Project URLs must be valid http or https URLs' };
  }

  return { project };
}

function normalizeString(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function normalizeOptionalUrl(value) {
  const urlValue = normalizeString(value, MAX_URL_LENGTH);
  if (!urlValue) return '';

  try {
    const url = new URL(urlValue);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch (err) {
    return null;
  }
}

function getProjectId(req, res) {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: 'Valid project id is required' });
    return null;
  }
  return id;
}

// Get all projects
router.get('/', async (req, res) => {
  try {
    const projects = await dbAll('SELECT * FROM projects ORDER BY order_num ASC');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: 'Unable to load projects' });
  }
});

// Get featured projects
router.get('/featured', async (req, res) => {
  try {
    const projects = await dbAll('SELECT * FROM projects WHERE featured = 1 ORDER BY order_num ASC');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: 'Unable to load featured projects' });
  }
});

// Get project by ID
router.get('/:id', async (req, res) => {
  try {
    const id = getProjectId(req, res);
    if (!id) return;

    const project = await dbGet('SELECT * FROM projects WHERE id = ?', [id]);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: 'Unable to load project' });
  }
});

// Add new project
router.post('/', requireAdminAuth, async (req, res) => {
  try {
    const { project, error } = normalizeProjectPayload(req.body);
    if (error) return res.status(400).json({ error });

    const result = await dbRun(`
      INSERT INTO projects (title, description, technologies, projectUrl, githubUrl, featured)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [project.title, project.description, project.technologies, project.projectUrl, project.githubUrl, project.featured]);

    res.status(201).json({ id: result.id, message: 'Project added' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to add project' });
  }
});

// Update project
router.put('/:id', requireAdminAuth, async (req, res) => {
  try {
    const id = getProjectId(req, res);
    if (!id) return;

    const { project, error } = normalizeProjectPayload(req.body);
    if (error) return res.status(400).json({ error });

    const result = await dbRun(`
      UPDATE projects 
      SET title = ?, description = ?, technologies = ?, projectUrl = ?, githubUrl = ?, featured = ?
      WHERE id = ?
    `, [project.title, project.description, project.technologies, project.projectUrl, project.githubUrl, project.featured, id]);

    if (!result.changes) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ message: 'Project updated' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to update project' });
  }
});

// Delete project
router.delete('/:id', requireAdminAuth, async (req, res) => {
  try {
    const id = getProjectId(req, res);
    if (!id) return;

    const result = await dbRun('DELETE FROM projects WHERE id = ?', [id]);
    if (!result.changes) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to delete project' });
  }
});

module.exports = router;
