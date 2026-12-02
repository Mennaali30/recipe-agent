# Matbakhak AI: frontend

React 19 + TypeScript + Vite + Tailwind v4, Arabic (RTL) first. It talks to the FastAPI backend
(branch `chat-planner`, see `docs/api.md` there).

## What's in it

| Page          | Route                                                                         | What it does                                                                    |
| ------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Auth          | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | accounts, password reset, email confirmation                                    |
| Home          | `/`                                                                           | greeting, quick actions, pantry alerts, saved allergies                         |
| Ask Matbakhak | `/chat`                                                                       | chat with the assistant; it can add to or use from the pantry after you confirm |
| Recipes       | `/recipes`, `/recipes/:id`                                                    | search by ingredients or name; detail with steps, cost and what you're missing  |
| My kitchen    | `/pantry`                                                                     | an interactive fridge (freezer, shelves, door, crisper) + cupboard, or a list   |
| Meal plan     | `/meal-plans`                                                                 | a week within a budget, swap one meal, one shopping list                        |
| Business mode | `/business`                                                                   | menu pricing, margins, revenue/cost chart, break-even with a what-if            |
| My account    | `/profile`                                                                    | password, allergies, kitchen preferences, clear history / reset                 |

Light and dark themes, rotating food photos (smaller files on phones), RTL throughout.

## Quality

- 91 tests (Vitest + Testing Library) over every page's main flows.
- Every page checked with axe-core (WCAG 2.1 AA) in light and dark, empty and with content.
  Text colours use separate `*-ink` shades that reach 4.5:1 on light surfaces.
- Keyboard: skip link, visible focus everywhere, dialogs trap focus and close on Escape.
- No sideways scroll on a 375px phone.

## Run it

You need the backend running on port 8000, then the frontend on port 5173.

### 1. Backend (once)

The backend lives on the `chat-planner` branch. A separate folder keeps it apart from `dev`:

```bash
# from the repo root
git worktree add ../recipe-agent-backend origin/chat-planner --detach
cd ../recipe-agent-backend
py -3.12 -m venv .venv                     # or: uv venv --python 3.12 .venv
.venv/Scripts/pip install -r requirements.txt fastapi uvicorn
```

`fastapi` and `uvicorn` are not in the backend's `requirements.txt` yet, so they are installed by hand.

For the chat, put your Gemini key in `../recipe-agent-backend/.env` (never commit it):

```
GOOGLE_API_KEY=...
GEMINI_MODEL=...
```

### 2. Backend (every time)

```bash
cd ../recipe-agent-backend
# PowerShell: $env:RECIPE_REQUIRE_LOGIN="1"; ... instead of the inline variables
RECIPE_REQUIRE_LOGIN=1 RECIPE_AUTH_SECRET=change-me RECIPE_DEV_MAIL=1 \
RECIPE_APP_URL=http://localhost:5173 \
.venv/Scripts/python -m uvicorn recipe_agent.api:get_app --factory --app-dir src --port 8000
```

- `RECIPE_REQUIRE_LOGIN=1`: every call is for the logged-in user (without it, everyone shares one user).
- `RECIPE_DEV_MAIL=1`: password-reset and email-confirm links are returned to the page instead of
  emailed, so the flows work without a mail server (the page shows them under "وضع التطوير").
- `RECIPE_APP_URL`: where those links point (the frontend).

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev            # http://localhost:5173
```

The browser only talks to Vite; Vite forwards `/api/*` to the backend (the backend has no CORS).

## Scripts

| Command                                                 | What it does                                                              |
| ------------------------------------------------------- | ------------------------------------------------------------------------- |
| `npm run dev`                                           | dev server with hot reload                                                |
| `npm test`                                              | Vitest + Testing Library (uses a mock API, no backend or internet needed) |
| `npm run lint` / `npm run typecheck` / `npm run format` | ESLint / TypeScript / Prettier                                            |
| `npm run build`                                         | production build in `dist/`                                               |

## Notes

- Tests run against an in-process mock of the API (`src/mocks`, MSW). The app itself always uses
  the real backend.
- Without the international recipe index (Chroma), the backend searches the curated Egyptian
  recipes only; the recipes page says so.
- Folder structure: `src/app` (providers, router), `src/components/ui` (reusable parts),
  `src/features/<feature>` (each feature's pages, components, hooks and API), `src/lib`, `src/types`.
