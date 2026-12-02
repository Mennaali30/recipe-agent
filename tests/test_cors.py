"""CORS comes only from RECIPE_CORS_ORIGINS / cors_origins. Offline."""
import pytest

pytest.importorskip("fastapi")
from fastapi.testclient import TestClient

from recipe_agent.api import create_app
from recipe_agent.db import init_db, make_engine, make_session_factory


def client(monkeypatch, env=None, **kw):
    monkeypatch.delenv("RECIPE_CORS_ORIGINS", raising=False)
    if env is not None:
        monkeypatch.setenv("RECIPE_CORS_ORIGINS", env)
    e = make_engine("sqlite://")
    init_db(e)
    return TestClient(create_app(answer_fn=lambda t, u: "x", session_factory=make_session_factory(e), api_key="", **kw))


def preflight(c, origin):
    return c.options("/pantry", headers={"Origin": origin, "Access-Control-Request-Method": "GET",
                                         "Access-Control-Request-Headers": "authorization"})


def test_no_env_means_no_cors_headers(monkeypatch):
    r = preflight(client(monkeypatch), "http://localhost:5173")
    assert "access-control-allow-origin" not in r.headers


def test_listed_origin_is_allowed_and_others_are_not(monkeypatch):
    c = client(monkeypatch, env="http://localhost:5173, https://app.example.com")
    ok = preflight(c, "https://app.example.com")
    assert ok.status_code == 200 and ok.headers["access-control-allow-origin"] == "https://app.example.com"
    assert "authorization" in ok.headers["access-control-allow-headers"].lower()
    assert "access-control-allow-origin" not in preflight(c, "http://evil.example").headers


def test_star_and_argument_and_normal_calls_still_work(monkeypatch):
    c = client(monkeypatch, cors_origins=["*"])
    assert preflight(c, "http://x.example").headers["access-control-allow-origin"] == "*"
    r = c.get("/health", headers={"Origin": "http://x.example"})
    assert r.status_code == 200 and r.headers["access-control-allow-origin"] == "*"
