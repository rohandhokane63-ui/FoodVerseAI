from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from pathlib import Path
import uuid

app = FastAPI(title="FoodVerse AI API", version="1.0.0",
              description="Student prototype API for food information and meal planning.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FOODS = {
    "idli": {"name": "Idli", "calories": 58, "protein": 2.0, "carbs": 12.0, "fat": 0.2, "serving": "1 medium piece"},
    "dosa": {"name": "Plain dosa", "calories": 168, "protein": 4.0, "carbs": 28.0, "fat": 4.0, "serving": "1 medium dosa"},
    "poha": {"name": "Poha", "calories": 250, "protein": 5.0, "carbs": 45.0, "fat": 6.0, "serving": "1 bowl"},
    "chapati": {"name": "Chapati", "calories": 110, "protein": 3.5, "carbs": 22.0, "fat": 1.5, "serving": "1 medium chapati"},
    "rice": {"name": "Cooked rice", "calories": 205, "protein": 4.3, "carbs": 45.0, "fat": 0.4, "serving": "1 cup"},
    "paneer": {"name": "Paneer", "calories": 265, "protein": 18.3, "carbs": 1.2, "fat": 20.8, "serving": "100 g"},
    "apple": {"name": "Apple", "calories": 95, "protein": 0.5, "carbs": 25.0, "fat": 0.3, "serving": "1 medium apple"},
    "banana": {"name": "Banana", "calories": 105, "protein": 1.3, "carbs": 27.0, "fat": 0.4, "serving": "1 medium banana"},
    "dal": {"name": "Cooked dal", "calories": 180, "protein": 11.0, "carbs": 30.0, "fat": 2.0, "serving": "1 bowl"},
    "salad": {"name": "Mixed salad", "calories": 80, "protein": 3.0, "carbs": 14.0, "fat": 1.0, "serving": "1 bowl"},
}

# Correct a numeric value in the sample dataset without relying on external services.
FOODS["dosa"]["carbs"] = 28.0

RECIPES = {
    "idli": ["Serve steamed idli with sambar and coconut chutney.", "Add vegetables to sambar for variety."],
    "dosa": ["Serve dosa with sambar and chutney.", "For a filling option, add a vegetable filling."],
    "poha": ["Cook poha with peas, onion and turmeric.", "Finish with lemon and coriander."],
    "chapati": ["Pair chapati with dal and a vegetable sabzi.", "Add curd if it suits your diet."],
    "rice": ["Pair rice with dal and cooked vegetables.", "Add a side salad for variety."],
    "paneer": ["Prepare paneer bhurji with tomato and capsicum.", "Serve with chapati or rice."],
    "apple": ["Slice the apple and serve with plain yogurt.", "Wash the fruit under clean running water first."],
    "banana": ["Add sliced banana to oats or yogurt.", "Enjoy it as a simple snack."],
    "dal": ["Serve dal with rice or chapati.", "Add vegetables and suitable spices."],
    "salad": ["Combine washed vegetables with lemon dressing.", "Keep cut produce refrigerated until serving."],
}

class NutritionRequest(BaseModel):
    food_id: str
    servings: float = Field(default=1, gt=0, le=10)

class MealPlanRequest(BaseModel):
    preference: str = "Vegetarian"
    meals: int = Field(default=3, ge=1, le=5)
    avoid: Optional[str] = ""

@app.get("/")
def home():
    return {"message": "FoodVerse AI API is running", "docs": "/docs"}

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.get("/api/foods")
def get_foods():
    return [{"id": key, **value} for key, value in FOODS.items()]

@app.post("/api/upload")
async def upload_food_image(image: UploadFile = File(...)):
    allowed = {"image/jpeg", "image/png", "image/webp"}
    if image.content_type not in allowed:
        raise HTTPException(status_code=400, detail="Please upload a JPG, PNG or WEBP image.")
    content = await image.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image must be 5 MB or smaller.")
    # This endpoint validates an image and returns its metadata. It does not classify it.
    return {
        "upload_id": str(uuid.uuid4()),
        "filename": image.filename,
        "content_type": image.content_type,
        "size_bytes": len(content),
        "message": "Image received. Choose the matching food below for the prototype nutrition analysis."
    }

@app.post("/api/nutrition")
def nutrition(request: NutritionRequest):
    key = request.food_id.lower()
    if key not in FOODS:
        raise HTTPException(status_code=404, detail="Food not found.")
    food = FOODS[key]
    return {
        "food": food["name"],
        "serving": food["serving"],
        "servings": request.servings,
        "calories": round(food["calories"] * request.servings),
        "protein_g": round(food["protein"] * request.servings, 1),
        "carbs_g": round(food["carbs"] * request.servings, 1),
        "fat_g": round(food["fat"] * request.servings, 1),
        "note": "Approximate reference values; actual nutrition varies by recipe and portion."
    }

@app.get("/api/recipes/{food_id}")
def recipes(food_id: str):
    key = food_id.lower()
    if key not in RECIPES:
        raise HTTPException(status_code=404, detail="No recipe suggestions for this food yet.")
    return {"food": FOODS[key]["name"], "steps": RECIPES[key]}

@app.post("/api/meal-plan")
def meal_plan(request: MealPlanRequest):
    preference = request.preference.lower()
    if preference not in {"vegetarian", "vegan", "no preference"}:
        preference = "vegetarian"
    options = {
        "vegetarian": [
            {"meal": "Breakfast", "suggestion": "Poha with peas and a glass of milk"},
            {"meal": "Lunch", "suggestion": "Chapati, dal and mixed salad"},
            {"meal": "Snack", "suggestion": "A washed apple or banana"},
            {"meal": "Dinner", "suggestion": "Rice, paneer bhurji and vegetables"},
            {"meal": "Extra", "suggestion": "Idli with sambar"},
        ],
        "vegan": [
            {"meal": "Breakfast", "suggestion": "Vegetable poha"},
            {"meal": "Lunch", "suggestion": "Rice, dal and mixed salad"},
            {"meal": "Snack", "suggestion": "A washed apple or banana"},
            {"meal": "Dinner", "suggestion": "Chapati with vegetable sabzi"},
            {"meal": "Extra", "suggestion": "Idli with vegetable sambar"},
        ],
        "no preference": [
            {"meal": "Breakfast", "suggestion": "Poha with vegetables"},
            {"meal": "Lunch", "suggestion": "Chapati, dal and salad"},
            {"meal": "Snack", "suggestion": "Seasonal fruit"},
            {"meal": "Dinner", "suggestion": "Rice with paneer or dal and vegetables"},
            {"meal": "Extra", "suggestion": "Idli with sambar"},
        ],
    }
    selected = options[preference][:request.meals]
    return {"preference": request.preference, "plan": selected,
            "note": "General meal ideas only, not a personalized medical or nutrition prescription."}

@app.get("/api/freshness-checklist")
def freshness_checklist():
    return {
        "checks": [
            "Check the use-by date and storage instructions.",
            "Look for unexpected mold, unusual discoloration or damaged packaging.",
            "Notice any unusual odor without tasting the food.",
            "Check whether the food has been stored at a safe temperature.",
            "When in doubt, do not taste or consume it; follow local food-safety guidance."
        ],
        "warning": "A photo or checklist cannot reliably determine whether food is safe. Do not rely on this tool to decide whether to eat questionable food."
    }
