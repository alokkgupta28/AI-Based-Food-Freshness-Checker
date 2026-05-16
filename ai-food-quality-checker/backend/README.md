# AI Food Quality Checker - Backend

FastAPI backend with MongoDB, JWT auth, and CNN-based food quality prediction.

## AI Model

- **CNN** (TensorFlow/Keras): 224×224 input, 3 classes (fresh, semi_fresh, spoiled)
- **Data augmentation**: rotation, flip, zoom, shear, shift
- **Training**: `python train_model.py` (loads from your local `dataset/` folder or `DATASET_DIR`)
- **Placeholder model** (no dataset): `python train_model.py --placeholder`
- **Inference**: `model_loader.py` loads `food_model.h5` for predictions

## Setup

1. Copy `.env.example` to `.env` and set:
   - `MONGO_URI` - MongoDB connection string (default: `mongodb://localhost:27017`)
   - `JWT_SECRET` - Secret key for JWT tokens

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Run the server:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8000
   ```
   Or on Windows: `run.bat`

## Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /auth/register | No | Register new user |
| POST | /auth/login | No | Login |
| POST | /predict | Bearer | Upload image, get prediction |
| GET | /user/history | Bearer | User's scan history |
| GET | /user/stats | Bearer | User's scan statistics |
| GET | /admin/users | Admin | List all users |
| GET | /admin/analytics | Admin | Platform analytics |
| DELETE | /admin/user/{id} | Admin | Delete user |
