"""Data-access helpers. Every query is scoped by device_id so one device can
never read or mutate another device's data."""

from collections import Counter

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from . import models, schemas
from .enums import Category


# ---------- rating helpers ----------
def latest_rating_for_recipe(db: Session, recipe_id: int) -> float | None:
    """Most recent (by cooked_at) non-null rating for a recipe."""
    stmt = (
        select(models.CookLog.rating)
        .where(
            models.CookLog.recipe_id == recipe_id,
            models.CookLog.rating.is_not(None),
        )
        .order_by(models.CookLog.cooked_at.desc(), models.CookLog.id.desc())
        .limit(1)
    )
    return db.execute(stmt).scalar_one_or_none()


def latest_ratings_map(db: Session, device_id: str) -> dict[int, float]:
    """Map recipe_id -> latest rating, for all rated recipes of this device.

    Computed in one pass to avoid N+1 queries when listing recipes.
    """
    stmt = (
        select(
            models.CookLog.recipe_id,
            models.CookLog.rating,
            models.CookLog.cooked_at,
        )
        .where(
            models.CookLog.device_id == device_id,
            models.CookLog.rating.is_not(None),
        )
        .order_by(models.CookLog.cooked_at.asc(), models.CookLog.id.asc())
    )
    result: dict[int, float] = {}
    for recipe_id, rating, _cooked_at in db.execute(stmt).all():
        # ascending order => last write wins = most recent rating
        result[recipe_id] = rating
    return result


# ---------- recipes ----------
def get_recipe(db: Session, device_id: str, recipe_id: int) -> models.Recipe | None:
    stmt = (
        select(models.Recipe)
        .where(
            models.Recipe.id == recipe_id,
            models.Recipe.device_id == device_id,
        )
        .options(
            selectinload(models.Recipe.ingredients),
            selectinload(models.Recipe.steps),
        )
    )
    return db.execute(stmt).scalar_one_or_none()


def list_recipes(
    db: Session,
    device_id: str,
    category: Category | None = None,
    search: str | None = None,
) -> list[models.Recipe]:
    stmt = select(models.Recipe).where(models.Recipe.device_id == device_id)
    if category is not None:
        stmt = stmt.where(models.Recipe.category == category)
    if search:
        stmt = stmt.where(models.Recipe.title.ilike(f"%{search}%"))
    stmt = stmt.order_by(models.Recipe.created_at.desc())
    return list(db.execute(stmt).scalars().all())


def _apply_children(recipe: models.Recipe, data: schemas.RecipeCreate | schemas.RecipeUpdate) -> None:
    recipe.ingredients = [
        models.Ingredient(name=ing.name, amount=ing.amount, position=idx)
        for idx, ing in enumerate(data.ingredients)
    ]
    recipe.steps = [
        models.Step(instruction=st.instruction, position=idx + 1)
        for idx, st in enumerate(data.steps)
    ]


def create_recipe(
    db: Session, device_id: str, data: schemas.RecipeCreate
) -> models.Recipe:
    recipe = models.Recipe(
        device_id=device_id,
        title=data.title,
        photo_url=data.photo_url,
        category=data.category,
        cook_time_minutes=data.cook_time_minutes,
        servings=data.servings,
        difficulty=data.difficulty,
    )
    _apply_children(recipe, data)
    db.add(recipe)
    db.commit()
    db.refresh(recipe)
    return recipe


def update_recipe(
    db: Session, recipe: models.Recipe, data: schemas.RecipeUpdate
) -> models.Recipe:
    recipe.title = data.title
    recipe.category = data.category
    recipe.cook_time_minutes = data.cook_time_minutes
    recipe.servings = data.servings
    recipe.difficulty = data.difficulty
    if data.photo_url is not None:
        recipe.photo_url = data.photo_url
    # Replace children wholesale (cascade delete-orphan removes the old rows).
    _apply_children(recipe, data)
    db.commit()
    db.refresh(recipe)
    return recipe


