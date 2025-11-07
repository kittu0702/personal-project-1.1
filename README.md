# Lumina Hotel Experience

Modern, neon-lit hotel experience that combines a glowing hero animation with API-backed content pages for rooms, amenities, dining, gallery, and bookings.

## Project Structure

```
personal-website/
├── frontend/                 # Frontend application
│   ├── public/               # Static files
│   │   ├── images/           # Image assets
│   │   ├── css/              # Compiled CSS
│   │   └── js/               # Compiled JavaScript
│   ├── src/                  # Source files
│   │   ├── components/       # React/Vue components
│   │   ├── pages/            # Page components
│   │   ├── styles/           # SCSS/CSS modules
│   │   ├── utils/            # Utility functions
│   │   └── App.js            # Main app component
│   └── package.json          # Frontend dependencies
│
├── backend/                  # Backend server
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Express middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   └── services/       # Business logic
│   ├── prisma/             # Prisma ORM
│   └── package.json        # Backend dependencies
│
└── database/               # Database related files
    ├── migrations/         # Database migrations
    ├── seeds/             # Seed data
    └── schema/            # Database schema
```

## Prerequisites
- Node.js 18+
- npm (comes with Node)
- Docker (for local Postgres) or an accessible PostgreSQL instance
- Git

## Setup Instructions

### 1. Backend Setup

1. **Start PostgreSQL Database**
   ```powershell
   docker run --name lumina-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=lumina -p 5432:5432 -d postgres:16
   ```

2. **Configure Environment**
   Copy `.env.example` to `.env` in the backend directory and update the values:
   ```
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/lumina?schema=public"
   JWT_SECRET="your-secret-key-here"
   PORT=4000
   ```

3. **Install Dependencies & Run Migrations**
   ```powershell
   cd backend
   npm install
   npx prisma migrate dev --name init
   npx prisma generate
   ```

4. **Start the Backend Server**
   ```powershell
   npm run dev
   ```
   The backend will be available at `http://localhost:4000`

### 2. Frontend Setup

1. **Install Dependencies**
   ```powershell
   cd frontend
   npm install
   ```

2. **Start the Development Server**
   ```powershell
   npm run dev
   ```
   The frontend will be available at `http://localhost:3000`

## Available Scripts

### Backend
- `npm run dev` - Start the development server
- `npm run build` - Build for production
- `npm run start` - Start the production server
- `npx prisma studio` - Open Prisma Studio for database management

### Frontend
- `npm run dev` - Start the development server
- `npm run build` - Build for production
- `npm run preview` - Preview the production build

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - Login user

### Rooms
- `GET /api/v1/rooms` - Get all rooms
- `GET /api/v1/rooms/:id` - Get room by ID
- `POST /api/v1/rooms` - Create a new room (admin only)
- `PUT /api/v1/rooms/:id` - Update a room (admin only)
- `DELETE /api/v1/rooms/:id` - Delete a room (admin only)

### Bookings
- `GET /api/v1/bookings` - Get all bookings (admin only)
- `POST /api/v1/bookings` - Create a new booking
- `GET /api/v1/bookings/:id` - Get booking by ID
- `PUT /api/v1/bookings/:id` - Update booking status (admin only)

These pages call the backend (`http://localhost:4000`) for live data, so keep the Fastify server running.

## Deployment (GitHub Pages)
- Commit all static assets (HTML/CSS/JS) at the repository root.
- Ensure `.nojekyll` exists at the root to disable Jekyll processing.
- Use the provided GitHub Actions workflow at `.github/workflows/deploy.yml` to publish to GitHub Pages. It uploads the repository root as the static site.
- In GitHub repository **Settings → Pages**, choose **Source: GitHub Actions**.
- Push to `main` (or run the workflow manually) and wait for the `deploy-pages` job to succeed. The published URL appears in the workflow summary.

## Script Overview
- `hotel-script.js`: glowing hero animation, room cards, booking form submission.
- `rooms-page.js`: builds suite detail sections and comparison table.
- `amenities-page.js`: renders signature amenities and additional services.
- `dining-page.js`: displays featured venues and dining grid.
- `gallery-page.js`: dynamic filters, gallery grid, and testimonial spotlight.
- `api-client.js`: provides `fetchJson`, `formatCurrency`, and `groupBy` helpers for all pages.

## Development Tips
- Keep backend logs open to watch API access.
- Update Prisma schema and rerun `npm run prisma:dev` when you add tables.
- Customize styling in `hotel-styles.css`, `pages-styles.css`, `photo-styles.css`.

Enjoy exploring Lumina Hotel’s neon-lit experience! ✨
