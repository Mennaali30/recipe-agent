# Matbakhak AI: HTTP API (version 1)

Run: `uvicorn recipe_agent.api:get_app --factory --port 8000`. Interactive docs: `/docs` (Swagger) and `/openapi.json`.
JSON in, JSON out. Money is EGP. Every number comes from code and data, never from the language model; only `POST /chat` uses Gemini.

## Setup flags (environment)
| Variable | Meaning |
|---|---|
| `RECIPE_REQUIRE_LOGIN=1` | `/chat`, `/pantry...`, `/recipes...`, `/users/...` and the other feature endpoints need a login. Use this for the UI. |
| `RECIPE_AUTH_SECRET` | Secret that signs login tokens. Set it, or every token stops working when the server restarts. |
| `RECIPE_API_KEY` | Optional. If set, every call except `/health` also needs the header `X-API-Key`. |
| `RECIPE_APPROVAL_TOOLS` | Which chat actions ask "yes/no" first. Default `pantry_discard,pantry_adjust,profile_clear`; `none` turns it off. |
| `RECIPE_AGENT_DB_URL` | Database URL (SQLite by default). |
| `RECIPE_CORS_ORIGINS` | Comma separated origins the browser UI may call from, e.g. `http://localhost:5173,https://app.example.com`. Empty (default) = no CORS headers. `*` allows any origin (fine for development; the app uses a Bearer header, not cookies). |
| `RECIPE_DEV_MAIL=1` | Development: reset/verify links come back in the response as `dev_link` instead of only being emailed. |
| `GOOGLE_API_KEY` | Needed only by `POST /chat` and the English recipe search. |

## Login (email + password) FROZEN
`POST /auth/register` `{"email": "sara@example.com", "password": "..."}` and `POST /auth/login` `{"email": "...", "password": "..."}` return
`{"token": "...", "user_id": "u_1a2b3c4d5e6f", "email": "sara@example.com", "verified": false, "verification_required": false, "dev_link": null}`.
Email is stored lower case. Password: 8-128 characters. 5 wrong passwords lock that email for 5 minutes (429 `locked`).
Send the token on every other call: `Authorization: Bearer <token>`. It lasts 7 days; the app logs out by forgetting it.
`user_id` is an opaque id: use it in `/users/{user_id}/...` (or call `GET /auth/me`, which returns `{"user_id","email","verified"}`).
With login required, the user is always the token's user. A request for another user's id gets 403.
`POST /auth/password` takes `{"old_password","new_password"}` (logged in).
Old username accounts still log in: put the username in the `email` field.

### Forgot password
1. `POST /auth/forgot` `{"email"}` -> always `{"sent": true}` (it never says whether the email has an account). The mail holds a link `<RECIPE_APP_URL>/reset-password?token=...` valid 30 minutes. One mail per minute per email.
2. The UI page reads `token` from the link and calls `POST /auth/reset` `{"token", "new_password"}` -> `{"reset": true}`. The link works once. A too-short password gives 422 `bad_password` and the link stays valid. After a reset the person logs in again.

### Confirm email (optional)
Register sends a confirmation mail with `<RECIPE_APP_URL>/verify-email?token=...` (valid 24 hours). The page calls `POST /auth/verify` `{"token"}` -> `{"verified": true}`. `POST /auth/resend` `{"email"}` sends it again (same answer for any email).
By default the person can use the app without confirming (`verified` is false). If the server runs with `RECIPE_REQUIRE_VERIFIED=1`, register returns `"token": null` with `"verification_required": true`, and login gives 403 `email_not_verified` until the link is used.