def delete_recipe(db: Session, recipe: models.Recipe) -> None:
    db.delete(recipe)
    db.commit()


def set_photo(db: Session, recipe: models.Recipe, photo_url: str) -> models.Recipe:
    recipe.photo_url = photo_url
    db.commit()
    db.refresh(recipe)
    return recipe


# ---------- cooking / ratings ----------
def create_cook_log(
    db: Session, device_id: str, recipe_id: int
) -> models.CookLog:
    log = models.CookLog(device_id=device_id, recipe_id=recipe_id)
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def get_cook_log(
    db: Session, device_id: str, log_id: int
) -> models.CookLog | None:
    stmt = select(models.CookLog).where(
        models.CookLog.id == log_id,
        models.CookLog.device_id == device_id,
    )
    return db.execute(stmt).scalar_one_or_none()


def rate_cook_log(
    db: Session, log: models.CookLog, rating: float
) -> models.CookLog:
    log.rating = rating
    db.commit()
    db.refresh(log)
    return log


# ---------- kitchen / stats ----------
def kitchen_summary(db: Session, device_id: str) -> schemas.KitchenSummary:
    recipes = list_recipes(db, device_id)
    total_recipes = len(recipes)

    recipes_cooked = db.execute(
        select(func.count(models.CookLog.id)).where(
            models.CookLog.device_id == device_id
        )
    ).scalar_one()

    # Category distribution, sorted descending by count.
    counts = Counter(r.category for r in recipes)
    distribution = [
        schemas.CategoryCount(category=cat, count=cnt)
        for cat, cnt in sorted(counts.items(), key=lambda kv: kv[1], reverse=True)
    ]

    # Favorite category: most recipes; tie-break = most recently added.
    favorite_category = None
    if recipes:
        best_count = -1
        best_created = None
        # recipes are already ordered created_at desc
        for cat, cnt in counts.items():
            most_recent_created = max(
                r.created_at for r in recipes if r.category == cat
            )
            if cnt > best_count or (
                cnt == best_count
                and (best_created is None or most_recent_created > best_created)
            ):
                best_count = cnt
                best_created = most_recent_created
                favorite_category = cat

    # Average of all non-null ratings, rounded to 1 decimal.
    avg = db.execute(
        select(func.avg(models.CookLog.rating)).where(
            models.CookLog.device_id == device_id,
            models.CookLog.rating.is_not(None),
        )
    ).scalar_one()
    average_rating = round(avg, 1) if avg is not None else None

    return schemas.KitchenSummary(
        total_recipes=total_recipes,
        recipes_cooked=recipes_cooked,
        favorite_category=favorite_category,
        average_rating=average_rating,
        category_distribution=distribution,
    )


def kitchen_ratings(db: Session, device_id: str) -> list[schemas.RatingRow]:
    """One row per recipe that has at least one rated cook_log, using the most
    recent rating, sorted by most recently rated first."""
    stmt = (
        select(
            models.CookLog.recipe_id,
            models.CookLog.rating,
            models.CookLog.cooked_at,
            models.Recipe.title,
            models.Recipe.photo_url,
        )
        .join(models.Recipe, models.Recipe.id == models.CookLog.recipe_id)
        .where(
            models.CookLog.device_id == device_id,
            models.CookLog.rating.is_not(None),
        )
        .order_by(models.CookLog.cooked_at.desc(), models.CookLog.id.desc())
    )
    seen: set[int] = set()
    rows: list[schemas.RatingRow] = []
    for recipe_id, rating, cooked_at, title, photo_url in db.execute(stmt).all():
        if recipe_id in seen:
            continue
        seen.add(recipe_id)
        rows.append(
            schemas.RatingRow(
                recipe_id=recipe_id,
                title=title,
                photo_url=photo_url,
                rating=rating,
                cooked_at=cooked_at,
            )
        )
    return rows
