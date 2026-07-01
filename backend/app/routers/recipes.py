import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..config import get_settings
from ..database import get_db
from ..deps import get_device_id
from ..enums import Category

router = APIRouter(prefix="/recipes", tags=["recipes"])

settings = get_settings()

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}
MAX_PHOTO_BYTES = 10 * 1024 * 1024  # 10 MB


def _to_detail(db: Session, recipe) -> schemas.RecipeDetail:
    detail = schemas.RecipeDetail.model_validate(recipe)
    detail.rating = crud.latest_rating_for_recipe(db, recipe.id)
    return detail


@router.get("", response_model=list[schemas.RecipeListItem])
def list_recipes(
    category: Category | None = Query(default=None),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    device_id: str = Depends(get_device_id),
):
    recipes = crud.list_recipes(db, device_id, category=category, search=search)
    ratings = crud.latest_ratings_map(db, device_id)
    items: list[schemas.RecipeListItem] = []
    for r in recipes:
        item = schemas.RecipeListItem.model_validate(r)
        item.rating = ratings.get(r.id)
        items.append(item)
    return items


@router.post("", response_model=schemas.RecipeDetail, status_code=201)
def create_recipe(
    data: schemas.RecipeCreate,
    db: Session = Depends(get_db),
    device_id: str = Depends(get_device_id),
):
    recipe = crud.create_recipe(db, device_id, data)
    return _to_detail(db, recipe)


@router.get("/{recipe_id}", response_model=schemas.RecipeDetail)
def get_recipe(
    recipe_id: int,
    db: Session = Depends(get_db),
    device_id: str = Depends(get_device_id),
):
    recipe = crud.get_recipe(db, device_id, recipe_id)
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found")
    return _to_detail(db, recipe)


@router.put("/{recipe_id}", response_model=schemas.RecipeDetail)
def update_recipe(
    recipe_id: int,
    data: schemas.RecipeUpdate,
    db: Session = Depends(get_db),
    device_id: str = Depends(get_device_id),
):
    recipe = crud.get_recipe(db, device_id, recipe_id)
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found")
    recipe = crud.update_recipe(db, recipe, data)
    return _to_detail(db, recipe)


@router.delete("/{recipe_id}", status_code=204)
def delete_recipe(
    recipe_id: int,
    db: Session = Depends(get_db),
    device_id: str = Depends(get_device_id),
):
    recipe = crud.get_recipe(db, device_id, recipe_id)
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found")
    crud.delete_recipe(db, recipe)
    return None


@router.post("/{recipe_id}/photo", response_model=schemas.PhotoOut)
async def upload_photo(
    recipe_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    device_id: str = Depends(get_device_id),
):
    recipe = crud.get_recipe(db, device_id, recipe_id)
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found")

    ext = ALLOWED_IMAGE_TYPES.get(file.content_type or "")
    if ext is None:
        raise HTTPException(
            status_code=422,
            detail="Unsupported image type. Use JPEG, PNG or WEBP.",
        )

    contents = await file.read()
    if len(contents) > MAX_PHOTO_BYTES:
        raise HTTPException(status_code=422, detail="Image too large (max 10 MB).")

    recipes_dir: Path = settings.media_root_path / "recipes"
    recipes_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{ext}"
    (recipes_dir / filename).write_bytes(contents)

    # Store a host-independent relative path. The app resolves it against the
    # same base URL it uses to reach the API, so photos load regardless of
    # whether the client connects via localhost, a LAN IP, or a prod domain.
    photo_url = f"/media/recipes/{filename}"
    crud.set_photo(db, recipe, photo_url)
    return schemas.PhotoOut(photo_url=photo_url)


@router.post("/{recipe_id}/cook", response_model=schemas.CookStartOut, status_code=201)
def cook_recipe(
    recipe_id: int,
    db: Session = Depends(get_db),
    device_id: str = Depends(get_device_id),
):
    recipe = crud.get_recipe(db, device_id, recipe_id)
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found")
    log = crud.create_cook_log(db, device_id, recipe_id)
    return schemas.CookStartOut(log_id=log.id)
