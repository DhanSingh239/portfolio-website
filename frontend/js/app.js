const API_URL = '/api';
const PAGE_PATHS = {
  '/': 'home',
  '/about': 'about',
  '/projects': 'projects',
  '/skills': 'skills',
  '/experience': 'experience',
  '/contact': 'contact'
};
let portfolioProfile = {
  name: 'Dhan Singh Honhaga',
  title: 'Full Stack Software Developer',
  bio: 'Motivated Full-Stack Developer pursuing B.Tech in Computer Science, with hands-on experience in building scalable web applications and interactive browser-based games. Proficient in React, Node.js, JavaScript, and MongoDB, with strong knowledge of Data Structures and Algorithms. Developed projects like an Online Voting System and Flappy Bird Clone, focusing on clean code, responsive design, and real-world problem solving.',
  email: 'vdhan9798@gmail.com',
  phone: '+91 9798431118',
  location: 'Ranchi, Jharkhand, India'
};
const MAX_CONTACT_MESSAGE_LENGTH = 2000;
const FALLBACK_PROJECTS = [
  {
    title: 'Online Voting System',
    description: 'A secure online voting application with user authentication, vote casting, and result management.',
    technologies: 'Node.js, Express.js, MongoDB',
    projectUrl: '',
    githubUrl: 'https://github.com/DhanSingh239/online-voting-system'
  },
  {
    title: 'E-Commerce Website',
    description: 'A responsive e-commerce website with product listings, cart flow, and backend APIs.',
    technologies: 'React.js, Node.js, Express.js, MongoDB',
    projectUrl: '',
    githubUrl: 'https://github.com/DhanSingh239/e-commerce-website'
  },
  {
    title: 'Flappy Bird Clone',
    description: 'An interactive browser game clone built with vanilla JavaScript, HTML, and CSS.',
    technologies: 'JavaScript, HTML, CSS',
    projectUrl: '',
    githubUrl: 'https://github.com/DhanSingh239/flappy-bird-clone'
  }
];
const FALLBACK_SKILLS = {
  Languages: [
    { skillName: 'C/C++', proficiency: 82 },
    { skillName: 'Java', proficiency: 76 },
    { skillName: 'Python', proficiency: 78 },
    { skillName: 'JavaScript', proficiency: 86 }
  ],
  Frameworks: [
    { skillName: 'React.js', proficiency: 86 },
    { skillName: 'Node.js', proficiency: 84 },
    { skillName: 'Next.js', proficiency: 72 },
    { skillName: 'Spring Boot', proficiency: 68 },
    { skillName: 'Express.js', proficiency: 84 }
  ],
  Database: [
    { skillName: 'MongoDB', proficiency: 82 },
    { skillName: 'SQL-based systems', proficiency: 76 }
  ],
  Practice: [
    { skillName: 'Git and GitHub', proficiency: 88 },
    { skillName: 'Data Structures and Algorithms', proficiency: 80 },
    { skillName: 'Responsive Design', proficiency: 86 }
  ]
};
const FALLBACK_EXPERIENCE = [
  {
    company: 'Amity University Jharkhand',
    position: 'Bachelor of Technology, Computer Science and Engineering',
    description: 'Pursuing B.Tech in Computer Science and Engineering.',
    startDate: '2023-05-01',
    endDate: '2027-05-01',
    currentlyWorking: false
  },
  {
    company: "St Xavier's College Ranchi, JAC",
    position: 'Class XII Senior Secondary',
    description: 'Completed senior secondary education.',
    startDate: '2023-05-23',
    endDate: '2023-05-23',
    currentlyWorking: false
  },
  {
    company: "St John's High School Ranchi, JAC",
    position: 'Secondary',
    description: 'Completed secondary education.',
    startDate: '2021-07-29',
    endDate: '2021-07-29',
    currentlyWorking: false
  },
  {
    company: 'NPTEL, Indian Institute of Technology Roorkee',
    position: 'Fundamentals of Object-Oriented Programming',
    description: 'Completed certification in object-oriented programming fundamentals.',
    startDate: '2025-04-01',
    endDate: '2025-04-01',
    currentlyWorking: false
  }
];

// Load all data when page loads
document.addEventListener('DOMContentLoaded', () => {
  loadPortfolioData();
  loadProjects();
  loadSkills();
  loadExperience();
  setupNavigation();
  showPage(getInitialPage(), false);
  setupContactForm();
});

// Load portfolio info
async function loadPortfolioData() {
  try {
    const response = await fetch(`${API_URL}/portfolio/info`);
    const portfolio = await response.json();

    if (portfolio && typeof portfolio === 'object') {
      portfolioProfile = {
        ...portfolioProfile,
        ...Object.fromEntries(
          Object.entries(portfolio).filter(([, value]) => value !== null && String(value).trim() !== '')
        )
      };

      renderPortfolioProfile();
    }
  } catch (err) {
    return;
  }
}

