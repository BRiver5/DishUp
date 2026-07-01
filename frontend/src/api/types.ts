import type { Category, Difficulty } from '../theme';

export type { Category, Difficulty };

export interface IngredientIn {
  name: string;
  amount: string;
}

export interface IngredientOut {
  id: number;
  name: string;
  amount: string;
  position: number;
}

export interface StepIn {
  instruction: string;
}

export interface StepOut {
  id: number;
  position: number;
  instruction: string;
}

export interface RecipeListItem {
  id: number;
  title: string;
  photo_url: string | null;
  category: Category;
  cook_time_minutes: number;
  difficulty: Difficulty;
  rating: number | null;
}

export interface RecipeDetail {
  id: number;
  title: string;
  photo_url: string | null;
  category: Category;
  cook_time_minutes: number;
  servings: number;
  difficulty: Difficulty;
  created_at: string;
  updated_at: string;
  ingredients: IngredientOut[];
  steps: StepOut[];
  rating: number | null;
}

export interface RecipeCreate {
  title: string;
  category: Category;
  cook_time_minutes: number;
  servings: number;
  difficulty: Difficulty;
  photo_url?: string | null;
  ingredients: IngredientIn[];
  steps: StepIn[];
}

export interface CategoryCount {
  category: Category;
  count: number;
}

export interface KitchenSummary {
  total_recipes: number;
  recipes_cooked: number;
  favorite_category: Category | null;
  average_rating: number | null;
  category_distribution: CategoryCount[];
}

export interface RatingRow {
  recipe_id: number;
  title: string;
  photo_url: string | null;
  rating: number;
  cooked_at: string;
}