### Mail setup
Default: nothing is sent, the mail text is written to the server log. With `RECIPE_DEV_MAIL=1` the links are also returned as `dev_link` (register, forgot, resend) so the UI can be tested without mail. Never turn it on in production.
Real sending: set `RECIPE_SMTP_HOST`, `RECIPE_SMTP_PORT` (587), `RECIPE_SMTP_USER`, `RECIPE_SMTP_PASSWORD`, `RECIPE_SMTP_FROM`, and `RECIPE_APP_URL` (the UI's address). `RECIPE_SMTP_SSL=1` for port 465. Keep these out of git.

## Errors (always this shape)
```json
{"error": {"code": "invalid_request", "message": "the request is not valid", "fields": [{"field": "items", "message": "..."}]}}
```
| HTTP | code | When |
|---|---|---|
| 401 | unauthorized / invalid_credentials | no token, bad or expired token, missing API key / wrong email or password |
| 403 | forbidden | another user's data |
| 404 | not_found | unknown recipe or nothing pending |
| 409 | conflict / taken | `taken` = email already registered; `conflict` = not enough stock, name matches several recipes (`error.candidates` lists them), recipe blocked by saved allergies, username taken |
| 400 | invalid_token | reset or confirm link used, expired or wrong |
| 403 | email_not_verified | login before confirming (only when RECIPE_REQUIRE_VERIFIED=1) |
| 422 | invalid_request / bad_email / bad_password | the body or a parameter is wrong (`error.fields` says which); unknown unit |
| 429 | rate_limited / locked | too many wrong passwords, or the Gemini quota is used up (`/chat`) |
| 503 | unavailable | the model is busy (`/chat`), or saved allergies could not be read |
| 500 | server_error | unexpected |

## Endpoints
### Chat
`POST /chat` `{"message": "عايزة اعمل كشري"}` -> `{"answer": "...", "user_id": "sara"}`. The assistant may answer with a question
("confirm?") for sensitive actions; the next message answers it, or use the pending endpoints below. Without login required you may also send `"user_id"`.

### Pending confirmations (buttons for the chat's "yes / no")
`GET /pending` -> `{"pending": null}` or `{"pending": {"tool": "pantry_discard", "summary_ar": "...", "summary_en": "..."}}` (one per user, expires after 10 minutes).
`POST /pending/confirm` -> `{"done": true, "tool": "..."}` (404 if nothing is waiting). `POST /pending/cancel` -> `{"cancelled": true|false}`.

### Profile, allergies, history
`GET|PUT|DELETE /users/{user_id}/profile` (PUT changes only the fields sent). `POST /users/{user_id}/allergies` `{"items": ["milk"]}`, `DELETE` clears.
`GET /users/{user_id}/history?limit=20`, `DELETE` clears. `user_id` must be your own.
Saved allergies are applied to every recipe endpoint below. They are never relaxed.

### Pantry
Quantities are stored in a base unit (g, ml, or a count unit); `"unit": "kg"` is converted.
| Call | Body / query | Result |
|---|---|---|
| `GET /pantry` | | list of `{name, quantity, unit, expiry, status, ...}` |
| `POST /pantry/items` | `{"items": [{"name": "rice", "quantity": 2, "unit": "kg", "expiry": "2026-12-30", "low_stock_threshold": 500}]}` | updated rows |
| `POST /pantry/use` | `{"items": [{"name": "rice", "quantity": 500, "unit": "g"}]}` | updated rows; 409 `conflict` if not enough (nothing is changed) |
| `PUT /pantry/items` | `{"items": [{"name": "rice", "quantity": 1, "unit": "kg"}]}` | sets the exact amount |
| `POST /pantry/discard` | `{"items": [{"name": "rice"}]}` | throws away all of the item |
| `GET /pantry/expiring?within_days=3` | | `{"expired": [...], "expiring_soon": [...], "within_days": 3}` |
| `GET /pantry/low-stock` | | items at or below their threshold |

### Recipes
| Call | Notes |
|---|---|
| `GET /recipes/search?ingredients=رز,فراخ&max_minutes=45&exclude=milk&limit=5&lang=ar` | `{"recipes": [...], "applied_exclusions": [...], "international_available": true}`. Egyptian recipes have `cost_text` and `egyptian: true`; international ones have no EGP cost. |
| `GET /recipes/by-name?q=كشري&lang=ar` | Dish name. `{"recipes", "egyptian", "blocked_by_allergy", "note"}`. If there is no Egyptian recipe, `egyptian` is false, `note` is `no_egyptian_recipe` and `recipes` holds close international ones (the UI should say so first). |
| `GET /recipes/{recipe_id}?lang=ar` | Egyptian recipe (`egy:fah-096`): ingredients with amounts and price, steps, nutrition, `cost_text`, `cost` (`low_egp`, `high_egp`, `price_label`, `coverage`, `unpriced`). 409 if it contains one of your saved allergens. |
A cost is a range with a label (market / approx / rough). When `coverage` is below 1 the cost is partial: `unpriced` names what is missing. Show it as "at least".

### Cost, units, shopping, budget, business
A recipe is `{"recipe_id": "egy:fah-096"}` or `{"name": "كشري"}` (409 with `candidates` if the name matches several) or your own `{"name": "x", "ingredients": [{"name": "rice", "quantity": 200, "unit": "g"}]}`.
| Call | Body |
|---|---|
| `POST /cost` | `{"recipe": R, "extra_expenses": [{"name": "gas", "amount_egp": 5}]}` |
| `POST /convert` | `{"quantity": 2, "unit": "cup", "ingredient": "rice"}` |
| `POST /shopping` | `{"recipes": [{"recipe": R, "meals": 2}], "use_pantry": true}` |
| `POST /budget/check` | `{"items": [{"recipe": R, "meals": 2}], "budget_egp": 300, "use_pantry": false}` -> verdict `within_budget` / `over_budget` / `unknown` (unknown = some prices missing) |
| `POST /business/production-plan` | `{"recipe": R, "meals": 20, "selling_price_per_meal": 60, "extra_expenses": [], "target_margin_pct": 30}` -> cost, revenue, profit, margin, suggested price |
| `POST /business/plan` | a whole menu priced as one run: `{"items": [{"recipe": R, "meals": 20, "selling_price_per_meal": 60}], "target_margin_pct": 30, "extra_expenses": [], "fixed_costs_egp": 1500, "use_pantry": false}` |
| `POST /business/break-even` | `{"fixed_costs_egp": 1500, "selling_price_per_meal": 50, "cost_per_meal_egp": 40}` -> meals needed |
Prices that are not known stay unknown: they are listed, never guessed.

### Business Mode: a menu, its price, its break-even
`POST /business/plan` prices several dishes cooked in one run. `items` holds 1-50 dishes, each `{"recipe": R, "meals": N, "selling_price_per_meal": P}`; `P` is left out for a dish you do not sell (or have not priced yet).
`extra_expenses` are counted once for the whole menu: `{"name": "packaging", "amount_egp": 3, "basis": "per_meal"}` is 3 x every meal in the menu, `{"basis": "fixed"}` is counted once.
Response:
`{"meals", "menu": [{"recipe", "recipe_id", "asked_name", "meals", "scale_factor", "cost_egp", "cost_per_meal_egp", "selling_price_per_meal_egp", "revenue_egp", "gross_profit_egp", "margin_pct", "suggested_price_egp", "cost_complete", "unpriced", "status", "notes"}], "ingredient_cost_egp", "extras_egp", "total_cost_egp", "cost_per_meal_egp", "priced_meals", "revenue_egp", "gross_profit_egp", "margin_pct", "cost_complete", "unpriced", "status", "target_margin_pct", "break_even", "shopping", "notes", "currency": "EGP"}`.
- `suggested_price_egp` is the lowest price that gives `target_margin_pct` for that dish. `margin_pct` is gross margin as a percent of the selling price.
- A dish's own `gross_profit_egp` and `margin_pct` are before the extra expenses; the menu totals include them (a `notes` line says so).
- A dish with no servings, or with an ingredient that has no price, is still listed with `cost_egp: null`. The menu then reports `cost_complete: false`, `total_cost_egp` covers the priced dishes only, and `gross_profit_egp` and `margin_pct` are `null` (a profit on a partial cost would be too high). Revenue is still shown for the meals that have a price (`priced_meals`).
- `break_even` is present only when `fixed_costs_egp` > 0: `{"fixed_costs_egp", "contribution_per_meal_egp", "meals_needed", "note"}`. `meals_needed` is `fixed costs / (average price - average cost per meal)`, rounded up; it is `null` with a `note` when the price does not cover the cost, or when the cost is incomplete. Nothing is guessed.
- `shopping` is the list for the whole menu (`same as POST /shopping`) when `use_pantry` is true, else `null`.
- Business endpoints do not apply your saved allergies: a menu is food you sell to customers, not food you eat. Recipe search and meal plans still always apply them.
`POST /business/break-even` is the what-if without recipes: give a price and a cost per meal and it says how many meals cover the fixed costs. Same `break_even` object. 422 `invalid_request` for a negative number.

### Meal plans
A meal is one serving. Same input + same `seed` = same plan. Saved allergies are always applied. Recipes with a large unpriced part or unknown servings are never used, so a plan's price is never far too low.
`POST /meal-plans` body (give `meals`, OR `days` with `meals_per_day`):
`{"meals": 5}` or `{"days": 7, "meals_per_day": 2, "budget_egp": 400, "use_pantry": false, "exclude": ["egg"], "max_minutes": 45, "seed": 0, "lang": "ar"}`.
`meals_per_day`: 1 = lunch, 2 = breakfast + dinner, 3 = breakfast + lunch + dinner. `meals`: 1-21, every recipe different.
Response: `{"meals": [{"slot", "day", "meal_type", "recipe_id", "name", "category", "total_minutes", "cost_low_egp", "cost_high_egp", "price_complete", "unpriced"}], "total_low_egp", "total_high_egp", "budget_egp", "budget_status", "partial_cost", "partial_cost_recipes", "applied_exclusions", "shopping": {...same as POST /shopping...}, "currency": "EGP"}`.
`budget_status` (null if no budget): `within_budget` (even the high end fits), `might_exceed` (only the low end fits), `over_budget` (nothing cheaper exists; the plan is still returned so the UI can say so).
The plan is stateless: the UI keeps it. "Give me another plan" = same call with `seed` + 1.
When there are fewer safe recipes than meals, the call still answers 200 with the best plan: dishes repeat (each repeat has `"repeat": true`, `repeats` counts them) and `suggestions` explains what to do. Each suggestion is `{"code", "message_ar", "message_en", ...}` ready to show: `recipes_short` (how many recipes fit, "plan N meals instead or accept repeats"), `relax_exclusion` (removing one of the request's `exclude` items adds N recipes), `relax_time` (no `max_minutes` adds N), `budget_too_small` (cheapest possible cost). `suggestions` is `[]` for a normal plan. Saved allergies are never repeated against: repeats only reuse safe recipes.
The only hard error left is 409 `conflict` when no recipe at all fits the allergies and limits.
`POST /meal-plans/replan` body: `{"plan": [{"recipe_id": "egy:...", "meal_type": "lunch"}], "replace": [1, 4], "budget_egp": 300, "cheaper": false, "exclude": [], "use_pantry": false, "seed": 0}`. `replace` holds positions (0-based) or recipe ids. Only those meals change; the rest stay. `cheaper: true` only accepts cheaper replacements. Same response as `POST /meal-plans`. If no other recipe fits a meal, it stays unchanged (200) and a `no_other_recipe` suggestion says which position.

### Errors with their own code
Besides the generic codes (`unauthorized`, `forbidden`, `not_found`, `conflict`, `invalid_request`, ...), these have their own so the UI can show a specific message: `insufficient_stock` (409, pantry use more than in stock; nothing changed), `ambiguous` (409, the dish name matches several; `error.candidates` lists them), `unit` (422, a unit that cannot be converted), `llm_not_configured` (503, `POST /chat` when the server has no `GOOGLE_API_KEY` / `GEMINI_MODEL`; all other endpoints still work).

### Pantry notes
`low_stock_threshold` is written in the same unit as `quantity` and converted the same way (4 eggs with a limit of 6 pieces is stored as 220 g with a limit of 330 g). Items people count (eggs) are stored in grams so costs work; the row also has `approx_count` and `count_unit: "piece"` (about how many pieces, from the price map; `null` when the weight per piece is not known).

### Chat and meal plans
`POST /chat` now uses the same planner as `/meal-plans` when the user asks for a plan ("خطة وجبات", "خطة أسبوع", "meal plan", "غيري الخطة"). The answer is text: one line per meal with a price range, the total with its price label (market / approximate / rough), the budget verdict, repeats and suggestions. Saved allergies are always applied; allergies named in the message are applied to that plan only. If the user gives no size the chat asks "how many meals or days?". Days without meals per day means lunch only, and the answer says so. For structured data and buttons, the UI should call `POST /meal-plans`.

## Not in version 1 yet
Saved shopping lists, recipe filters (cheap, healthy, diet), a saved menu/history for Business Mode. They will be added as new endpoints; existing ones will not change shape.