function renderPortfolioProfile() {
  document.getElementById('heroName').textContent = `I am ${portfolioProfile.name}`;
  document.getElementById('heroTitle').textContent = portfolioProfile.title;
  document.getElementById('aboutBio').textContent = portfolioProfile.bio;
  setHiddenContactLink('aboutEmail', `mailto:${portfolioProfile.email}`, 'Email', `Email ${portfolioProfile.name}`);
  setContactLink('footerEmail', `mailto:${portfolioProfile.email}`, 'Email', `Email ${portfolioProfile.name}`);
  setHiddenContactLink('aboutPhone', `tel:${portfolioProfile.phone.replace(/\D/g, '')}`, 'Phone', `Phone ${portfolioProfile.name}`);
  document.getElementById('aboutLocation').textContent = portfolioProfile.location;
  updateStructuredData(window.location.href);
}

function setContactLink(id, href, text, label) {
  const link = document.getElementById(id);
  if (!link || !text) return;

  link.href = href;
  link.textContent = text;
  link.setAttribute('aria-label', label);
}

function setHiddenContactLink(id, href, text, label) {
  const link = document.getElementById(id);
  if (!link || !href) return;

  link.href = href;
  link.textContent = text;
  link.setAttribute('aria-label', label);
}

// Load projects
async function loadProjects() {
  const projectsGrid = document.getElementById('projectsGrid');

  try {
    const response = await fetch(`${API_URL}/projects/featured`);
    if (!response.ok) {
      throw new Error(`Projects request failed with status ${response.status}`);
    }

    const projects = await response.json();
    renderProjects(Array.isArray(projects) && projects.length ? projects : FALLBACK_PROJECTS);
  } catch (err) {
    renderProjects(FALLBACK_PROJECTS);
  }
}

