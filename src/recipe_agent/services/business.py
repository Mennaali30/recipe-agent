"""Business Mode: a menu of several dishes, batch costing, pricing, margin and break-even.

Every number is arithmetic over the Phase 4 production plan (plan_production) plus the extra
expenses. Nothing is estimated here, and a missing price stays missing: a total that needs it is
reported as partial, never guessed. The menu is priced as one run: extra expenses are counted once
for the whole menu (fixed) or once per meal (per_meal), not once per dish.
"""
from math import ceil
from typing import Optional

from .costing import extras_total
from .production import min_price_for_margin, plan_production
from .schemas import BreakEven, BusinessPlan, MenuLine, RecipeInput, worst_status
from .shopping import build_shopping_list


def break_even(fixed_costs_egp: float, selling_price_per_meal: float, cost_per_meal_egp: float) -> BreakEven:
    """How many meals cover the fixed costs: fixed / (price - cost), rounded up.

    A meal that sells at or below its cost never covers anything, so no number is given."""
    if fixed_costs_egp < 0:
        raise ValueError("fixed costs cannot be negative")
    if selling_price_per_meal < 0 or cost_per_meal_egp < 0:
        raise ValueError("selling price and cost cannot be negative")
    contribution = round(selling_price_per_meal - cost_per_meal_egp, 2)
    out = BreakEven(fixed_costs_egp=round(fixed_costs_egp, 2), contribution_per_meal_egp=contribution)
    if contribution <= 0:
        out.note = ("each meal sells at or below its cost, so the fixed costs are never covered; "
                    "raise the price or lower the cost")
        return out
    if fixed_costs_egp == 0:
        out.meals_needed = 0
        out.note = "no fixed costs, so every meal sold is profit"
        return out
    out.meals_needed = ceil(round(fixed_costs_egp / contribution, 6))
    return out


def plan_business(items, target_margin_pct: Optional[float] = None, extra_expenses=None,
                  fixed_costs_egp: float = 0.0, stock=None) -> BusinessPlan:
    """Plan a menu. `items` is a list of (RecipeInput, meals, selling_price_per_meal or None).

    A dish whose cost is unknown (no servings, or no priced ingredient) is still listed, with its
    cost left None, and the menu's totals then cover the priced dishes only (cost_complete False)."""
    items = list(items)
    if not items:
        raise ValueError("a menu needs at least one dish")
    if target_margin_pct is not None and not 0 <= target_margin_pct < 100:
        raise ValueError("target margin must be in [0, 100)")
    if fixed_costs_egp < 0:
        raise ValueError("fixed costs cannot be negative")
    plan = BusinessPlan(meals=0, target_margin_pct=target_margin_pct)
    lines, unpriced, statuses = [], [], []
    ingredient_cost, revenue = 0.0, 0.0
    any_cost, priced_meals, cost_complete = False, 0, True
    for recipe, meals, price in items:
        p = plan_production(recipe, meals, price)      # no extras: they are counted once for the menu
        plan.meals += meals
        row = MenuLine(recipe=recipe.name, meals=meals, scale_factor=p.scale_factor,
                       cost_egp=p.total_cost_egp, cost_per_meal_egp=p.cost_per_meal_egp,
                       selling_price_per_meal_egp=price,
                       revenue_egp=round(price * meals, 2) if price is not None else None,
                       gross_profit_egp=p.gross_profit_egp, margin_pct=p.margin_pct,
                       cost_complete=p.cost_complete, unpriced=p.unpriced, status=p.status,
                       notes=list(p.notes))
        if target_margin_pct is not None and p.cost_complete and p.cost_per_meal_egp is not None:
            row.suggested_price_egp = min_price_for_margin(p.cost_per_meal_egp, target_margin_pct)
        if p.total_cost_egp is not None:
            ingredient_cost += p.total_cost_egp
            any_cost = True
        cost_complete = cost_complete and p.cost_complete
        unpriced += [f"{recipe.name}: {name}" for name in p.unpriced]
        if p.status != "unknown":
            statuses.append(p.status)
        lines += p.scaled_lines
        if price is not None:                     # a price the user gave is money, even when the cost is unknown
            revenue += price * meals
            priced_meals += meals
        plan.menu.append(row)

    extras, extra_notes = extras_total(list(extra_expenses or []), plan.meals)
    plan.extras_egp = extras
    plan.notes += extra_notes
    if any_cost:
        plan.ingredient_cost_egp = round(ingredient_cost, 2)
        plan.total_cost_egp = round(ingredient_cost + extras, 2)
        plan.cost_per_meal_egp = round(plan.total_cost_egp / plan.meals, 2) if plan.meals else None
    plan.cost_complete = cost_complete and not extra_notes
    plan.unpriced = unpriced
    plan.status = worst_status(statuses) if statuses else "unknown"
    plan.priced_meals = priced_meals
    if priced_meals:
        plan.revenue_egp = round(revenue, 2)
    if priced_meals and priced_meals < plan.meals:
        plan.notes.append("some meals have no selling price, so revenue covers the priced meals only")
    if plan.revenue_egp is not None:
        if plan.cost_complete and plan.total_cost_egp is not None and priced_meals == plan.meals:
            plan.gross_profit_egp = round(plan.revenue_egp - plan.total_cost_egp, 2)
            plan.margin_pct = (round(plan.gross_profit_egp / plan.revenue_egp * 100, 1)
                               if plan.revenue_egp > 0 else None)
        else:
            plan.notes.append("profit and margin not given: the cost is incomplete, so they would be too high")
    if fixed_costs_egp:
        if plan.revenue_egp is not None and plan.cost_complete and plan.total_cost_egp is not None \
                and priced_meals == plan.meals:
            plan.break_even = break_even(fixed_costs_egp, plan.revenue_egp / plan.meals,
                                         plan.total_cost_egp / plan.meals)
        else:
            plan.break_even = BreakEven(fixed_costs_egp=round(fixed_costs_egp, 2),
                                        note="break-even needs every meal priced and every cost known")
    if extras > 0 and priced_meals:
        plan.notes.append("a dish's own profit and margin are before the extra expenses; "
                          "the menu totals include them")
    if unpriced:
        plan.notes.append("some ingredients have no price; the totals cover the priced ones only")
    if stock is not None:
        plan.shopping = build_shopping_list(lines, stock)
    return plan
