require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const path = require('path');
const fs = require('fs').promises;
const { dbGet } = require('./models/database');

// Routes
const portfolioRoutes = require('./routes/portfolio');
const projectsRoutes = require('./routes/projects');
const skillsRoutes = require('./routes/skills');
const experienceRoutes = require('./routes/experience');
const messagesRoutes = require('./routes/messages');

const app = express();
const PORT = process.env.PORT || 3001;
const configuredOrigins = (process.env.CORS_ORIGIN || process.env.SITE_URL || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);
const developmentOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  `http://localhost:${PORT}`
];
const allowedOrigins = new Set([
  ...configuredOrigins,
  ...(process.env.NODE_ENV === 'production' ? [] : developmentOrigins)
]);
const contactMessageLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many contact form submissions. Please try again later.' }
});
const frontendDir = path.join(__dirname, '..', 'frontend');
const indexPath = path.join(frontendDir, 'index.html');
const PAGE_PATHS = {
  '/': 'home',
  '/about': 'about',
  '/projects': 'projects',
  '/skills': 'skills',
  '/experience': 'experience',
  '/contact': 'contact'
};
const PAGE_METADATA = {
  home: {
    title: 'Dhan Singh Honhaga - Full Stack Developer Portfolio',
    description: 'Dhan Singh Honhaga is a full stack software developer building scalable web applications and interactive browser-based games.'
  },
  about: {
    title: 'About Dhan Singh Honhaga - Full Stack Developer',
    description: 'Learn about Dhan Singh Honhaga, a full stack developer experienced in React, Node.js, JavaScript, and MongoDB.'
  },
  projects: {
    title: 'Projects - Dhan Singh Honhaga Portfolio',
    description: 'Explore full stack projects by Dhan Singh Honhaga, including an online voting system and e-commerce website.'
  },
  skills: {
    title: 'Skills - Dhan Singh Honhaga Portfolio',
    description: "Review Dhan Singh Honhaga's technical skills across frontend, backend, databases, and development practices."
  },
  experience: {
    title: 'Education - Dhan Singh Honhaga Portfolio',
    description: "See Dhan Singh Honhaga's education, certification, and software development background."
  },
  contact: {
    title: 'Contact Dhan Singh Honhaga - Full Stack Developer',
    description: 'Contact Dhan Singh Honhaga for full stack development work, web application projects, and software collaboration.'
  },
  notFound: {
    title: 'Page Not Found - Dhan Singh Honhaga Portfolio',
    description: 'The requested portfolio page could not be found.',
    robots: 'noindex, follow'
  }
};

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", 'https:', 'data:'],
      formAction: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      upgradeInsecureRequests: null
    }
  },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }

    return callback(null, false);
  }
}));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

app.get('/robots.txt', (req, res) => {
  const origin = `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(`User-agent: *
Allow: /
Sitemap: ${origin}/sitemap.xml
`);
});

app.get('/sitemap.xml', (req, res) => {
  const origin = `${req.protocol}://${req.get('host')}`;
  const urls = Object.keys(PAGE_PATHS).map(pagePath => `  <url>
    <loc>${origin}${pagePath}</loc>
  </url>`).join('\n');

  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
});

// Serve static files from frontend directory
app.use(express.static(frontendDir, { index: false }));

// API Routes
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/experience', experienceRoutes);
app.use('/api/messages', (req, res, next) => {
  if (req.method !== 'POST') return next();
  return contactMessageLimiter(req, res, next);
}, messagesRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server running' });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Serve app pages with route-specific SEO metadata.
app.get(['/', '/about', '/projects', '/skills', '/experience', '/contact'], renderPortfolioPage);

app.get('*', renderNotFoundPage);

function renderNotFoundPage(req, res, next) {
  return renderPortfolioPage(req, res, next, { page: 'notFound', statusCode: 404 });
}

async function renderPortfolioPage(req, res, next, options = {}) {
  try {
    const requestedPath = PAGE_PATHS[req.path] ? req.path : '/';
    const page = options.page || PAGE_PATHS[requestedPath] || 'home';
    const [html, portfolio] = await Promise.all([
      fs.readFile(indexPath, 'utf8'),
      dbGet('SELECT * FROM portfolio LIMIT 1').catch(() => null)
    ]);
    const profile = {
      name: portfolio?.name || 'Dhan Singh Honhaga',
      title: portfolio?.title || 'Full Stack Developer'
    };
    const metadata = PAGE_METADATA[page];
    const title = metadata.title.replace('Dhan Singh Honhaga', profile.name);
    const description = metadata.description.replaceAll('Dhan Singh Honhaga', profile.name);
    const canonicalUrl = `${getSiteOrigin(req)}${requestedPath}`;
    const siteName = `${profile.name} Portfolio`;

    res.status(options.statusCode || 200).send(injectSeoMetadata(html, {
      title,
      description,
      canonicalUrl,
      siteName,
      author: profile.name,
      robots: metadata.robots || 'index, follow',
      page
    }));
  } catch (err) {
    next(err);
  }
}

function getSiteOrigin(req) {
  const siteUrl = (process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  return siteUrl || `${req.protocol}://${req.get('host')}`;
}

function injectSeoMetadata(html, metadata) {
  return html
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(metadata.title)}</title>`)
    .replace(/<meta name="description" content=".*?">/, `<meta name="description" content="${escapeHtml(metadata.description)}">`)
    .replace(/<meta name="robots" content=".*?">/, `<meta name="robots" content="${escapeHtml(metadata.robots)}">`)
    .replace(/<meta name="author" content=".*?">/, `<meta name="author" content="${escapeHtml(metadata.author)}">`)
    .replace(/<link rel="canonical" href=".*?">/, `<link rel="canonical" href="${escapeHtml(metadata.canonicalUrl)}">`)
    .replace(/<meta property="og:title" content=".*?">/, `<meta property="og:title" content="${escapeHtml(metadata.title)}">`)
    .replace(/<meta property="og:description" content=".*?">/, `<meta property="og:description" content="${escapeHtml(metadata.description)}">`)
    .replace(/<meta property="og:url" content=".*?">/, `<meta property="og:url" content="${escapeHtml(metadata.canonicalUrl)}">`)
    .replace(/<meta property="og:site_name" content=".*?">/, `<meta property="og:site_name" content="${escapeHtml(metadata.siteName)}">`)
    .replace(/<meta name="twitter:title" content=".*?">/, `<meta name="twitter:title" content="${escapeHtml(metadata.title)}">`)
    .replace(/<meta name="twitter:description" content=".*?">/, `<meta name="twitter:description" content="${escapeHtml(metadata.description)}">`)
    .replace(/<body>/, `<body data-initial-page="${escapeHtml(metadata.page)}">`);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Error handling
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`✓ Portfolio website running on http://localhost:${PORT}`);
  console.log(`✓ API available at http://localhost:${PORT}/api`);
});
