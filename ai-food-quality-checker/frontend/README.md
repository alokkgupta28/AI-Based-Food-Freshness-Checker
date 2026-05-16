# AI Food Quality Checker - Frontend

React + Vite + Tailwind frontend with JWT auth, image upload, charts, and dark mode.

## Setup

1. Copy `.env.example` to `.env` and set:
   ```
   VITE_API_URL=http://localhost:8000
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run dev server:
   ```bash
   npm run dev
   ```

## Pages

- **Home** - Landing page
- **Login** / **Register** - Auth
- **Upload** - Image upload for prediction
- **Result** - Prediction display with confidence
- **Dashboard** - User stats, charts, scan history
- **Admin** - Admin analytics, users list (admin only)

## Features

- JWT authentication
- Protected routes
- Image upload with drag & drop
- Prediction display with progress bar
- Chart.js (Doughnut, Bar, Line)
- Scan history
- Admin analytics
- Dark mode toggle
