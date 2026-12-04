"""The chat uses the meal-plan planner (Home users). Offline: fake LLM, in-memory DB, real Egyptian recipes."""
import pytest

from recipe_agent.db import init_db, make_engine, make_session_factory
from recipe_agent.multi.agents import MealPlanRequest, RouteDecision, keyword_route, keyword_topics
from recipe_agent.multi.supervisor import build_supervisor
from recipe_agent.multi.tools import ToolContext, build_registry


class Mem:
    def __init__(self, d=None):
        self.d = d or {}

    def get_exclusions(self, uid="default"):
        return list(self.d.get(uid, []))


class LLM:
    def __init__(self, **by):
        self.by, self.calls = by, []

    def __call__(self, schema, system, text):
        self.calls.append(schema.__name__)
        v = self.by.get(schema.__name__)
        if v is None:
            raise RuntimeError("503 UNAVAILABLE")
        return v


@pytest.fixture
def sf():
    e = make_engine("sqlite://")
    init_db(e)
    return make_session_factory(e)


def chat(text, req, sf, mem=None, router="keywords", route=None, **kw):
    llm = LLM(MealPlanRequest=req, **({"RouteDecision": route} if route else {}))
    g = build_supervisor(extract=llm, session_factory=sf, memory=mem or Mem(), router=router,
                         recipe_pipeline=lambda t, u: "RECIPES", **kw)
    return g.invoke({"text": text, "user_id": "u1"}), llm


def test_week_request_goes_to_the_planner_not_the_old_pipeline(sf):
    out, llm = chat("اعمليلي خطة أسبوع", MealPlanRequest(days=7), sf)
    assert [r.agent for r in out["results"]] == ["mealplan"]
    assert "RECIPES" not in out["answer"]
    assert out["answer"].count("- يوم") == 7 and "حوالي" in out["answer"]


def test_n_meals_have_price_range_label_and_total(sf):
    out, _ = chat("meal plan for 5 meals", MealPlanRequest(meals=5), sf)
    a = out["answer"]
    assert out["results"][0].data["meals"].__len__() == 5
    assert a.count("\n- ") == 5 and "about" in a and "Total:" in a
    assert any(w in a for w in ("market prices", "approximate prices", "rough estimate"))
    assert "approximate" in a


def test_saved_allergy_is_always_applied(sf):
    out, _ = chat("خطة وجبات 6", MealPlanRequest(meals=6), sf, mem=Mem({"u1": ["egg"]}))
    data = out["results"][0].data
    assert "egg" in data["applied_exclusions"]
    from recipe_agent import egypt_store
    entries = egypt_store.load_store()["entries"]
    for m in data["meals"]:
        assert not egypt_store.excluded(entries[m["recipe_id"]], ["egg"])


def test_allergy_in_the_message_is_added_by_code_even_if_the_llm_misses_it(sf):
    out, _ = chat("خطة وجبات 4 ومعنديش حساسية من... عندي حساسية من الفول السوداني", MealPlanRequest(meals=4), sf)
    assert any("peanut" in x for x in out["results"][0].data["applied_exclusions"])


def test_budget_verdict_is_reported(sf):
    out, _ = chat("meal plan 3 meals budget 20", MealPlanRequest(meals=3, budget_egp=20), sf)
    d = out["results"][0].data
    assert d["budget_status"] in ("within_budget", "might_exceed", "over_budget")
    assert "budget" in out["answer"].lower()


def test_missing_size_asks_instead_of_guessing(sf):
    out, _ = chat("خطة وجبات", MealPlanRequest(), sf)
    r = out["results"][0]
    assert r.needs_input and r.tool_calls == [] and "كام" in out["answer"]


def test_days_without_meals_per_day_says_it_assumed_lunch(sf):
    out, _ = chat("خطة اسبوع", MealPlanRequest(days=3), sf)
    assert "افترضت" in out["answer"]
    out2, _ = chat("خطة اسبوع", MealPlanRequest(days=2, meals_per_day=2), sf)
    assert "افترضت" not in out2["answer"] and out2["answer"].count("- يوم") == 4


def test_too_many_meals_for_the_recipes_returns_a_plan_with_a_suggestion(sf):
    out, _ = chat("meal plan", MealPlanRequest(meals=21, max_minutes=5), sf)
    r = out["results"][0]
    assert r.ok is False or "(repeat)" in out["answer"] or r.data["suggestions"]


def test_nothing_fits_says_so_plainly(sf):
    out, _ = chat("خطة وجبات", MealPlanRequest(meals=3, exclude=["chicken", "meat", "egg", "milk", "wheat", "fish", "soy", "nut", "sesame", "peanut", "shellfish", "dairy", "onion", "tomato", "rice", "oil", "salt"]), sf,
                  mem=Mem({"u1": ["milk", "egg", "wheat", "gluten", "nut", "peanut", "fish", "shellfish", "soy", "sesame", "onion", "garlic", "tomato", "rice", "oil", "salt"]}))
    r = out["results"][0]
    assert r.ok is False and not r.needs_input and "خطة" in out["answer"]


def test_same_request_same_plan_and_other_plan_changes_it(sf):
    a, _ = chat("خطة وجبات 5", MealPlanRequest(meals=5), sf, save_history=False)
    b, _ = chat("خطة وجبات 5", MealPlanRequest(meals=5), sf, save_history=False)
    c, _ = chat("غيري الخطة", MealPlanRequest(meals=5, other_plan=True), sf, save_history=False)
    ids = lambda o: [m["recipe_id"] for m in o["results"][0].data["meals"]]
    assert ids(a) == ids(b) and ids(a) != ids(c)


def test_the_planner_tool_is_registered_and_no_llm_runs_inside_it(sf):
    reg = build_registry(approval_tools=())
    assert "meal_plan" in reg.names()
    res = reg.call("meal_plan", {"meals": 3}, ToolContext(user_id="x", session_factory=sf, memory=Mem()), allowed={"meal_plan"})
    assert res.ok and len(res.data["meals"]) == 3 and res.data["price_label"] in ("market", "approx", "rough")


def test_routing_keywords():
    assert keyword_route("اعمليلي خطة وجبات للاسبوع").intents == ["mealplan"]
    assert keyword_route("what is my weekly meal plan").intents == ["mealplan"]
    assert keyword_route("3-day meal plan please").intents == ["mealplan"]
    assert keyword_route("اجهز 50 وجبة كشري").intents == ["business"]
    assert keyword_route("عندي فراخ وأرز").intents == ["recipes"]
    assert keyword_route("ميزانيتي 300 هل تكفي كشري").intents == ["budget"]
    assert keyword_topics("خطة وجبات بميزانية 400")[:2] == ["mealplan", "budget"]


def test_hybrid_router_uses_keywords_for_a_plan_and_the_llm_for_two_topics(sf):
    out, llm = chat("خطة وجبات 5", MealPlanRequest(meals=5), sf, router="hybrid")
    assert "RouteDecision" not in llm.calls and out["results"][0].agent == "mealplan"
    out, llm = chat("خطة وجبات بميزانية 400", MealPlanRequest(meals=5, budget_egp=400), sf, router="hybrid",
                    route=RouteDecision(intents=["mealplan"], language="ar"))
    assert "RouteDecision" in llm.calls and out["results"][0].agent == "mealplan"
