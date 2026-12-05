"""Response models for the API. They only describe what the endpoints already return, so the UI can
generate types from /openapi.json. Models for dishes and plans allow extra fields: nothing is dropped."""
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field

from recipe_agent.services.profile import HistoryEntry
from recipe_agent.services.schemas import BreakEven, BusinessPlan, MenuLine, ProductionPlan


class Open(BaseModel):
    model_config = ConfigDict(extra="allow")


class PantryExpiring(BaseModel):
    expired: list[Any] = Field(default_factory=list)
    expiring_soon: list[Any] = Field(default_factory=list)
    within_days: int


class ProductionOut(BaseModel):
    plan: ProductionPlan
    suggested_price_egp: Optional[float] = None
    target_margin_pct: Optional[float] = None


class MenuLineOut(MenuLine):
    recipe_id: Optional[str] = None
    asked_name: Optional[str] = None


class BusinessPlanOut(BusinessPlan):
    menu: list[MenuLineOut] = Field(default_factory=list)


class MeOut(BaseModel):
    user_id: str
    email: Optional[str] = None
    verified: bool = False


class HistoryOut(BaseModel):
    messages: list[HistoryEntry]


class RecipeBrief(Open):
    recipe_id: Optional[Any] = None      # egy:... for Egyptian dishes, a number for international ones
    name: Optional[str] = None
    name_en: Optional[str] = None
    category: Optional[str] = None
    total_minutes: Optional[float] = None
    servings: Optional[Any] = None


class RecipeSearchOut(BaseModel):
    recipes: list[RecipeBrief]
    applied_exclusions: list[str] = Field(default_factory=list)
    international_available: bool = True


class RecipeByNameOut(BaseModel):
    recipes: list[RecipeBrief]
    blocked_by_allergy: list[Any] = Field(default_factory=list)
    egyptian: bool = False
    applied_exclusions: list[str] = Field(default_factory=list)
    note: Optional[str] = None


class RecipeDetailOut(Open):
    recipe_id: str
    name: str
    name_en: Optional[str] = None
    category: Optional[str] = None
    servings: Optional[Any] = None
    total_minutes: Optional[float] = None
    ingredients: list[Open] = Field(default_factory=list)
    steps: Any = None
    cost_text: Optional[str] = None
    cost: Optional[Open] = None


class PlanMealOut(Open):
    slot: int
    day: int
    meal_type: str
    recipe_id: str
    name: str
    cost_low_egp: float
    cost_high_egp: float
    repeat: bool = False


class MealPlanOut(Open):
    meals: list[PlanMealOut]
    repeats: int = 0
    suggestions: list[Open] = Field(default_factory=list)
    total_low_egp: float
    total_high_egp: float
    budget_egp: Optional[float] = None
    budget_status: Optional[str] = None
    partial_cost: bool = False
    partial_cost_recipes: list[str] = Field(default_factory=list)
    applied_exclusions: list[str] = Field(default_factory=list)
    shopping: Any = None
    currency: str = "EGP"