function renderProjects(projects) {
  const projectsGrid = document.getElementById('projectsGrid');
  const safeProjects = projects
    .filter(project => project && typeof project === 'object')
    .map(project => ({
      title: String(project.title || '').trim(),
      description: String(project.description || '').trim(),
      technologies: String(project.technologies || ''),
      projectUrl: formatWebUrl(project.projectUrl),
      githubUrl: formatWebUrl(project.githubUrl)
    }))
    .filter(project => project.title);

  if (!safeProjects.length) {
    projectsGrid.innerHTML = '<p class="empty-state">Projects will appear here soon.</p>';
    return;
  }

  projectsGrid.innerHTML = safeProjects.map(project => `
      <div class="project-card">
        <div class="project-content">
          <h2 class="project-title">${escapeHtml(project.title)}</h2>
          <p class="project-description">${escapeHtml(project.description || '')}</p>
          <div class="project-tech">
            ${(project.technologies || '').split(',').filter(Boolean).map(tech => `
              <span class="tech-tag">${escapeHtml(tech.trim())}</span>
            `).join('')}
          </div>
          <div class="project-links">
            ${project.projectUrl ? `<a href="${escapeAttribute(project.projectUrl)}" target="_blank" rel="noopener noreferrer">View Project</a>` : ''}
            ${project.githubUrl ? `<a href="${escapeAttribute(project.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ''}
          </div>
        </div>
      </div>
    `).join('');
}

// Load skills
async function loadSkills() {
  const skillsContainer = document.getElementById('skillsContainer');

  try {
    const response = await fetch(`${API_URL}/skills`);
    if (!response.ok) {
      throw new Error(`Skills request failed with status ${response.status}`);
    }

    const skillsByCategory = await response.json();
    const categories = Object.keys(skillsByCategory || {})
      .filter(category => Array.isArray(skillsByCategory[category]));

    renderSkills(categories.length ? skillsByCategory : FALLBACK_SKILLS);
  } catch (err) {
    renderSkills(FALLBACK_SKILLS);
  }
}

function renderSkills(skillsByCategory) {
  const skillsContainer = document.getElementById('skillsContainer');
  const categories = Object.keys(skillsByCategory || {})
    .filter(category => Array.isArray(skillsByCategory[category]));

  if (!categories.length) {
    skillsContainer.innerHTML = '<p class="empty-state">Skills will appear here soon.</p>';
    return;
  }

  skillsContainer.innerHTML = categories.map(category => `
      <div class="skill-category">
        <div class="skill-category-title">${escapeHtml(category)}</div>
        ${skillsByCategory[category].map(skill => `
          <div class="skill-item">
            <div class="skill-name">
              <span>${escapeHtml(skill.skillName)}</span>
              <span class="skill-percentage">${formatProficiency(skill.proficiency)}%</span>
            </div>
            <div class="skill-bar">
              <div class="skill-progress" style="width: ${formatProficiency(skill.proficiency)}%"></div>
            </div>
          </div>
        `).join('')}
      </div>
    `).join('');
}

// Load experience
async function loadExperience() {
  try {
    const response = await fetch(`${API_URL}/experience`);
    if (!response.ok) {
      throw new Error(`Experience request failed with status ${response.status}`);
    }

    const experience = await response.json();
    renderExperience(Array.isArray(experience) && experience.length ? experience : FALLBACK_EXPERIENCE);
  } catch (err) {
    renderExperience(FALLBACK_EXPERIENCE);
  }
}

function renderExperience(experience) {
  const timeline = document.getElementById('experienceTimeline');
  if (!experience.length) {
    timeline.innerHTML = '<p class="empty-state">Education details will appear here soon.</p>';
    return;
  }

  timeline.innerHTML = experience.map(exp => {
    const startDate = formatDisplayDate(exp.startDate);
    const endDate = exp.currentlyWorking ? 'Present' : formatDisplayDate(exp.endDate);

    return `
      <div class="experience-item">
        <div class="experience-dot"></div>
        <div class="experience-content">
          <div class="experience-company">${escapeHtml(exp.company)}</div>
          <div class="experience-position">${escapeHtml(exp.position)}</div>
          <div class="experience-date">${escapeHtml(startDate)} - ${escapeHtml(endDate)}</div>
          <div class="experience-description">${escapeHtml(exp.description || '')}</div>
        </div>
      </div>
    `;
  }).join('');
}

function formatDisplayDate(dateValue) {
  if (!dateValue) return '';

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
}

function formatProficiency(value) {
  const proficiency = Number(value);
  if (Number.isNaN(proficiency)) return 0;
  return Math.min(100, Math.max(0, proficiency));
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

function formatWebUrl(value) {
  if (!value) return '';

  try {
    const url = new URL(value, window.location.origin);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch (err) {
    return '';
  }
}

// Setup navigation active state
function setupNavigation() {
  document.querySelectorAll('[data-page][href]').forEach(link => {
    link.addEventListener('click', (e) => {
      const page = link.dataset.page;
      if (!page) return;

      e.preventDefault();
      showPage(page);
    });
  });

  window.addEventListener('popstate', () => {
    showPage(getPageFromPath(window.location.pathname), false);
  });
}

function getPageFromPath(pathname) {
  return PAGE_PATHS[pathname] || 'notFound';
}

function getInitialPage() {
  return document.body.dataset.initialPage || getPageFromPath(window.location.pathname);
}

function getPathFromPage(page) {
  return Object.keys(PAGE_PATHS).find(path => PAGE_PATHS[path] === page) || '/';
}

function showPage(page, updateHistory = true) {
  const activePage = document.querySelector(`.page-section[data-page="${page}"]`) ? page : 'notFound';

  document.querySelectorAll('.page-section').forEach(section => {
    section.classList.toggle('active', section.dataset.page === activePage);
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    const isActive = link.dataset.page === activePage;
    link.classList.toggle('active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  const path = getPathFromPage(activePage);
  if (updateHistory && activePage !== 'notFound' && window.location.pathname !== path) {
    window.history.pushState({ page: activePage }, '', path);
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
}

function updateStructuredData(url) {
  let script = document.getElementById('structuredData');
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'structuredData';
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: portfolioProfile.name,
    jobTitle: portfolioProfile.title,
    description: portfolioProfile.bio,
    email: portfolioProfile.email,
    telephone: portfolioProfile.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: portfolioProfile.location
    },
    url
  });
}

// Setup contact form
function setupContactForm() {
  const contactForm = document.getElementById('contactForm');
  const statusDiv = document.getElementById('contactStatus');

  if (!contactForm || !statusDiv) return;

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const messageText = document.getElementById('contactMessageInput').value;

    if (messageText.trim().length > MAX_CONTACT_MESSAGE_LENGTH) {
      statusDiv.textContent = `Message must be ${MAX_CONTACT_MESSAGE_LENGTH} characters or fewer.`;
      statusDiv.classList.remove('success');
      statusDiv.classList.add('error');
      return;
    }

    try {
      const formData = new FormData(contactForm);
      const response = await fetch('/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams(formData).toString()
      });

      if (response.ok) {
        statusDiv.textContent = '✓ Message sent successfully!';
        statusDiv.classList.remove('error');
        statusDiv.classList.add('success');
        contactForm.reset();

        setTimeout(() => {
          statusDiv.classList.remove('success');
        }, 3000);
      } else {
        throw new Error('Failed to send message');
      }
    } catch (err) {
      statusDiv.textContent = '✗ Error sending message. Please try again.';
      statusDiv.classList.remove('success');
      statusDiv.classList.add('error');
    }
  });
}
