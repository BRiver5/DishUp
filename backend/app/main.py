from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import get_settings
from .routers import cook_logs, kitchen, recipes

settings = get_settings()

app = FastAPI(title="DishUp API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure the media directory exists, then serve uploaded photos statically.
media_root = settings.media_root_path
(media_root / "recipes").mkdir(parents=True, exist_ok=True)
app.mount("/media", StaticFiles(directory=str(media_root)), name="media")

API_PREFIX = "/api/v1"
app.include_router(recipes.router, prefix=API_PREFIX)
app.include_router(cook_logs.router, prefix=API_PREFIX)
app.include_router(kitchen.router, prefix=API_PREFIX)


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok"}
