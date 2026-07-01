from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from .enums import Category, Difficulty


# ---------- Ingredients ----------
class IngredientIn(BaseModel):
    name: str = Field(min_length=1)
    amount: str = ""


class IngredientOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    amount: str
    position: int


# ---------- Steps ----------
class StepIn(BaseModel):
    instruction: str = Field(min_length=1)


class StepOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    position: int
    instruction: str


# ---------- Recipes ----------
class RecipeBase(BaseModel):
    title: str = Field(min_length=1)
    category: Category
    cook_time_minutes: int = Field(ge=0)
    servings: int = Field(default=2, ge=1)
    difficulty: Difficulty
    photo_url: str | None = None


class RecipeCreate(RecipeBase):
    ingredients: list[IngredientIn] = Field(min_length=1)
    steps: list[StepIn] = Field(min_length=1)


class RecipeUpdate(RecipeBase):
    ingredients: list[IngredientIn] = Field(min_length=1)
    steps: list[StepIn] = Field(min_length=1)


class RecipeListItem(BaseModel):
    """Compact shape used by the Home / Search card grid."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    photo_url: str | None
    category: Category
    cook_time_minutes: int
    difficulty: Difficulty
    rating: float | None = None  # most recent rating for this recipe, if any


class RecipeDetail(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    photo_url: str | None
    category: Category
    cook_time_minutes: int
    servings: int
    difficulty: Difficulty
    created_at: datetime
    updated_at: datetime
    ingredients: list[IngredientOut]
    steps: list[StepOut]
    rating: float | None = None


# ---------- Photo ----------
class PhotoOut(BaseModel):
    photo_url: str


# ---------- Cooking / ratings ----------
class CookLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    recipe_id: int
    cooked_at: datetime
    rating: float | None


class CookStartOut(BaseModel):
    log_id: int


class RateIn(BaseModel):
    rating: float = Field(ge=1, le=5)


# ---------- Kitchen / stats ----------
class CategoryCount(BaseModel):
    category: Category
    count: int


class KitchenSummary(BaseModel):
    total_recipes: int
    recipes_cooked: int
    favorite_category: Category | None
    average_rating: float | None
    category_distribution: list[CategoryCount]


class RatingRow(BaseModel):
    recipe_id: int
    title: str
    photo_url: str | None
    rating: float
    cooked_at: datetime
