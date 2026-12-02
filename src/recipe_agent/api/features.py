"""API feature endpoints: pantry, recipes, cost, shopping, budget, business, pending confirmations.

No new logic: each endpoint calls the same validated tool the agents use (multi/tools.py), so the numbers
and rules are identical to the chat. A tool failure becomes the standard error body with the right status.
The user is always the logged-in user (see server.who). The UI's own buttons are the user's explicit
action, so these endpoints run the action directly (the "confirm first" step is only for chat).
"""
import logging
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel, Field

from recipe_agent import egypt_store, tools as recipe_tools
from recipe_agent.multi.tools import (RecipeRef, ShoppingRecipe, BudgetArgs, ConvertArgs, CostArgs, EmptyArgs, PantryAdjustArgs,
                                      PantryChangeArgs, PantryDiscardArgs, PantryReadArgs, PantryUseArgs,
                                      ProductionArgs, ShoppingArgs, ToolContext, build_registry)
from recipe_agent.multi.tools import ToolError, resolve_recipe
from recipe_agent.services.profile import ProfileView
from recipe_agent.services.schemas import BreakEven, BudgetCheck, RecipeCost, ShoppingList
from . import models as M
from recipe_agent.services.pantry import PantryItemView
from recipe_agent.services import ApprovalService, ExtraExpense, PantryService, business, mealplan

log = logging.getLogger(__name__)
SPECIFIC_CODES = ("insufficient_stock", "ambiguous", "unit")
STATUS = {"bad_args": 422, "unit": 422, "not_found": 404, "ambiguous": 409, "insufficient_stock": 409,
          "not_allowed": 403, "needs_approval": 409, "failed": 500}


class MealPlanIn(BaseModel):
    meals: Optional[int] = Field(default=None, ge=1, le=21, description="N different meals (one serving each)")
    days: Optional[int] = Field(default=None, ge=1, le=7)
    meals_per_day: Optional[int] = Field(default=None, ge=1, le=3, description="1 lunch; 2 breakfast+dinner; 3 all")
    budget_egp: Optional[float] = Field(default=None, ge=0)
    use_pantry: bool = False
    exclude: list[str] = Field(default_factory=list, max_length=30, description="added to the saved allergies")
    max_minutes: Optional[int] = Field(default=None, ge=1, le=600)
    seed: int = Field(default=0, ge=0, le=100000, description="change it to get a different plan")
    lang: str = Field(default="ar", pattern="^(ar|en)$")


class PlanMeal(BaseModel):
    recipe_id: str
    meal_type: str = "meal"


class ReplanIn(BaseModel):
    plan: list[PlanMeal] = Field(min_length=1, max_length=21)
    replace: list = Field(min_length=1, max_length=21, description="positions (0-based) or recipe ids to swap")
    budget_egp: Optional[float] = Field(default=None, ge=0)
    use_pantry: bool = False
    exclude: list[str] = Field(default_factory=list, max_length=30)
    max_minutes: Optional[int] = Field(default=None, ge=1, le=600)
    seed: int = Field(default=0, ge=0, le=100000)
    cheaper: bool = False
    lang: str = Field(default="ar", pattern="^(ar|en)$")


class MenuItemIn(BaseModel):
    recipe: RecipeRef
    meals: int = Field(gt=0, le=10000, description="how many meals of this dish")
    selling_price_per_meal: Optional[float] = Field(default=None, ge=0, description="leave empty if not sold")


class BusinessPlanIn(BaseModel):
    items: list[MenuItemIn] = Field(min_length=1, max_length=50)
    target_margin_pct: Optional[float] = Field(default=None, ge=0, lt=100, description="gives a suggested price per dish")
    extra_expenses: list[ExtraExpense] = Field(default_factory=list, max_length=20)
    fixed_costs_egp: float = Field(default=0, ge=0, description="rent, equipment... for the break-even")
    use_pantry: bool = False


class BreakEvenIn(BaseModel):
    fixed_costs_egp: float = Field(ge=0)
    selling_price_per_meal: float = Field(ge=0)
    cost_per_meal_egp: float = Field(ge=0)


