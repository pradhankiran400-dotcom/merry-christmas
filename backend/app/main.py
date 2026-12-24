from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import Base, engine
from app.routers import auth, gifts

# Ensure tables exist on startup (Alembic migrations are also provided for production)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="Privacy-first virtual 3D gifting platform API.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

app.include_router(gifts.router)
app.include_router(auth.router)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "madeforyou-api"}
