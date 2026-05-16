"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.auth_routes import router as auth_router
from routes.predict_routes import router as predict_router
from routes.admin_routes import router as admin_router

app = FastAPI(
    title="AI Food Quality Checker API",
    description="Backend API for food quality prediction",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(predict_router)
app.include_router(admin_router)


@app.get("/")
async def root():
    """Health check endpoint."""
    return {"status": "ok", "message": "AI Food Quality Checker API"}


@app.get("/health")
async def health():
    """Health check for deployment."""
    return {"status": "healthy"}
