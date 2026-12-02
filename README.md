# Recipe Agent

An Arabic / English assistant that suggests recipes from the ingredients you have.
Built for the DEPI Generative & Agentic AI Development track.

Write something like *"عندي فراخ وأرز وثوم وعايزة أكلة تخلص في نص ساعة"* or
*"I have eggs, tomatoes and cheese. Under 20 minutes."* and get up to 3 recipes with
steps, time, servings, calories and protein per serving, what you already have, what is
missing, and a shopping list.

> **Not medical advice.** The allergy filter is a set of word lists plus checks, not a
> guarantee. Always read product labels. See [Known limitations](#known-limitations).

## What it does

- Finds recipes from your ingredients (semantic search over about 19.5k recipes, then
  ingredient matching and ranking by code).
- Understands Arabic (including Egyptian dialect) and English; the answer is written in your language.
- Respects allergies and avoided ingredients (milk, egg, peanut, tree nuts, wheat/gluten, soy,
  fish, shellfish, sesame, or any ingredient name).
- Suggests substitutions for missing ingredients, from a small hand-written table.
- Plans several meals at once (up to 5) with one combined shopping list.
- Can remember your allergies between conversations, only when you ask it to.
- Asks for ingredients when your message does not contain any.
- Works with a free Gemini API key, with a plain-text fallback answer when the model is unavailable.

## How it works

```mermaid
flowchart TD
    A["parse<br/>Intent agent (LLM)"] --> B["memory<br/>code"]
    B -->|no ingredients| C["clarify<br/>no extra LLM call"]
    B -->|several meals| D["plan<br/>shortlist by code + planner agent (LLM)"]
    B -->|one recipe| E["search<br/>vector search + matching + allergy filter"]
    E -->|fewer than 2 results, once| E
    E --> F["substitute<br/>LLM picks among allowed candidates"]
    D --> G["verify<br/>code re-checks allergies"]
    F --> G
    G --> H["respond<br/>Response agent (LLM)<br/>plain answer if it fails"]
    H --> I["check<br/>code scans the answer"]
```

The LLM (Gemini) is used only where language understanding or writing is needed.
Searching, matching, ranking and allergy filtering are plain Python, so an allergy never
depends on what the model remembers. Whatever the LLM returns is validated by code:
substitutions and meal plans must come from candidate lists built by code, and anything else is dropped.

| Step | Done by | Notes |
|---|---|---|
| parse | LLM (structured output) | ingredients (English), exclusions, time limit, language, number of meals, remember/forget flags, optional clarifying question |
| memory | code | saves / clears / applies allergies, stored in a local JSON file |
| search | code | Chroma vector search, ingredient matching, allergy filter; widens the search once if fewer than 2 recipes are found (allergies are never relaxed) |
| plan | code + LLM | code builds a shortlist of 12; the LLM picks and orders; code drops invented or repeated picks |
| substitute | code + LLM | candidates come from a small table and are filtered by allergies; the LLM chooses; code validates |
| verify | code | re-checks the final recipes and substitutes against the allergies |
| respond | LLM | writes the answer; if the call fails, a plain answer is built from the data (steps stay in English) |
| check | code | scans the written answer for allergen words (English) and compares calories / minutes with the data |

A normal question uses about 2 to 3 LLM calls (parse, substitutions if any, answer). A clarifying
question uses 1.

### Data

Recipes come from the Kaggle dataset
[Food.com - Recipes and Reviews](https://www.kaggle.com/datasets/irkaal/foodcom-recipes-and-reviews)
(license shown on its page: CC0). `src/recipe_agent/ingest.py` prepares it:

- keeps recipes with at least 3 reviews and a rating of at least 4.0 (111,877 recipes);
- drops recipes whose ingredient list is shorter than their quantity list (49,731), because the
  list is incomplete (for example a chicken recipe without chicken);
- drops recipes with missing calories, servings, ingredients or steps, and duplicate names;
- decodes HTML entities, converts ISO durations to minutes, removes the quantities column
  (the dataset stores quantities without units);
- result: **19,554 recipes**.

Each recipe is embedded from its name, category, ingredient names and tags (not its steps) with
`paraphrase-multilingual-MiniLM-L12-v2` and stored in Chroma (cosine similarity).
Recipes are then ranked by: how many of your ingredients they use, fewest missing items,
coverage, and semantic distance.

The generated files (`data/processed/` and `chroma_db/`) are not committed; the steps below build them.

## Setup

We ran the whole setup from scratch on a fresh **Google Colab runtime (CPU, Python 3.13)** with the exact
versions in `requirements.txt`: install, download and clean the data, build the index, serve the saved
example answers, and launch the chat UI. We did not test any other environment.
The first install is large because `sentence-transformers` brings `torch`.

You need a Gemini API key from [Google AI Studio](https://aistudio.google.com/). Use your own key:
the free tier has small daily and per-minute limits (see below). Without a key, only the saved
example answers work.

### Google Colab

The notebook `notebooks/run_in_colab.ipynb` contains the same steps as below.

1. Add your key in Colab: the key icon, then a secret named `GOOGLE_API_KEY`, with notebook access on.
2. Run these cells in order. If Colab asks you to restart the session after the install, restart and
   continue from the second cell.

```python
!git clone https://github.com/Mennaali30/recipe-agent.git
%cd recipe-agent
%pip install -q -r requirements.txt
```

```python
# Build the data and the index (once per session, unless you back them up)
import sys, kagglehub
sys.path.insert(0, "/content/recipe-agent/src")
from recipe_agent.ingest import run
from recipe_agent.retriever import build_index

path = kagglehub.dataset_download("irkaal/foodcom-recipes-and-reviews")
run(raw_dir=path)          # writes data/processed/recipes.parquet (about 19.5k recipes)
print(build_index())       # writes chroma_db/ (takes a few minutes on CPU)
```

If Kaggle asks you to log in, download `recipes.parquet` from the dataset page and pass its folder to `run(raw_dir=...)`.

Colab erases its disk when the session ends. To avoid rebuilding, copy `data/processed/recipes.parquet`
and a zip of `chroma_db/` to Google Drive and restore them in the next session.

```python
import os
from google.colab import userdata

os.environ["GOOGLE_API_KEY"] = userdata.get("GOOGLE_API_KEY")
os.environ["LLM_PROVIDER"] = "gemini"
os.environ["GEMINI_MODEL"] = "gemini-3.6-flash"
os.environ["GEMINI_FALLBACK_MODELS"] = "gemini-3.8-flash"
# Model names change over time: check the models page in Google AI Studio.

from recipe_agent import graph
print(graph.answer("عندي فراخ وأرز وثوم وعايزة أكلة تخلص في نص ساعة"))
```

Chat UI (Gradio):

```python
sys.path.insert(0, "/content/recipe-agent/app")
import gradio_app
gradio_app.demo.launch(share=True)
```

`share=True` creates a public link with no login. Everyone who has it uses your API quota and
shares the same saved allergies, so do not post it.

### Local machine (not tested)

```bash
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                   # then put your key and model names in .env
python -c "import kagglehub; print(kagglehub.dataset_download('irkaal/foodcom-recipes-and-reviews'))"
python src/recipe_agent/ingest.py --raw-dir <folder printed above>
python -c "import sys; sys.path.insert(0, 'src'); from recipe_agent.retriever import build_index; print(build_index())"
python app/gradio_app.py
```

### Environment variables

| Variable | Meaning |
|---|---|
| `LLM_PROVIDER` | `gemini` (the only provider implemented) |
| `GOOGLE_API_KEY` | your Gemini API key |
| `GEMINI_MODEL` | primary model code |
| `GEMINI_FALLBACK_MODELS` | comma separated models tried in order when the primary one fails (quota, overload, timeout) |
| `RECIPE_MEMORY_PATH` | optional: where saved allergies are stored (default `data/memory/profiles.json`) |
| `RECIPE_CACHE_PATH` | optional: where cached answers are stored (default `data/cache/answers.json`) |

### Free-tier limits and the cache

On our account the free tier allowed 20 requests per day per model and 5 per minute, which is only
about 7 questions per day per model. Limits change, check yours in Google AI Studio. To reduce the
impact:

- an identical request (ignoring case, spaces and trailing punctuation, with the same saved
  allergies) is answered from a cache with no LLM call;
- `examples/answers_cache.json` ships saved answers for the example questions of the chat UI, so
  those three examples work instantly and without quota;
- if the model fails while writing the answer, you still get the recipes as a plain answer.

Understanding the request always needs the model, so a brand new question cannot be answered
when the quota is exhausted (we hit this in the chat UI).

## Project structure

```
src/recipe_agent/
  config.py      LLM selection and fallback chain
  schemas.py     Pydantic models (request, substitution plan, meal plan)
  ingest.py      dataset cleaning
  retriever.py   Chroma index and semantic search
  tools.py       ingredient matching, allergy filter, substitutions, ranking
  agents.py      intent, substitution, meal planner and response agents
  graph.py       LangGraph workflow
  memory.py      saved allergies (JSON file)
  verifier.py    allergy re-check, answer check, plain fallback answer
  cache.py       answer cache
  evaluation.py  evaluation code
  services/      Phase 4: deterministic services (units, pantry, cost, shopping, production, budget)
  db/            Phase 4: SQLAlchemy models and engine (SQLite by default)
app/gradio_app.py                chat UI
notebooks/run_in_colab.ipynb     the Colab steps above
examples/answers_cache.json      saved answers for the UI examples
```

### International recipe index (optional)

`chroma_db/` and `data/processed/` are in `.gitignore`: they are large and are built from the Kaggle dataset, so every machine builds its own. Without them the API still works with the Egyptian recipes only (`/recipes/search` answers `"international_available": false`). Run these from the repo root, with the requirements installed:

1. `python -c "import kagglehub; print(kagglehub.dataset_download('irkaal/foodcom-recipes-and-reviews'))"` (may ask for a Kaggle login; prints a folder).
2. `python src/recipe_agent/ingest.py --raw-dir <that folder>` writes `data/processed/recipes.parquet` (about 19.5k recipes).
3. `python -c "import sys; sys.path.insert(0,'src'); from recipe_agent.retriever import build_index; print(build_index())"` writes `chroma_db/`. The first run downloads the embedding model (and torch); on CPU it takes minutes (not measured on every machine). No Gemini key is needed for these steps.

To share one index, zip `chroma_db/` and `data/processed/recipes.parquet` and unzip them in the same place on the other machine.

## Phase 4: deterministic services (no LLM, no network)

The numbers layer that the agents will call later. Everything here is plain Python: costs, quantities, stock, profit. An LLM never does the arithmetic.

- `services/units.py`: unit conversions (g, kg, ml, l, tbsp, tsp, cup, piece, clove, head, can, pinch; Arabic amount text too). Household units use the ingredient's row in the price map (grams per cup, per piece, density), so a cup of rice and a cup of flour differ. Reuses `egypt_parse` and `egypt_cost`.
- `services/costing.py`: recipe cost and cost per serving, plus extra expenses (packaging, gas...). For the 150 curated recipes it gives the same numbers as `egypt_cost` (tested).
- `services/pantry.py` + `db/`: per-user pantry with SQLAlchemy. Add, use, adjust, discard, expiry, low stock, and a transaction log. SQLite by default (`sqlite:///matbakhak.db`); set `RECIPE_AGENT_DB_URL` for PostgreSQL (for example `postgresql+psycopg://user:pass@host/db`, plus `pip install "psycopg[binary]"`).
- `services/shopping.py`: merges duplicate ingredients, subtracts the pantry, groups by category, estimates the total.
- `services/production.py`: N meals of a recipe: scaling, missing quantities, cost per meal, revenue, gross profit and margin when a selling price is given.
- `services/budget.py`: budget check for a list of recipes (optionally only what is not in the pantry).

Rules the code follows:

- Every quantity and price is `verified` (exact metric quantity, or a sourced WFP / current web price), `estimated` (household unit, density, or a rough placeholder price) or `unknown`.
- A price that is not in the price map stays `None`. It is never guessed. Totals then cover the priced lines only and say `complete = False`.
- Profit and margin are only given when the whole cost is known (otherwise they would look better than they are). The budget check says `cannot_tell` when prices are missing, and `over_budget` only when the known part already exceeds the budget.
- A recipe without servings cannot be scaled or costed per serving.
- Unit mismatches are not forced: pantry stock in grams is not subtracted from a need counted in pieces; the item says so.

```python
from recipe_agent.db import init_db, make_engine, make_session_factory
from recipe_agent.services import PantryService, plan_production, recipe_from_fifi, ExtraExpense
from recipe_agent.egypt_store import load_store

engine = make_engine(); init_db(engine)
pantry = PantryService(make_session_factory(engine)())
pantry.add_item("waad", "أرز", 1, "kg")
recipe = recipe_from_fifi(next(iter(load_store()["entries"].values())),
                          extra_expenses=[ExtraExpense(name="box", amount_egp=2, basis="per_meal")])
plan = plan_production(recipe, 20, selling_price_per_meal=70, stock=pantry.stock_map("waad"))
print(plan.cost_per_meal_egp, plan.margin_pct, plan.shopping.estimated_total_egp)
```

More detail: `docs/phase4-services.md`. Tests: `python -m pytest -q` (offline).

## Evaluation

Measured during development with `src/recipe_agent/evaluation.py`. The test sets are small and written
by us, so read them as indications, not proof.

**Retrieval (20 ingredient sets, no LLM involved)**

| Measure | Result |
|---|---|
| at least 2 recipes returned | 95% |
| main ingredient in the first recipe | 90% |
| share of your ingredients used (average) | 89.9% |
| cases with a recipe that uses all your ingredients | 80% |
| time limit respected | 100% |

Known cases: tuna and rice in under 25 minutes returns nothing (the dataset has no such recipe), and
bread, egg and cheese returns egg and cheese recipes without the bread.

**Allergy filter audit (5,000 recipes, no LLM involved).** A second, wider word list is searched with a
different method (regex on the raw text) and compared with the filter.

| Allergen | recipes flagged by the audit | missed by the filter |
|---|---|---|
| milk | 3,417 | 0 |
| egg | 1,408 | 0 |
| peanut | 105 | 0 |
| tree nuts | 598 | 0 |
| wheat / gluten | 2,268 | 0 |
| soy | 240 | 0 |
| fish | 342 | 0 |
| shellfish | 159 | 0 |
| sesame | 73 | 0 |

The first run found misses (for example Worcestershire sauce, which contains anchovies, in 34% of the
fish recipes) and the filter lists were extended. **Both lists are ours and now overlap, so zero misses
means the filter implements our lists, not that every allergen source is covered.**
Hidden sources that are in neither list (for example chocolate that may contain milk) are not measured.
Canned soup used as an ingredient is caught by a heuristic: on the same sample it removed 9 of 1,583 recipes that
pass the milk filter (0.6%), and some of those may be false alarms.

**Intent agent (18 messages, uses the LLM).** All 18 calls succeeded and all 18 were fully correct
(ingredients, exclusions, time limit, language), including the two messages without ingredients, which
correctly returned empty lists. Run on the current prompt, with `gemini-3.6-flash` for the first 9 messages
and `gemini-3.8-flash` for the other 9. The 18 messages only check the original fields: the newer fields
(meals, remember, forget) are covered only by the end-to-end runs below.

We also ran a handful of real end-to-end questions with Gemini: a single recipe, allergies, substitutions,
a 3-day plan, saving and clearing allergies, and a message that is not about cooking (a weather question),
which got a question asking for ingredients. That is not a benchmark.

To re-run:

```python
from recipe_agent import evaluation as ev
df = ev.eval_retrieval();                 print(ev.summarize_retrieval(df))
df_all, leaks = ev.eval_allergy_audit();  print(df_all)
df_int = ev.eval_intent()                 # about 18 LLM calls, waits 13 s between calls for the free tier
```

## Known limitations

- **No quantities.** The dataset stores ingredient quantities without units, so the app does not show a
  quantities list. Quantities appear only inside the recipe steps. The meal planner cannot tell whether
  what you have is enough for several meals.
- **Ingredient lists can be incomplete or wrong.** We drop recipes whose list is shorter than their
  quantity list, but cannot detect every case. We saw a recipe where broccoli from the title was missing
  from the list, so "missing ingredients" can be wrong.
- **Allergy filter.** Word lists with allergen families (milk also removes cheese, butter, cream...),
  plus a scan of the recipe steps and a canned-soup heuristic. It is conservative (coconut milk is also
  excluded for a milk allergy), it misses sources that are not in the lists, and the check on the written answer
  looks only for English words. It is not a safety guarantee.
- **Recipes are user submitted.** Food.com recipes are not reviewed (we saw an unusual dishwasher-salmon
  recipe). Times and nutrition values are the dataset's, are approximate, and some look odd. We treat
  nutrition values as per serving, which we did not confirm in the dataset documentation.
- **Translation by the LLM can be wrong.** We saw misspelled words and awkward phrases, including in the
  saved example answers, which we read once but may still contain slips. In the plain fallback answer the
  steps stay in English.
- **Matching is word based.** "Sweet potato" matches "potato", and "butter" can match "peanut butter".
- **Substitutions** come from a table of about 25 ingredients that was written by hand and not tested
  in real cooking. Ingredients not in the table get no substitute.
- **Off-topic messages** are not refused explicitly: the assistant asks which ingredients you have
  (we tried one weather question).
- **Saved allergies** are stored in a local JSON file. The chat UI has no login, so everyone who opens a
  public link shares one profile.
- **Not an autonomous agent.** The workflow is fixed in code. The LLM decides when to ask a question, which
  substitutes or meals to pick, and whether to save allergies, but it does not choose tools freely.
- **Tested only on Google Colab with Python 3.13.**

## Ideas for whoever continues

- extend the intent evaluation with the newer fields (meals, remember, forget);
- more saved example answers (read each one before committing, translations can have mistakes);
- another LLM provider in `config.py` for a separate quota;
- a dataset with ingredient quantities and units;
- a login or per-session id for the chat UI.

## Matbakhak AI backend: run, API, tests, status

The app also has a FastAPI backend (login, pantry, recipes, cost, shopping, budget, meal plans, Business Mode, chat) for a UI to call.
Full API reference: `docs/api.md`. Interactive docs when it runs: `/docs`.

Run (needs `pip install -r requirements.txt`):

```bash
export RECIPE_REQUIRE_LOGIN=1
export RECIPE_AUTH_SECRET=change-me        # tokens survive restarts only if this is set
export RECIPE_DEV_MAIL=1                   # development: reset/verify links are returned, not emailed
python -m uvicorn recipe_agent.api:get_app --factory --app-dir src --port 8000
```

On Windows PowerShell use `$env:RECIPE_REQUIRE_LOGIN="1"` instead of `export`.
Real emails: set `RECIPE_SMTP_HOST`, `RECIPE_SMTP_PORT`, `RECIPE_SMTP_USER`, `RECIPE_SMTP_PASSWORD`, `RECIPE_SMTP_FROM`, `RECIPE_APP_URL` (see `docs/api.md`). Never commit them.
`/chat` needs `GOOGLE_API_KEY`; every other endpoint works without it.

Tests (offline, no network, no Gemini): `python -m pytest -q`. The full run takes a few minutes (499 tests at the time of writing).

Done:
- Accounts by email and password, password reset, optional email confirmation.
- Pantry, recipe search and detail, cost, unit conversion, shopping list, budget check.
- Meal plans with budget, allergies, replan and suggestions when recipes are short.
- Business Mode: production plan, menu pricing with margin and suggested price, break-even.
- The chat answers meal-plan requests with the planner (same plans as `/meal-plans`).
- One error format: `{"error": {"code", "message"}}`.

Not done yet:
- Saved shopping lists and saved Business menus.
- Recipe filters (cheap, healthy, diet).
- PostgreSQL, a real SMTP provider and live Gemini were not tested by us. The server was started with real uvicorn and the main endpoints answered (and the UI developer ran a full flow against it).
- 44 ingredient lines have no price and 36 price groups are estimates; prices are shown as ranges with a label.
- The UI.

## License

See the `LICENSE` file.

## ملخص بالعربي

مساعد وصفات بالعربي والإنجليزي: بتكتبي المكونات اللي عندك (ويمكن وقت أو حساسية) فيرجعلك حتى 3 وصفات
بالخطوات والسعرات والمكونات الناقصة وقايمة تسوق، أو خطة وجبات لحد 5 أيام. البحث والمطابقة وفلتر الحساسية
بالكود، وGemini بيفهم الطلب ويكتب الرد بس.

للتشغيل على Colab: نفّذي خلايا قسم Setup بالترتيب (أو افتحي `notebooks/run_in_colab.ipynb`)، وحطي مفتاح
Gemini بتاعك في Colab Secrets باسم `GOOGLE_API_KEY`. الكوتا المجانية صغيرة، فكل واحد يستخدم مفتاحه.

أهم الحدود: الداتا من غير كميات ووحدات، وقوايم المكونات ممكن تبقى ناقصة، وفلتر الحساسية مش ضمان،
فراجعي ملصقات المنتجات دايماً. التفاصيل في قسم Known limitations.

## Phase 2: Egyptian data and EGP costs

- `data/egypt/ingredient_price_map.csv`: EGP per kg per ingredient group (Arabic keywords). `price_source` is `wfp`, `current_web` (URL and date in the row) or `estimated` (rough placeholder, not sourced). Notes: `data/egypt/DATA_NOTES.txt`.
- `src/recipe_agent/egypt_parse.py`: Arabic quantity to grams, time text to minutes, ingredient to price row.
- `src/recipe_agent/egypt_cost.py`: `estimate_recipe_cost`, `format_cost`, `within_minutes`. Costs are always approximate. fifi's own `estimate.cost` is never used.
- `scripts/fetch_fifi.py`: downloads the Egyptian recipes (collection != "world") from fifi.cooking. Credit fifi.cooking; the recipe text license is not stated, so ask the maintainers before any public release.
- Tests: `pytest -q` (offline).

## Phase 3: Egyptian recipes inside the app

- `data/egypt/recipes/` + `data/egypt/curated.json`: 150 curated Egyptian recipes from fifi.cooking, 25 in each of 6 buckets (chicken, meat, soups, mahshi, breakfast, street food). Chosen with the cost pipeline: price coverage >= 0.6, known time, no near-duplicate titles; iconic dishes (koshari, molokhia, tameya, foul) added by hand. Files are trimmed to the fields the app uses (`scripts/curate_egypt.py` reproduces the set, needs internet).
- `src/recipe_agent/egypt_store.py`: loads the set, matches the user's ingredients (English or Arabic) through the price-map ingredient groups plus name matching, and returns recipes in the same shape as the English index, merged in `tools.find_recipes`.
- Allergy filter works on the Arabic data: word scans (Arabic + English fields) AND fifi's own allergen flags (`allergens.contains`, gluten/lactose status) as a cross-check; either one excludes. The verifier re-checks Egyptian recipes the same way.
- The under-N-minutes filter uses the parsed prep+cook time; recipes with unknown time never match a time limit.
- The answer shows the approximate EGP cost with its price kind (`cost_text`, from `egypt_cost.format_cost`); the response agent is told to copy it verbatim and `graph.respond_node` appends any cost line the writer dropped.
- Egyptian steps are Arabic; English steps are used when the data has them (rare), otherwise the writer translates.
- Parser fixes found while spot-checking costs: a bare count of whole chicken (دجاجة/فرخة) now counts whole birds (was priced as 250 g pieces), اثنان/واحد and Persian پ cups parse, مليلتر is no longer read as litres, and minced poultry/shrimp is no longer priced as minced beef.
- No new dependencies; no internet needed at runtime (data ships in the repo). Tests: `pytest -q` (offline).
