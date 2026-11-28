"""Business Mode: a menu of several dishes, batch costing, margin and break-even. Offline."""
import math

import pytest

from recipe_agent.services import (ExtraExpense, IngredientInput, RecipeInput, break_even,
                                   min_price_for_margin, plan_business)


def ing(name, quantity=None, unit=None, taste=False):
    return IngredientInput(name=name, quantity=quantity, unit=unit, to_taste=taste)


@pytest.fixture
def rice():
    return RecipeInput(name="Rice and chicken", servings=4,
                       ingredients=[ing("rice", 400, "g"), ing("chicken", 1, "kg"), ing("salt", taste=True)])


@pytest.fixture
def salad():
    return RecipeInput(name="Tomato salad", servings=2,
                       ingredients=[ing("tomato", 500, "g"), ing("cucumber", 300, "g")])


# ---------- the menu ----------
def test_menu_totals_add_up_and_extras_are_counted_once(rice, salad):
    plan = plan_business([(rice, 20, 60.0), (salad, 10, 25.0)],
                         extra_expenses=[ExtraExpense(name="packaging", amount_egp=3, basis="per_meal"),
                                         ExtraExpense(name="gas", amount_egp=50, basis="fixed")])
    assert plan.meals == 30 and len(plan.menu) == 2
    assert plan.ingredient_cost_egp == round(sum(r.cost_egp for r in plan.menu), 2)
    assert plan.extras_egp == 140.0                     # 3 x 30 meals + 50 once, not 3 x 30 twice
    assert plan.total_cost_egp == round(plan.ingredient_cost_egp + 140.0, 2)
    assert plan.cost_per_meal_egp == round(plan.total_cost_egp / 30, 2)
    assert plan.priced_meals == 30
    assert plan.revenue_egp == 20 * 60.0 + 10 * 25.0
    assert plan.gross_profit_egp == round(plan.revenue_egp - plan.total_cost_egp, 2)
    assert plan.margin_pct == round(plan.gross_profit_egp / plan.revenue_egp * 100, 1)
    assert plan.cost_complete and plan.status in ("verified", "estimated")


def test_each_dish_has_its_own_cost_per_meal_and_margin(rice):
    plan = plan_business([(rice, 8, 50.0)])
    row = plan.menu[0]
    assert row.scale_factor == 2.0 and row.meals == 8
    assert row.cost_per_meal_egp == round(row.cost_egp / 8, 2)
    assert row.gross_profit_egp == round(row.revenue_egp - row.cost_egp, 2)


def test_target_margin_gives_a_suggested_price_per_dish(rice, salad):
    plan = plan_business([(rice, 10, None), (salad, 5, None)], target_margin_pct=30)
    for row in plan.menu:
        assert row.suggested_price_egp == min_price_for_margin(row.cost_per_meal_egp, 30)
        assert row.suggested_price_egp >= row.cost_per_meal_egp
        assert row.selling_price_per_meal_egp is None and row.revenue_egp is None
    assert plan.revenue_egp is None and plan.margin_pct is None
    assert plan.priced_meals == 0


def test_a_dish_without_a_price_makes_revenue_partial(rice, salad):
    plan = plan_business([(rice, 10, 60.0), (salad, 5, None)])
    assert plan.priced_meals == 10
    assert plan.revenue_egp == 600.0
    assert plan.gross_profit_egp is None and plan.margin_pct is None
    assert any("selling price" in n for n in plan.notes)


def test_unpriced_ingredient_never_becomes_profit():
    r = RecipeInput(name="Odd dish", servings=2, ingredients=[ing("zzz no such food", 100, "g")])
    plan = plan_business([(r, 4, 40.0)])
    assert plan.menu[0].cost_egp is None and plan.menu[0].cost_complete is False
    assert plan.total_cost_egp is None and plan.gross_profit_egp is None and plan.margin_pct is None
    assert plan.cost_complete is False
    assert any("no price" in n for n in plan.notes)


def test_unknown_servings_dish_is_listed_but_not_costed(rice):
    no_servings = rice.model_copy(update={"servings": None})
    plan = plan_business([(rice, 6, 55.0), (no_servings, 4, 55.0)])
    assert [r.recipe for r in plan.menu] == ["Rice and chicken", "Rice and chicken"]
    assert plan.menu[1].cost_egp is None and plan.menu[1].scale_factor is None
    assert plan.menu[1].notes and "servings" in plan.menu[1].notes[0]
    assert plan.cost_complete is False and plan.margin_pct is None
    assert plan.priced_meals == 10 and plan.revenue_egp == 550.0


def test_a_menu_needs_a_dish_and_valid_numbers(rice):
    with pytest.raises(ValueError):
        plan_business([])
    with pytest.raises(ValueError):
        plan_business([(rice, 4, None)], target_margin_pct=100)
    with pytest.raises(ValueError):
        plan_business([(rice, 4, None)], fixed_costs_egp=-1)
    with pytest.raises(ValueError):
        plan_business([(rice, 0, None)])


def test_shopping_list_covers_the_whole_menu(rice, salad):
    plan = plan_business([(rice, 8, None), (salad, 4, None)], stock={("rice", "g"): 500})
    assert plan.shopping is not None
    names = [i.name for i in plan.shopping.items]
    assert "rice" in names and "tomato" in names           # 800 g of rice scaled, 500 g in stock
    rice_item = next(i for i in plan.shopping.items if i.name == "rice")
    assert rice_item.to_buy == 300 and rice_item.unit == "g"