def build_router(who, session_factory, memory=None, registry=None, auth=None, today=None) -> APIRouter:
    """who(requested_user_id, authorization_header) -> the user id for this request."""
    registry = registry or build_registry(approval_tools=())
    router = APIRouter(dependencies=auth or [])
    sf = session_factory

    def user_dep(authorization: Optional[str] = Header(default=None)) -> str:
        """Runs before the body is read: no valid login = 401, whatever the body is."""
        return who(None, authorization)

    def ctx_for(uid):
        return ToolContext(user_id=uid, session_factory=lambda: sf()(), memory=memory, approved=True, today=today)

    def run(tool, args, uid):
        res = registry.call(tool, args, ctx_for(uid))
        if not res.ok:
            status = STATUS.get(res.error_code, 400)
            if res.error_code in SPECIFIC_CODES:     # the UI can show a message for each of these
                from .server import CodedError
                exc = CodedError(status, res.error_code, res.error or "request failed")
            else:
                exc = HTTPException(status, res.error or "request failed")
            if res.candidates:
                exc.candidates = jsonable_encoder(res.candidates)
            raise exc
        return jsonable_encoder(res.data)

    def saved_exclusions(uid):
        try:
            return list(memory.get_exclusions(uid)) if memory is not None else _default_memory().get_exclusions(uid)
        except Exception:
            log.exception("saved allergies could not be read")
            raise HTTPException(503, "saved allergies could not be read, so no recipe is shown")

    def _default_memory():
        from recipe_agent import memory as mem
        return mem

    # ---------------- pantry ----------------
    @router.get("/pantry", response_model=list[PantryItemView])
    def pantry_list(uid: str = Depends(user_dep)):
        return run("pantry_list", EmptyArgs(), uid)

    @router.get("/pantry/expiring", response_model=M.PantryExpiring)
    def pantry_expiring(within_days: int = Query(3, ge=0, le=60), uid: str = Depends(user_dep)):
        return run("pantry_expiring", PantryReadArgs(within_days=within_days), uid)

    @router.get("/pantry/low-stock", response_model=list[PantryItemView])
    def pantry_low(uid: str = Depends(user_dep)):
        return run("pantry_low_stock", EmptyArgs(), uid)

    @router.post("/pantry/items", response_model=list[PantryItemView])
    def pantry_add(body: PantryChangeArgs, uid: str = Depends(user_dep)):
        return run("pantry_add", body, uid)

    @router.post("/pantry/use", response_model=list[PantryItemView])
    def pantry_use(body: PantryUseArgs, uid: str = Depends(user_dep)):
        return run("pantry_use", body, uid)

    @router.put("/pantry/items")
    def pantry_set(body: PantryAdjustArgs, uid: str = Depends(user_dep)):
        return run("pantry_adjust", body, uid)

    @router.post("/pantry/discard", response_model=list[PantryItemView])
    def pantry_discard(body: PantryDiscardArgs, uid: str = Depends(user_dep)):
        return run("pantry_discard", body, uid)

    # ---------------- cost, units, shopping, budget, business ----------------
    @router.post("/cost", response_model=RecipeCost)
    def cost(body: CostArgs, uid: str = Depends(user_dep)):
        return run("recipe_cost", body, uid)

    @router.post("/convert")
    def convert(body: ConvertArgs, uid: str = Depends(user_dep)):
        return run("convert_units", body, uid)

    @router.post("/shopping", response_model=ShoppingList)
    def shopping(body: ShoppingArgs, uid: str = Depends(user_dep)):
        return run("shopping_list", body, uid)

    @router.post("/budget/check", response_model=BudgetCheck)
    def budget(body: BudgetArgs, uid: str = Depends(user_dep)):
        return run("budget_check", body, uid)

    @router.post("/business/production-plan", response_model=M.ProductionOut)
    def production_plan(body: ProductionArgs, uid: str = Depends(user_dep)):
        return run("production_plan", body, uid)

    def stock_for(uid, use_pantry):
        if not use_pantry:
            return None
        with sf()() as s:
            return PantryService(s).stock_map(uid)

    @router.post("/business/plan", response_model=M.BusinessPlanOut)
    def business_plan(body: BusinessPlanIn, uid: str = Depends(user_dep)):
        """A whole menu priced as one run: batch cost per dish, totals, margin, break-even, shopping list."""
        ctx = ctx_for(uid)
        items = []
        for it in body.items:
            try:
                items.append((resolve_recipe(ctx, it.recipe), it.meals, it.selling_price_per_meal))
            except ToolError as exc:
                e = HTTPException(STATUS.get(exc.code, 400), str(exc))
                if exc.candidates:
                    e.candidates = jsonable_encoder(exc.candidates)
                raise e from exc
        try:
            plan = business.plan_business(items, target_margin_pct=body.target_margin_pct,
                                          extra_expenses=body.extra_expenses,
                                          fixed_costs_egp=body.fixed_costs_egp,
                                          stock=stock_for(uid, body.use_pantry))
        except ValueError as exc:
            raise HTTPException(422, str(exc)) from exc
        out = plan.model_dump()
        for row, sent in zip(out["menu"], body.items):      # echo what the client asked for
            row["recipe_id"] = sent.recipe.recipe_id
            row["asked_name"] = sent.recipe.name
        return jsonable_encoder(out)

    @router.post("/business/break-even", response_model=BreakEven)
    def business_break_even(body: BreakEvenIn, uid: str = Depends(user_dep)):
        """What-if: meals needed to cover fixed costs, from a price and a cost per meal."""
        try:
            return jsonable_encoder(business.break_even(body.fixed_costs_egp, body.selling_price_per_meal,
                                                        body.cost_per_meal_egp))
        except ValueError as exc:
            raise HTTPException(422, str(exc)) from exc

    # ---------------- recipes (the user's saved allergies are ALWAYS applied) ----------------
    @router.get("/recipes/search", response_model=M.RecipeSearchOut)
    def recipes_search(ingredients: str = Query(..., min_length=1, description="comma separated"),
                       max_minutes: Optional[int] = Query(None, ge=1, le=600),
                       exclude: str = Query("", description="comma separated, added to the saved allergies"),
                       limit: int = Query(5, ge=1, le=20), lang: str = Query("ar", pattern="^(ar|en)$"),
                       uid: str = Depends(user_dep)):
        ings = [x.strip() for x in ingredients.split(",") if x.strip()]
        excl = list(dict.fromkeys([*saved_exclusions(uid), *[x.strip() for x in exclude.split(",") if x.strip()]]))
        international = True
        try:
            found = recipe_tools.find_recipes(ings, max_minutes=max_minutes, exclude=excl, top_k=limit, lang=lang)
        except Exception:     # the English index is not available: Egyptian recipes only, and say so
            log.exception("international recipe search unavailable")
            international = False
            found = egypt_store.find(ings, max_minutes=max_minutes, exclude=excl, top_k=limit, lang=lang)
        return jsonable_encoder({"recipes": found, "applied_exclusions": excl, "international_available": international})

    @router.get("/recipes/by-name", response_model=M.RecipeByNameOut)
    def recipes_by_name(q: str = Query(..., min_length=1, max_length=100), max_minutes: Optional[int] = Query(None, ge=1, le=600),
                        limit: int = Query(3, ge=1, le=10), lang: str = Query("ar", pattern="^(ar|en)$"),
                        uid: str = Depends(user_dep)):
        excl = saved_exclusions(uid)
        found, blocked = egypt_store.find_by_name(q, exclude=excl, max_minutes=max_minutes, top_k=limit, lang=lang)
        out = {"recipes": found, "blocked_by_allergy": blocked, "egyptian": bool(found), "applied_exclusions": excl}
        if not found and not blocked:
            query = egypt_store.dish_query(q)
            try:
                out["recipes"] = recipe_tools.find_international_by_name(query, max_minutes=max_minutes, exclude=excl, top_k=limit)
            except Exception:
                log.exception("international dish lookup unavailable")
            out["note"] = "no_egyptian_recipe" if query else "no_dish_name"
        return jsonable_encoder(out)

    @router.get("/recipes/{recipe_id}", response_model=M.RecipeDetailOut)
    def recipe_detail(recipe_id: str, lang: str = Query("ar", pattern="^(ar|en)$"),
                      uid: str = Depends(user_dep)):
        if not egypt_store.is_egypt_id(recipe_id):
            raise HTTPException(404, "only Egyptian recipe ids (egy:...) can be opened here")
        try:
            e = egypt_store.get_recipe(recipe_id)
        except KeyError:
            raise HTTPException(404, f"unknown recipe {recipe_id}")
        blocked = egypt_store.excluded(e, saved_exclusions(uid))
        if blocked:
            raise HTTPException(409, "this recipe contains something in your saved allergies, so it is not shown")
        return jsonable_encoder({
            "recipe_id": e["recipe_id"], "name": e["name"], "name_en": e["name_en"], "category": e["category"],
            "servings": e["servings"], "total_minutes": e["total_minutes"], "nutrition": e["nutrition"],
            "ingredients": [{"name": n, "amount": ln.get("amount_text"), "cost_egp": ln.get("cost_egp")}
                            for n, ln in zip(e["ingredients"], e["cost"]["lines"])],
            "steps": egypt_store.instructions(recipe_id, lang),
            "cost_text": egypt_store.format_cost(e["cost"], lang),
            "cost": {k: e["cost"].get(k) for k in ("low_egp", "high_egp", "price_label", "total_egp", "per_serving_egp",
                                                   "coverage", "unpriced", "approximate", "currency")},
        })

    # ---------------- meal plans ----------------
    def plan_response(uid, plan, exclusions, use_pantry):
        out = dict(plan)
        out["applied_exclusions"] = exclusions
        counts = {}
        for m in plan["meals"]:
            counts[m["recipe_id"]] = counts.get(m["recipe_id"], 0) + 1
        out["shopping"] = run("shopping_list", ShoppingArgs(
            recipes=[ShoppingRecipe(recipe=RecipeRef(recipe_id=r), meals=n) for r, n in counts.items()],
            use_pantry=use_pantry), uid)
        return out

    def plan_call(fn, *a, **kw):
        try:
            return fn(*a, **kw)
        except mealplan.PlanError as exc:
            raise HTTPException(422 if exc.code == "bad_args" else 409, str(exc))

    @router.post("/meal-plans", response_model=M.MealPlanOut)
    def meal_plan(body: MealPlanIn, uid: str = Depends(user_dep)):
        excl = list(dict.fromkeys([*saved_exclusions(uid), *[x.strip() for x in body.exclude if x.strip()]]))
        plan = plan_call(mealplan.make_plan, meals=body.meals, days=body.days, meals_per_day=body.meals_per_day,
                         budget_egp=body.budget_egp, exclude=excl, max_minutes=body.max_minutes, seed=body.seed,
                         lang=body.lang, relaxable=[x.strip() for x in body.exclude if x.strip()])
        return plan_response(uid, plan, excl, body.use_pantry)

    @router.post("/meal-plans/replan", response_model=M.MealPlanOut)
    def meal_replan(body: ReplanIn, uid: str = Depends(user_dep)):
        excl = list(dict.fromkeys([*saved_exclusions(uid), *[x.strip() for x in body.exclude if x.strip()]]))
        plan = plan_call(mealplan.replan, [m.recipe_id for m in body.plan], body.replace, budget_egp=body.budget_egp,
                         exclude=excl, max_minutes=body.max_minutes, seed=body.seed, cheaper=body.cheaper,
                         meal_types=[m.meal_type for m in body.plan], lang=body.lang)
        return plan_response(uid, plan, excl, body.use_pantry)

    # ---------------- pending confirmations (the chat asks "yes/no"; these are the buttons) ----------------
    @router.get("/pending")
    def pending(uid: str = Depends(user_dep)):
        with sf()() as s:
            p = ApprovalService(s).peek(uid)
        return {"pending": None if p is None else {"tool": p.tool, "summary_ar": p.summary_ar, "summary_en": p.summary_en}}

    @router.post("/pending/confirm")
    def pending_confirm(uid: str = Depends(user_dep)):
        ctx = ctx_for(uid)
        with sf()() as s:
            p = ApprovalService(s).take(uid)
        if p is None:
            raise HTTPException(404, "nothing is waiting for confirmation (it may have expired)")
        res = registry.call(p.tool, p.args, ctx, allowed={p.tool})
        if not res.ok:
            raise HTTPException(STATUS.get(res.error_code, 400), res.error or "could not do it")
        return {"done": True, "tool": p.tool}

    @router.post("/pending/cancel")
    def pending_cancel(uid: str = Depends(user_dep)):
        with sf()() as s:
            p = ApprovalService(s).take(uid)
        return {"cancelled": p is not None}

    return router
