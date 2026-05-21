# Portfolio Website

A full-stack personal portfolio website for Dhan Singh Honhaga, built with Express, SQLite, and a vanilla HTML/CSS/JavaScript frontend.

## Features

✅ **Responsive Design**
- Mobile, tablet, and desktop optimized
- Responsive navigation, cards, forms, and page sections
- Dark visual style with CSS variables

✅ **Dynamic Content Loading**
- Featured projects loaded from SQLite
- Skills grouped by category with proficiency bars
- Education and certifications timeline
- Contact form with message storage

✅ **Backend API**
- Express.js server
- SQLite database
- RESTful API endpoints
- Message management system
- SEO page rendering, sitemap, and robots support

✅ **Portfolio Sections**
- Hero/Welcome section
- About me with contact info
- Featured projects
- Skills by category
- Education and certifications timeline
- Contact form

## Project Structure

```
portfolio-website/
├── backend/
│   ├── models/
│   │   └── database.js       # SQLite connection and helper functions
│   ├── routes/
│   │   ├── portfolio.js      # Portfolio info endpoints
│   │   ├── projects.js       # Projects endpoints
│   │   ├── skills.js         # Skills endpoints
│   │   ├── experience.js     # Experience endpoints
│   │   └── messages.js       # Contact messages endpoints
│   ├── initDb.js             # Database schema and seed data
│   ├── server.js             # Express server
├── frontend/
│   ├── css/
│   │   └── styles.css        # All styling
│   ├── js/
│   │   └── app.js            # Frontend data loading and routing
│   ├── index.html            # Main HTML document
│   └── robots.txt            # Static robots fallback
├── portfolio.db              # SQLite database
├── package-lock.json         # Locked dependency versions
├── package.json              # Scripts and dependencies
├── README.md                 # Project documentation
└── .env                      # Local environment variables
```

## Installation

### 1. Install Dependencies
```bash
cd /Users/dhansinghhonhaga/portfolio-website
npm install
```

### 2. Initialize Database
```bash
npm run init-db
```

This will create the SQLite database with:
- Portfolio information
- Featured projects
- Skills (organized by category)
- Education and certifications
- Contact messages table

### 3. Start Server
```bash
npm start
```

Server will run on `http://localhost:3001`

Or for development with auto-reload:
```bash
npm run dev
```

## Deploy Frontend On Netlify

This project is now arranged so Netlify can publish the static frontend from the `frontend` folder.

### Netlify Settings
- **Base directory:** leave empty
- **Build command:** leave empty
- **Publish directory:** `frontend`

The root `netlify.toml` already contains these settings, so Netlify should detect them automatically after you import the repository.

### Important Backend Note

Netlify will host the portfolio pages, CSS, JavaScript, images, `robots.txt`, and `sitemap.xml`. It will not run the Express/SQLite backend as a normal server.

The contact form is configured with Netlify Forms, so submitted messages will appear in your Netlify site dashboard under **Forms** after deployment.

For backend-powered editing, SQLite data, and API endpoints, use one of these options:
- Deploy `backend/` separately on Render, Railway, Fly.io, or another Node.js host.
- Convert the Express routes into Netlify Functions.
- Keep the frontend-only Netlify version; the page content will still display using the fallback data in `frontend/js/app.js`.

After your Netlify site name is final, update `frontend/sitemap.xml` and replace `https://your-site-name.netlify.app` with your real site URL.

## API Endpoints

### App/SEO
- `GET /` - Home page
- `GET /about` - About page
- `GET /projects` - Projects page
- `GET /skills` - Skills page
- `GET /experience` - Education page
- `GET /contact` - Contact page
- `GET /robots.txt` - Robots file with sitemap URL
- `GET /sitemap.xml` - XML sitemap
- `GET /api/health` - Server health check

### Portfolio
- `GET /api/portfolio/info` - Get portfolio info
- `PUT /api/portfolio/info` - Update portfolio info

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/featured` - Get featured projects
- `GET /api/projects/:id` - Get project by ID
- `POST /api/projects` - Add new project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Skills
- `GET /api/skills` - Get all skills by category
- `GET /api/skills/:category` - Get skills by category
- `POST /api/skills` - Add new skill

### Experience
- `GET /api/experience` - Get all experience
- `GET /api/experience/:id` - Get experience by ID
- `POST /api/experience` - Add experience
- `PUT /api/experience/:id` - Update experience

### Messages
- `GET /api/messages` - Get all messages
- `POST /api/messages` - Submit contact message
- `PUT /api/messages/:id/read` - Mark message as read
- `DELETE /api/messages/:id` - Delete message

## Database Schema

### Portfolio Table
- id, name, title, bio, email, phone, location, profileImage, createdAt

### Projects Table
- id, title, description, technologies, imageUrl, projectUrl, githubUrl, featured, order_num, createdAt

### Skills Table
- id, category, skillName, proficiency, order_num, createdAt

### Experience Table
- id, company, position, description, startDate, endDate, currentlyWorking, order_num, createdAt

### Messages Table
- id, name, email, message, read, createdAt

## Customization

### Update Portfolio Info
Edit the portfolio data in the database or use `PUT /api/portfolio/info`.

### Add Projects
Use `POST /api/projects` or add records directly to the `projects` table.

### Modify Styling
Edit `frontend/css/styles.css`

### Change Colors
Update CSS variables in `styles.css`:
```css
:root {
  --bg: #080a14;
  --text: #f7f5f2;
  --cyan: #5edcff;
  ...
}
```

## Sections Overview

### Hero Section
Eye-catching welcome area with name, title, and call-to-action buttons

### About Section
Introduction with contact information and professional summary

### Projects Section
Display of featured projects with technologies and links

### Skills Section
Skills organized by category with proficiency bars

### Experience Section
Timeline of education and certifications with dates and descriptions

### Contact Section
Contact form for visitors to send messages

## Technologies Used

**Frontend**
- HTML5
- CSS3 (with CSS Grid & Flexbox)
- Vanilla JavaScript (ES6+)

**Backend**
- Express.js
- Node.js
- SQLite3
- CORS
- dotenv

## Performance

✓ Fast loading with optimized assets
✓ Smooth animations and transitions
✓ Responsive design for all devices
✓ Efficient database queries
✓ Clean, modular code structure

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Deployment

### Option 1: Heroku
```bash
git init
git add .
git commit -m "Initial commit"
heroku create your-portfolio
git push heroku main
```

### Option 2: Netlify (Frontend) + Railway (Backend)
1. Deploy frontend to Netlify
2. Deploy backend to Railway
3. Update API_URL in frontend

### Option 3: Vercel
Deploy as fullstack application

## Environment Variables

Create `.env` file:
```
PORT=3001
NODE_ENV=development
```

## License

MIT

## Support

For issues or feature requests, open an issue or contact the developer.

---

Built with ❤️ for showcasing your amazing work!