# ---------- break-even ----------
def test_break_even_rounds_up():
    be = break_even(1000, 50, 40)
    assert be.contribution_per_meal_egp == 10 and be.meals_needed == 100
    be = break_even(1000, 45, 40)
    assert be.meals_needed == math.ceil(1000 / 5)


def test_break_even_gives_no_number_when_the_price_does_not_cover_the_cost():
    be = break_even(1000, 40, 40)
    assert be.contribution_per_meal_egp == 0 and be.meals_needed is None and be.note
    be = break_even(1000, 30, 40)
    assert be.meals_needed is None and "never covered" in be.note


def test_break_even_with_no_fixed_costs_and_bad_input():
    assert break_even(0, 50, 40).meals_needed == 0
    with pytest.raises(ValueError):
        break_even(-5, 50, 40)
    with pytest.raises(ValueError):
        break_even(100, -1, 40)


def test_menu_break_even_uses_the_menu_average(rice, salad):
    plan = plan_business([(rice, 20, 60.0), (salad, 10, 25.0)], fixed_costs_egp=2000)
    avg_price = plan.revenue_egp / plan.meals
    avg_cost = plan.total_cost_egp / plan.meals
    assert plan.break_even.meals_needed == math.ceil(2000 / round(avg_price - avg_cost, 2))
    assert plan.break_even.meals_needed > 0


def test_no_fixed_costs_means_no_break_even_section(rice):
    assert plan_business([(rice, 10, 50.0)]).break_even is None


def test_break_even_is_not_guessed_when_the_cost_is_incomplete(rice, salad):
    plan = plan_business([(rice, 10, 50.0), (salad, 5, None)], fixed_costs_egp=1000)
    assert plan.break_even is not None and plan.break_even.meals_needed is None
    assert "priced" in plan.break_even.note


# ---------- API ----------
@pytest.fixture
def api():
    pytest.importorskip("fastapi")
    pytest.importorskip("httpx")
    from fastapi.testclient import TestClient
    from recipe_agent.api import create_app
    from recipe_agent.db import init_db, make_engine, make_session_factory

    class FakeMem:
        def get_exclusions(self, uid="default"):
            return []

    engine = make_engine("sqlite://")
    init_db(engine)
    app = create_app(answer_fn=lambda t, u: "x", session_factory=make_session_factory(engine),
                     memory=FakeMem(), api_key="", require_login=True, secret=b"s")
    return TestClient(app)


def auth(c, name="sara"):
    r = c.post("/auth/register", json={"email": f"{name}@example.com", "password": "correct-horse"})
    return {"Authorization": "Bearer " + r.json()["token"]}


def test_business_plan_endpoint_prices_a_menu(api):
    h = auth(api)
    rid = api.get("/recipes/by-name?q=كشري", headers=h).json()["recipes"][0]["recipe_id"]
    body = {"items": [{"recipe": {"recipe_id": rid}, "meals": 20, "selling_price_per_meal": 60},
                      {"recipe": {"name": "tomato salad", "servings": 2,
                                  "ingredients": [{"name": "tomato", "quantity": 500, "unit": "g"}]},
                       "meals": 10}],
            "target_margin_pct": 30, "fixed_costs_egp": 1500,
            "extra_expenses": [{"name": "packaging", "amount_egp": 2, "basis": "per_meal"}]}
    r = api.post("/business/plan", json=body, headers=h)
    assert r.status_code == 200, r.text
    out = r.json()
    assert out["meals"] == 30 and len(out["menu"]) == 2
    assert out["menu"][0]["recipe_id"] == rid and out["menu"][1]["asked_name"] == "tomato salad"
    assert out["extras_egp"] == 60.0                      # 2 per meal x 30 meals
    assert out["total_cost_egp"] == round(out["ingredient_cost_egp"] + 60.0, 2)
    assert out["priced_meals"] == 20 and out["margin_pct"] is None      # the salad has no price
    assert out["menu"][0]["suggested_price_egp"] >= out["menu"][0]["cost_per_meal_egp"]
    assert out["break_even"]["meals_needed"] is None or out["break_even"]["meals_needed"] > 0
    assert out["currency"] == "EGP"


def test_business_plan_needs_login_and_rejects_bad_input(api):
    assert api.post("/business/plan", json={"items": []}).status_code == 401
    assert api.post("/business/break-even", json={"fixed_costs_egp": 1, "selling_price_per_meal": 2,
                                                  "cost_per_meal_egp": 1}).status_code == 401
    h = auth(api)
    assert api.post("/business/plan", json={"items": []}, headers=h).status_code == 422
    assert api.post("/business/plan", json={"items": [{"recipe": {"recipe_id": "egy:nope"}, "meals": 4}]},
                    headers=h).status_code == 404
    assert api.post("/business/plan", json={"items": [{"recipe": {"name": "كشري"}, "meals": 0}]},
                    headers=h).status_code == 422
    r = api.post("/business/plan", json={"items": [{"recipe": {"name": "zzzz no such dish"}, "meals": 4}]}, headers=h)
    assert r.status_code in (404, 409) and "error" in r.json()


def test_business_break_even_endpoint(api):
    h = auth(api)
    r = api.post("/business/break-even", json={"fixed_costs_egp": 1000, "selling_price_per_meal": 50,
                                               "cost_per_meal_egp": 40}, headers=h)
    assert r.status_code == 200
    assert r.json()["meals_needed"] == 100 and r.json()["contribution_per_meal_egp"] == 10
    bad = api.post("/business/break-even", json={"fixed_costs_egp": 1000, "selling_price_per_meal": 40,
                                                 "cost_per_meal_egp": 40}, headers=h)
    assert bad.status_code == 200 and bad.json()["meals_needed"] is None and bad.json()["note"]
