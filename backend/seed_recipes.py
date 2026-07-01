"""Seed a handful of simple, ready-made recipes for a device.

Usage:
    python seed_recipes.py <device_id>

If no device_id is passed, DEVICE_ID below is used. Recipes whose title already
exists for the device are skipped, so this is safe to run more than once.
"""

import sys

from app import crud, schemas
from app.database import SessionLocal
from app.models import Recipe

# The device currently used by the app on this machine.
DEVICE_ID = "853de35f-2766-4294-8b8d-87b7ee0054a1"

RECIPES: list[dict] = [
    {
        "title": "Scrambled Eggs",
        "category": "breakfast",
        "cook_time_minutes": 10,
        "servings": 2,
        "difficulty": "easy",
        "ingredients": [
            {"name": "Eggs", "amount": "4"},
            {"name": "Butter", "amount": "1 tbsp"},
            {"name": "Milk", "amount": "2 tbsp"},
            {"name": "Salt", "amount": "1 pinch"},
        ],
        "steps": [
            {"instruction": "Whisk eggs with milk, salt and pepper."},
            {"instruction": "Melt butter in a non-stick pan over low heat."},
            {"instruction": "Pour in the eggs and stir gently until just set."},
            {"instruction": "Serve immediately while soft and creamy."},
        ],
    },
    {
        "title": "Blueberry Pancakes",
        "category": "breakfast",
        "cook_time_minutes": 20,
        "servings": 3,
        "difficulty": "easy",
        "ingredients": [
            {"name": "Flour", "amount": "200 g"},
            {"name": "Milk", "amount": "250 ml"},
            {"name": "Egg", "amount": "1"},
            {"name": "Blueberries", "amount": "100 g"},
            {"name": "Sugar", "amount": "2 tbsp"},
        ],
        "steps": [
            {"instruction": "Mix flour, sugar and a pinch of salt in a bowl."},
            {"instruction": "Whisk in the egg and milk until smooth."},
            {"instruction": "Fold in the blueberries."},
            {"instruction": "Cook spoonfuls on a greased pan until golden on both sides."},
        ],
    },
    {
        "title": "Avocado Toast",
        "category": "breakfast",
        "cook_time_minutes": 8,
        "servings": 1,
        "difficulty": "easy",
        "ingredients": [
            {"name": "Bread", "amount": "2 slices"},
            {"name": "Avocado", "amount": "1"},
            {"name": "Lemon", "amount": "1/2"},
            {"name": "Salt", "amount": "1 pinch"},
        ],
        "steps": [
            {"instruction": "Toast the bread until golden and crisp."},
            {"instruction": "Mash the avocado with lemon juice and salt."},
            {"instruction": "Spread over the toast and add chili flakes to taste."},
        ],
    },
    {
        "title": "Greek Salad",
        "category": "lunch",
        "cook_time_minutes": 15,
        "servings": 2,
        "difficulty": "easy",
        "ingredients": [
            {"name": "Tomato", "amount": "2"},
            {"name": "Cucumber", "amount": "1"},
            {"name": "Feta cheese", "amount": "100 g"},
            {"name": "Olives", "amount": "50 g"},
            {"name": "Olive oil", "amount": "2 tbsp"},
        ],
        "steps": [
            {"instruction": "Chop tomatoes and cucumber into chunks."},
            {"instruction": "Add olives and crumbled feta."},
            {"instruction": "Drizzle with olive oil, season and toss gently."},
        ],
    },
    {
        "title": "Grilled Cheese Sandwich",
        "category": "lunch",
        "cook_time_minutes": 10,
        "servings": 1,
        "difficulty": "easy",
        "ingredients": [
            {"name": "Bread", "amount": "2 slices"},
            {"name": "Cheese", "amount": "2 slices"},
            {"name": "Butter", "amount": "1 tbsp"},
        ],
        "steps": [
            {"instruction": "Butter the outer sides of both bread slices."},
            {"instruction": "Place cheese between the unbuttered sides."},
            {"instruction": "Grill in a pan until golden and the cheese melts."},
        ],
    },
    {
        "title": "Spaghetti Aglio e Olio",
        "category": "dinner",
        "cook_time_minutes": 20,
        "servings": 2,
        "difficulty": "medium",
        "ingredients": [
            {"name": "Spaghetti", "amount": "200 g"},
            {"name": "Garlic", "amount": "3 cloves"},
            {"name": "Olive oil", "amount": "4 tbsp"},
            {"name": "Chili", "amount": "1"},
            {"name": "Parsley", "amount": "1 tbsp"},
        ],
        "steps": [
            {"instruction": "Cook the spaghetti in salted water until al dente."},
            {"instruction": "Gently fry sliced garlic and chili in olive oil."},
            {"instruction": "Toss the drained pasta in the oil with a splash of pasta water."},
            {"instruction": "Finish with chopped parsley and serve."},
        ],
    },
    {
        "title": "Chicken Stir-Fry",
        "category": "dinner",
        "cook_time_minutes": 25,
        "servings": 3,
        "difficulty": "medium",
        "ingredients": [
            {"name": "Chicken breast", "amount": "300 g"},
            {"name": "Bell pepper", "amount": "1"},
            {"name": "Carrot", "amount": "1"},
            {"name": "Soy sauce", "amount": "3 tbsp"},
            {"name": "Garlic", "amount": "2 cloves"},
        ],
        "steps": [
            {"instruction": "Slice the chicken and vegetables into thin strips."},
            {"instruction": "Stir-fry the chicken in a hot pan until browned."},
            {"instruction": "Add the vegetables and garlic, stir-fry 3–4 minutes."},
            {"instruction": "Pour in soy sauce, toss and serve over rice."},
        ],
    },
    {
        "title": "Chocolate Mug Cake",
        "category": "desserts",
        "cook_time_minutes": 5,
        "servings": 1,
        "difficulty": "easy",
        "ingredients": [
            {"name": "Flour", "amount": "4 tbsp"},
            {"name": "Cocoa", "amount": "2 tbsp"},
            {"name": "Sugar", "amount": "3 tbsp"},
            {"name": "Milk", "amount": "3 tbsp"},
            {"name": "Oil", "amount": "1 tbsp"},
        ],
        "steps": [
            {"instruction": "Mix all the dry ingredients in a large mug."},
            {"instruction": "Stir in the milk and oil until smooth."},
            {"instruction": "Microwave for about 90 seconds until risen."},
            {"instruction": "Let it cool for a minute before eating."},
        ],
    },
]


def main() -> None:
    device_id = sys.argv[1] if len(sys.argv) > 1 else DEVICE_ID
    db = SessionLocal()
    try:
        existing = {
            title
            for (title,) in db.query(Recipe.title)
            .filter(Recipe.device_id == device_id)
            .all()
        }
        added = 0
        for data in RECIPES:
            if data["title"] in existing:
                print(f"skip (exists): {data['title']}")
                continue
            crud.create_recipe(db, device_id, schemas.RecipeCreate(**data))
            added += 1
            print(f"added: {data['title']}")
        print(f"\nDone. Added {added} recipe(s) for device {device_id}.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
