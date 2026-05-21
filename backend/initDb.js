require('dotenv').config();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'portfolio.db');

const portfolio = {
  name: 'Dhan Singh Honhaga',
  title: 'Full Stack Software Developer',
  bio: 'Motivated Full-Stack Developer pursuing B.Tech in Computer Science, with hands-on experience in building scalable web applications and interactive browser-based games. Proficient in React, Node.js, JavaScript, and MongoDB, with strong knowledge of Data Structures and Algorithms. Developed projects like an Online Voting System and Flappy Bird Clone, focusing on clean code, responsive design, and real-world problem solving.',
  email: process.env.PORTFOLIO_EMAIL || '',
  phone: process.env.PORTFOLIO_PHONE || '',
  location: 'Ranchi, Jharkhand, India',
  profileImage: process.env.PORTFOLIO_PROFILE_IMAGE || ''
};

const projects = [
  {
    title: 'Online Voting System',
    description: 'A secure online voting application with user authentication, vote casting, and result management.',
    technologies: 'Node.js, Express.js, MongoDB',
    projectUrl: '',
    githubUrl: 'https://github.com/DhanSingh239/online-voting-system',
    featured: true
  },
  {
    title: 'E-Commerce Website',
    description: 'A responsive e-commerce website with product listings, cart flow, and backend APIs.',
    technologies: 'React.js, Node.js, Express.js, MongoDB',
    projectUrl: '',
    githubUrl: 'https://github.com/DhanSingh239/e-commerce-website',
    featured: true
  },
  {
    title: 'Flappy Bird Clone',
    description: 'An interactive browser game clone built with vanilla JavaScript, HTML, and CSS.',
    technologies: 'JavaScript, HTML, CSS',
    projectUrl: '',
    githubUrl: 'https://github.com/DhanSingh239/flappy-bird-clone',
    featured: true
  }
];

const skills = [
  { category: 'Languages', skillName: 'C/C++', proficiency: 82 },
  { category: 'Languages', skillName: 'Java', proficiency: 76 },
  { category: 'Languages', skillName: 'Python', proficiency: 78 },
  { category: 'Languages', skillName: 'JavaScript', proficiency: 86 },
  { category: 'Frameworks', skillName: 'React.js', proficiency: 86 },
  { category: 'Frameworks', skillName: 'Node.js', proficiency: 84 },
  { category: 'Frameworks', skillName: 'Next.js', proficiency: 72 },
  { category: 'Frameworks', skillName: 'Spring Boot', proficiency: 68 },
  { category: 'Frameworks', skillName: 'Express.js', proficiency: 84 },
  { category: 'Database', skillName: 'MongoDB', proficiency: 82 },
  { category: 'Database', skillName: 'SQL-based systems', proficiency: 76 },
  { category: 'Practice', skillName: 'Git and GitHub', proficiency: 88 },
  { category: 'Practice', skillName: 'Data Structures and Algorithms', proficiency: 80 },
  { category: 'Practice', skillName: 'Responsive Design', proficiency: 86 }
];

const experience = [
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

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    process.stderr.write(`Database error: ${err.message}\n`);
    process.exitCode = 1;
  } else {
    console.log('Connected to SQLite database');
  }
});

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function dbRun(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

async function seedTable(table, rows, insertSql, toParams) {
  const row = await get(`SELECT COUNT(*) as count FROM ${table}`);
  if (row.count > 0) return;

  for (const [index, item] of rows.entries()) {
    await run(insertSql, toParams(item, index));
  }
}

async function init() {
  await run('PRAGMA foreign_keys = ON');

  await run(`
    CREATE TABLE IF NOT EXISTS portfolio (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      title TEXT NOT NULL,
      bio TEXT,
      email TEXT,
      phone TEXT,
      location TEXT,
      profileImage TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      technologies TEXT,
      imageUrl TEXT,
      projectUrl TEXT,
      githubUrl TEXT,
      featured BOOLEAN DEFAULT 0,
      order_num INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      skillName TEXT NOT NULL,
      proficiency INTEGER,
      order_num INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS experience (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company TEXT NOT NULL,
      position TEXT NOT NULL,
      description TEXT,
      startDate TEXT,
      endDate TEXT,
      currentlyWorking BOOLEAN DEFAULT 0,
      order_num INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      read BOOLEAN DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const portfolioCount = await get('SELECT COUNT(*) as count FROM portfolio');
  if (portfolioCount.count === 0) {
    await run(`
      INSERT INTO portfolio (name, title, bio, email, phone, location, profileImage)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      portfolio.name,
      portfolio.title,
      portfolio.bio,
      portfolio.email,
      portfolio.phone,
      portfolio.location,
      portfolio.profileImage
    ]);
  }

  await seedTable(
    'projects',
    projects,
    `INSERT INTO projects (title, description, technologies, projectUrl, githubUrl, featured, order_num)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    (project, index) => [
      project.title,
      project.description,
      project.technologies,
      project.projectUrl,
      project.githubUrl,
      project.featured ? 1 : 0,
      index
    ]
  );

  await seedTable(
    'skills',
    skills,
    `INSERT INTO skills (category, skillName, proficiency, order_num)
     VALUES (?, ?, ?, ?)`,
    (skill, index) => [skill.category, skill.skillName, skill.proficiency, index]
  );

  await seedTable(
    'experience',
    experience,
    `INSERT INTO experience (company, position, description, startDate, endDate, currentlyWorking, order_num)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    (item, index) => [
      item.company,
      item.position,
      item.description,
      item.startDate,
      item.endDate,
      item.currentlyWorking ? 1 : 0,
      experience.length - index
    ]
  );

  console.log('Database initialized successfully');
}

init()
  .catch((err) => {
    process.stderr.write(`Error initializing database: ${err.message}\n`);
    process.exitCode = 1;
  })
  .finally(() => {
    db.close((err) => {
      if (err) {
        process.stderr.write(`Error closing database: ${err.message}\n`);
        process.exitCode = 1;
      }
    });
  });
