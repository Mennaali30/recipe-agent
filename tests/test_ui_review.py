"""Fixes from the UI review: low-stock units, piece counts, chat not configured, error codes, response models."""
import pytest

pytest.importorskip("fastapi")
from fastapi.testclient import TestClient

from recipe_agent.api import create_app
from recipe_agent.db import init_db, make_engine, make_session_factory
from recipe_agent.services import PantryService


class Mem:
    def get_exclusions(self, uid="default"):
        return []


@pytest.fixture
def c():
    e = make_engine("sqlite://")
    init_db(e)
    app = create_app(session_factory=make_session_factory(e), memory=Mem(), api_key="", require_login=True, secret=b"s")
    return TestClient(app)


def hdr(c, name="ui"):
    r = c.post("/auth/register", json={"email": f"{name}@example.com", "password": "correct-horse"})
    return {"Authorization": "Bearer " + r.json()["token"]}


# ---------- low-stock limit is converted like the quantity ----------
def test_low_stock_limit_in_pieces_is_converted_and_eggs_show_up(c):
    h = hdr(c)
    r = c.post("/pantry/items", json={"items": [{"name": "eggs", "quantity": 4, "unit": "piece", "low_stock_threshold": 6}]}, headers=h)
    row = r.json()[0]
    assert row["unit"] == "g" and row["quantity"] == 220 and row["low_stock_threshold"] == 330
    assert [x["name"] for x in c.get("/pantry/low-stock", headers=h).json()] == ["eggs"]
    # more eggs than the limit: no longer low
    c.post("/pantry/items", json={"items": [{"name": "eggs", "quantity": 10, "unit": "piece"}]}, headers=h)
    assert c.get("/pantry/low-stock", headers=h).json() == []


def test_low_stock_limit_in_kg_and_zero_and_negative(c):
    h = hdr(c)
    r = c.post("/pantry/items", json={"items": [{"name": "rice", "quantity": 2, "unit": "kg", "low_stock_threshold": 3}]}, headers=h)
    assert r.json()[0]["low_stock_threshold"] == 3000
    assert [x["name"] for x in c.get("/pantry/low-stock", headers=h).json()] == ["rice"]
    r = c.post("/pantry/items", json={"items": [{"name": "sugar", "quantity": 1, "unit": "kg", "low_stock_threshold": 0}]}, headers=h)
    assert r.json()[0]["low_stock_threshold"] == 0
    assert c.post("/pantry/items", json={"items": [{"name": "salt", "quantity": 1, "unit": "kg", "low_stock_threshold": -1}]}, headers=h).status_code == 422


def test_countable_items_return_an_approximate_piece_count(c):
    h = hdr(c)
    c.post("/pantry/items", json={"items": [{"name": "eggs", "quantity": 4, "unit": "piece"}, {"name": "rice", "quantity": 1, "unit": "kg"}]}, headers=h)
    rows = {x["name"]: x for x in c.get("/pantry", headers=h).json()}
    assert rows["eggs"]["approx_count"] == 4.0 and rows["eggs"]["count_unit"] == "piece"
    assert rows["rice"]["approx_count"] is None and rows["rice"]["count_unit"] is None


def test_service_converts_the_limit_too():
    e = make_engine("sqlite://")
    init_db(e)
    with make_session_factory(e)() as s:
        v = PantryService(s).add_item("u", "rice", 500, "g", low_stock_threshold=1000)
        assert v.low_stock_threshold == 1000
        v = PantryService(s).add_item("u2", "rice", 500, "g", low_stock_threshold=2, ) 
        assert v.low_stock_threshold == 2


# ---------- chat when the model is not set up ----------
def test_chat_without_a_model_is_a_503_with_its_own_code(c, monkeypatch):
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_MODEL", raising=False)
    h = hdr(c)
    r = c.post("/chat", json={"message": "hi"}, headers=h)
    assert r.status_code == 503 and r.json()["error"]["code"] == "llm_not_configured"


def test_chat_with_a_fake_answer_function_still_works():
    e = make_engine("sqlite://")
    init_db(e)
    app = create_app(answer_fn=lambda t, u: "ok", session_factory=make_session_factory(e), memory=Mem(), api_key="")
    assert TestClient(app).post("/chat", json={"message": "x"}).json()["answer"] == "ok"


# ---------- specific error codes ----------
def test_error_codes_for_stock_ambiguous_and_unit(c):
    h = hdr(c)
    r = c.post("/pantry/use", json={"items": [{"name": "rice", "quantity": 5, "unit": "kg"}]}, headers=h)
    assert r.status_code == 409 and r.json()["error"]["code"] == "insufficient_stock"
    r = c.post("/convert", json={"quantity": 1, "unit": "parsec", "ingredient": "rice"}, headers=h)
    assert r.status_code == 422 and r.json()["error"]["code"] == "unit"
    r = c.post("/cost", json={"recipe": {"name": "فراخ"}}, headers=h)
    if r.status_code == 409:
        assert r.json()["error"]["code"] == "ambiguous" and r.json()["error"]["candidates"]
    r = c.post("/cost", json={"recipe": {"name": "zzzz no such dish"}}, headers=h)
    assert r.status_code == 404 and r.json()["error"]["code"] == "not_found"


# ---------- response models ----------
def test_openapi_declares_the_main_responses(c):
    spec = c.get("/openapi.json").json()
    declared = 0
    for path, item in spec["paths"].items():
        for method, op in item.items():
            ok = op["responses"].get("200", {}).get("content", {}).get("application/json", {}).get("schema", {})
            if ok and ok != {}:
                declared += 1
    assert declared >= 22
    for path, method in (("/pantry", "get"), ("/recipes/search", "get"), ("/meal-plans", "post"),
                         ("/users/{user_id}/profile", "get"), ("/auth/me", "get"), ("/users/{user_id}/history", "get"),
                         ("/business/plan", "post"), ("/cost", "post")):
        schema = spec["paths"][path][method]["responses"]["200"]["content"]["application/json"]["schema"]
        assert schema.get("$ref") or schema.get("items") or schema.get("type"), (path, schema)


def test_responses_keep_every_field_after_the_models(c):
    h = hdr(c)
    plan = c.post("/meal-plans", json={"meals": 3}, headers=h).json()
    assert {"meals", "repeats", "suggestions", "total_low_egp", "total_high_egp", "budget_status", "shopping", "applied_exclusions"} <= set(plan)
    assert {"recipe_id", "name", "category", "total_minutes", "cost_low_egp", "price_complete", "unpriced"} <= set(plan["meals"][0])
    rid = plan["meals"][0]["recipe_id"]
    d = c.get(f"/recipes/{rid}", headers=h).json()
    assert {"ingredients", "steps", "nutrition", "cost_text", "cost"} <= set(d)
    s = c.get("/recipes/search?ingredients=rice", headers=h).json()
    assert s["recipes"] and {"applied_exclusions", "international_available"} <= set(s)
    assert {"exists", "mode", "allergies"} <= set(c.get(f"/users/{c.get('/auth/me', headers=h).json()['user_id']}/profile", headers=h).json())
