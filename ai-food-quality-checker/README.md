# AI Based Food Freshness Checker

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A full-stack application that uses deep learning to classify food quality from images. Upload food photos and receive instant predictions: **fresh**, **semi-fresh**, or **spoiled**.

## GitHub Repository
[AI-Based-Food-Freshness-Checker](https://github.com/alokkgupta28/AI-Based-Food-Freshness-Checker)

![Project Overview](docs/screenshots/overview.png)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Environment Variables](#environment-variables)
- [Local Run](#local-run)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Model Training](#model-training)
- [Deployment](#deployment)
- [Screenshots](#screenshots)

---

## Project Overview

AI Food Quality Checker helps users quickly assess food quality by uploading images. A CNN model analyzes each image and returns a classification with confidence score. Users can track scan history, view statistics, and admins can access platform-wide analytics.

**Key capabilities:**
- Image upload with drag-and-drop
- Real-time quality prediction (fresh / semi-fresh / spoiled)
- User dashboards with charts and scan history
- Admin analytics and user management
- JWT authentication and protected routes
- Dark mode support

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Vercel)                         │
│  React + Vite + Tailwind | Chart.js | JWT Auth | Dark Mode       │
└─────────────────────────────┬──────────────────────────────────┘
                               │ HTTPS / REST API
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                        BACKEND (Render)                         │
│  FastAPI | MongoDB | JWT | Image Upload | Prediction API        │
└─────────────────────────────┬──────────────────────────────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                ▼                ▼
┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
│    MongoDB       │ │  food_model.h5    │ │  uploads/        │
│  users, scans    │ │  CNN (224×224)   │ │  image storage   │
└──────────────────┘ └──────────────────┘ └──────────────────┘
```

**Project structure:**

```
ai-food-quality-checker/
├── backend/                 # FastAPI API server
│   ├── main.py              # App entry, CORS, routes
│   ├── database.py          # MongoDB connection
│   ├── auth.py              # JWT, password hashing
│   ├── model.py             # Pydantic schemas
│   ├── model_loader.py      # Load & run CNN inference
│   ├── train_model.py       # Train CNN on dataset
│   ├── food_model.h5        # Trained model weights
│   ├── routes/              # API route handlers
│   ├── utils/               # Image utilities
│   └── requirements.txt
├── frontend/                # React SPA
│   ├── src/
│   │   ├── pages/           # Login, Register, Upload, Result, Dashboards
│   │   ├── components/     # Layout, Navbar, Card, ProgressBar
│   │   ├── context/        # Auth, Theme
│   │   └── services/       # API client
│   └── package.json
├── dataset/                 # Training images
│   ├── fresh/
│   ├── semi_fresh/
│   └── spoiled/
└── README.md
```

---

## Features

| Feature | Description |
|---------|-------------|
| **JWT Authentication** | Secure login/register with Bearer tokens |
| **Image Upload** | Drag-and-drop, preview, validation (JPG/PNG/WebP, max 10 MB) |
| **AI Prediction** | CNN classifies food as fresh, semi-fresh, or spoiled with confidence % |
| **User Dashboard** | Stats cards, doughnut/bar charts, scan history table |
| **Admin Dashboard** | User list, analytics, scans by label, 7-day trend, delete users |
| **Protected Routes** | Auth-required pages; admin-only routes |
| **Dark Mode** | Toggle with persisted preference |
| **Responsive UI** | Cards, progress bars, charts, mobile-friendly layout |

---

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 18, Vite 5, Tailwind CSS, React Router, Axios, Chart.js |
| **Backend** | FastAPI, Uvicorn, Pydantic |
| **Database** | MongoDB (users, scans) |
| **Auth** | JWT (python-jose), bcrypt (passlib) |
| **ML** | TensorFlow/Keras, CNN, 224×224 input, 3 classes |
| **Deploy** | Render (backend), Vercel (frontend) |

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017` |
| `JWT_SECRET` | Secret for signing JWT tokens | `your-secret-key` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:8000` |

---

## Local Run

### Prerequisites

- Python 3.10+
- Node.js 18+
- MongoDB (local or Atlas)
- (Optional) Food images in `dataset/` for training

### Quick start

1. **Clone and enter project**
   ```bash
   cd ai-food-quality-checker
   ```

2. **Backend**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env: MONGO_URI, JWT_SECRET
   pip install -r requirements.txt
   uvicorn main:app --host 0.0.0.0 --port 8000
   ```

3. **Frontend**
   ```bash
   cd frontend
   cp .env.example .env
   # Edit .env: VITE_API_URL=http://localhost:8000
   npm install
   npm run dev
   ```

4. Open **http://localhost:5173** in your browser.

---

## Backend Setup

1. **Copy environment file**
   ```bash
   cd backend
   cp .env.example .env
   ```

2. **Configure `.env`**
   ```
   MONGO_URI=mongodb://localhost:27017
   JWT_SECRET=your-secure-secret-key
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run server**
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8000
   ```
   Or on Windows: `run.bat`

5. **API docs**
   - Swagger: http://localhost:8000/docs
   - ReDoc: http://localhost:8000/redoc

---

## Frontend Setup

1. **Copy environment file**
   ```bash
   cd frontend
   cp .env.example .env
   ```

2. **Configure `.env`**
   ```
   VITE_API_URL=http://localhost:8000
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Run dev server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```

---

## Model Training

### Dataset layout

Place images in one of these local layouts:

```
dataset/
├── fresh/       # Fresh food images
└── spoiled/     # Spoiled food images

or

dataset/
└── freshness_organized/
   ├── train/
   │   ├── fresh/
   │   └── spoiled/
   └── validation/
      ├── fresh/
      └── spoiled/
```

Supported formats: JPG, JPEG, PNG, WebP.

### Train model

```bash
cd backend
python train_model.py
```

- Loads images from your local dataset folder, or from `DATASET_DIR` if set
- Uses data augmentation (rotation, flip, zoom, shear, shift)
- Trains CNN (224×224 input, 3 classes)
- Saves best model to `food_model.h5`
- Uses validation split 80/20

### Placeholder model (no dataset)

```bash
python train_model.py --placeholder
```

Creates a minimal initialized model so the app runs without training data.

### Model architecture

- Input: 224×224 RGB
- Conv blocks: 32 → 64 → 128 → 256 filters, BatchNorm, MaxPool, Dropout
- Dense: 256 units, Dropout
- Output: 3 classes (softmax)

---

## Deployment

### Backend on Render

1. Create a **Web Service** on [Render](https://render.com).
2. Connect your Git repo.
3. **Build command:** `pip install -r requirements.txt`
4. **Start command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. **Environment variables:**
   - `MONGO_URI` — MongoDB Atlas connection string
   - `JWT_SECRET` — Strong random secret
6. Add `food_model.h5` to the repo or use a build step to generate it.
7. Deploy.

### Frontend on Vercel

1. Create a project on [Vercel](https://vercel.com).
2. Connect your Git repo.
3. **Root directory:** `frontend`
4. **Build command:** `npm run build`
5. **Output directory:** `dist`
6. **Environment variable:**
   - `VITE_API_URL` — Your Render backend URL (e.g. `https://your-app.onrender.com`)
7. Deploy.

### Post-deployment

- Ensure MongoDB Atlas allows connections from Render IPs (or use 0.0.0.0/0 for testing).
- Set CORS on the backend if needed (already configured for `*`).
- Use HTTPS for `VITE_API_URL` in production.

---

## Screenshots

<!-- Add screenshots to docs/screenshots/ and update paths -->

### Home

![Home Page](docs/screenshots/home.png)

### Login

![Login Page](docs/screenshots/login.png)

### Upload

![Upload Page](docs/screenshots/upload.png)

### Result

![Prediction Result](docs/screenshots/result.png)

### User Dashboard

![User Dashboard](docs/screenshots/dashboard.png)

### Admin Dashboard

![Admin Dashboard](docs/screenshots/admin.png)

---

## License

MIT
