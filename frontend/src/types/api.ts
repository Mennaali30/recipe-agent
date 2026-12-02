/**
 * Backend contract for the Matbakhak AI API (FastAPI, branch `chat-planner`).
 *
 * Written by hand from the backend source: src/recipe_agent/api/server.py, api/features.py,
 * multi/tools.py, services/schemas.py, services/profile.py, services/pantry.py,
 * services/mealplan.py and egypt_store.py. Where docs/api.md and the code disagree, the code wins.
 *
 * Checked against the running server (2026-12-02): every response shape below matched. Most
 * responses are untyped in /openapi.json (plain dicts), so generating types from it would not help.
 * Money is always EGP. Dates are ISO strings ("2026-12-30").
 */

// ---------------------------------------------------------------- shared
export type Lang = 'ar' | 'en'
/** verified = exact / sourced, estimated = derived or rough, unknown = never guessed */
export type DataStatus = 'verified' | 'estimated' | 'unknown'
/** market / approx / rough */
export type PriceLabel = 'market' | 'approx' | 'rough' | (string & {})
export type IsoDate = string

export interface ApiFieldError {
  field: string
  message: string
}

/** Every error from the API has this body. */
export interface ApiErrorBody {
  error: {
    code: string
    message: string
    fields?: ApiFieldError[]
    candidates?: unknown[]
  }
}

export interface HealthOut {
  status: 'ok'
  api_version: string
}

// ---------------------------------------------------------------- auth
export interface RegisterIn {
  email: string
  password: string
}
export type LoginIn = RegisterIn

export interface TokenOut {
  /** null when the server requires a confirmed email first */
  token: string | null
  user_id: string
  email: string | null
  verified: boolean
  verification_required: boolean
  /** only when the server runs with RECIPE_DEV_MAIL=1 */
  dev_link: string | null
}

export interface MeOut {
  user_id: string
  email: string | null
  verified: boolean
}

export interface EmailIn {
  email: string
}
export interface TokenIn {
  token: string
}
export interface ResetIn {
  token: string
  new_password: string
}
export interface PasswordIn {
  old_password: string
  new_password: string
}
export interface SentOut {
  sent: true
  dev_link?: string
}
export interface ResetOut {
  reset: true
}
export interface VerifiedOut {
  verified: true
}
export interface ChangedOut {
  changed: true
}

// ---------------------------------------------------------------- chat + pending confirmations
export interface ChatIn {
  message: string
}
export interface ChatOut {
  /** markdown text */
  answer: string
  user_id: string
}

export interface PendingAction {
  tool: string
  summary_ar: string
  summary_en: string
}
export interface PendingOut {
  pending: PendingAction | null
}
export interface PendingConfirmOut {
  done: true
  tool: string
}
export interface PendingCancelOut {
  cancelled: boolean
}

// ---------------------------------------------------------------- profile, allergies, history
export type ProfileMode = 'household' | 'business'
export type BudgetPeriod = 'daily' | 'weekly' | 'monthly'

export interface ProfileView {
  user_id: string
  exists: boolean
  mode: ProfileMode
  family_size: number | null
  favorite_cuisines: string[]
  disliked_ingredients: string[]
  diet: string[]
  max_minutes: number | null
  budget_egp: number | null
  budget_period: BudgetPeriod | null
  business_name: string | null
  business_type: string | null
  currency: 'EGP'
  /** null = the saved allergies could not be read */
  allergies: string[] | null
  allergies_error: boolean
}

/** Only the fields sent are changed. Lists replace the old list; null clears a value. */
export interface ProfileUpdate {
  mode?: ProfileMode
  family_size?: number | null
  favorite_cuisines?: string[]
  disliked_ingredients?: string[]
  diet?: string[]
  max_minutes?: number | null
  budget_egp?: number | null
  budget_period?: BudgetPeriod | null
  business_name?: string | null
  business_type?: string | null
}

export interface AllergiesIn {
  items: string[]
}
export interface AllergiesOut {
  allergies: string[]
}

export interface HistoryEntry {
  id: number
  role: 'user' | 'assistant'
  text: string
  agent: string | null
}
export interface HistoryOut {
  messages: HistoryEntry[]
}
export interface DeletedOut {
  deleted: boolean | number
}

// ---------------------------------------------------------------- pantry
export interface PantryItem {
  id: number
  name: string
  identity: string
  /** base unit: g, ml, or a count unit (piece, clove, head, can...) */
  unit: string
  quantity: number
  /** how sure the quantity is (NOT the expiry state) */
  status: DataStatus
  expiry: IsoDate | null
  low_stock_threshold: number | null
}

export interface PantryEntry {
  name: string
  quantity?: number | null
  unit?: string | null
  expiry?: IsoDate | null
  low_stock_threshold?: number | null
}
export interface PantryItemsIn {
  items: PantryEntry[]
}
export interface PantryExpiringOut {
  expired: PantryItem[]
  expiring_soon: PantryItem[]
  within_days: number
}

// ---------------------------------------------------------------- recipes
/** International recipes have a number id, curated Egyptian ones a string id ("egy:fah-096"). */
export type RecipeId = number | string

export interface Nutrition {
  calories: number | null
  protein_g: number | null
  carbs_g: number | null
  fat_g: number | null
  sugar_g: number | null
}

export interface RecipeSummary {
  recipe_id: RecipeId
  name: string
  name_en?: string
  category: string
  total_minutes: number | null
  servings: number
  nutrition: Nutrition
  /** how many of the user's ingredients it uses */
  used: number
  have: string[]
  missing: string[]
  coverage: number
  distance: number | null
  /** Egyptian recipes only */
  egyptian?: boolean
  bucket?: string
  cost_total_egp?: number | null
  price_source?: string | null
  cost_text?: string
}

export interface RecipeSearchParams {
  ingredients: string[]
  max_minutes?: number
  exclude?: string[]
  limit?: number
  lang?: Lang
}
export interface RecipeSearchOut {
  recipes: RecipeSummary[]
  applied_exclusions: string[]
  /** false = the international index is down, only Egyptian recipes were searched */
  international_available: boolean
}

export interface RecipeByNameParams {
  q: string
  max_minutes?: number
  limit?: number
  lang?: Lang
}
export interface RecipeByNameOut {
  recipes: RecipeSummary[]
  /** names of Egyptian recipes hidden because of the saved allergies */
  blocked_by_allergy: string[]
  egyptian: boolean
  applied_exclusions: string[]
  note?: 'no_egyptian_recipe' | 'no_dish_name'
}

export interface RecipeDetailIngredient {
  name: string
  amount: string | null
  cost_egp: number | null
}
export interface RecipeDetailCost {
  low_egp: number | null
  high_egp: number | null
  price_label: PriceLabel | null
  total_egp: number | null
  per_serving_egp: number | null
  /** below 1 = partial cost, show it as "at least" */
  coverage: number | null
  unpriced: string[]
  approximate: boolean
  currency: 'EGP'
}
/** GET /recipes/{id}: Egyptian recipes (egy:...) only. */
export interface RecipeDetail {
  recipe_id: string
  name: string
  name_en: string
  category: string
  servings: number
  total_minutes: number | null
  nutrition: Nutrition
  ingredients: RecipeDetailIngredient[]
  steps: string[]
  cost_text: string
  cost: RecipeDetailCost
}

// ---------------------------------------------------------------- cost, units, shopping, budget
export interface IngredientInput {
  name: string
  quantity?: number | null
  unit?: string | null
  amount_text?: string | null
  to_taste?: boolean
}

/** A recipe by Egyptian id, by name (409 + candidates if ambiguous), or the user's own ingredients. */
export interface RecipeRef {
  name?: string | null
  recipe_id?: string | null
  servings?: number | null
  ingredients?: IngredientInput[]
}

export type ExpenseBasis = 'fixed' | 'per_meal'
export interface ExtraExpense {
  name: string
  amount_egp: number
  basis?: ExpenseBasis
}

export interface Measure {
  value: number | null
  unit: string | null
  status: DataStatus
  note: string
}

export interface CostLine {
  name: string
  key: string | null
  identity: string
  amount_text: string | null
  to_taste: boolean
  measure: Measure
  cost_egp: number | null
  price_egp_per_kg: number | null
  price_source: string | null
  price_reliability: string | null
  price_date: string | null
  price_status: DataStatus
  status: DataStatus
  note: string
}

export interface RecipeCost {
  recipe: string
  currency: 'EGP'
  servings: number | null
  lines: CostLine[]
  ingredient_cost_egp: number | null
  extras_egp: number
  total_egp: number | null
  per_serving_egp: number | null
  complete: boolean
  coverage: number | null
  unpriced: string[]
  status: DataStatus
  notes: string[]
  approximate: boolean
  low_egp: number | null
  high_egp: number | null
  per_serving_low_egp: number | null
  per_serving_high_egp: number | null
  price_label: PriceLabel | null
  stale_prices: boolean
}

export interface CostIn {
  recipe: RecipeRef
  extra_expenses?: ExtraExpense[]
}

export interface ConvertIn {
  quantity: number
  unit?: string | null
  ingredient: string
}
export type ConvertOut = Measure

export interface ShoppingItem {
  name: string
  identity: string
  category: string
  unit: string | null
  needed: number | null
  in_pantry: number
  to_buy: number | null
  est_cost_egp: number | null
  price_status: DataStatus
  price_source: string | null
  price_reliability: string | null
  price_date: string | null
  quantity_status: DataStatus
  to_taste: boolean
  note: string
}

export interface ShoppingList {
  items: ShoppingItem[]
  estimated_total_egp: number | null
  total_complete: boolean
  unpriced: string[]
  unknown_quantities: string[]
  price_status: DataStatus
  currency: 'EGP'
  low_egp: number | null
  high_egp: number | null
  price_label: PriceLabel | null
  stale_prices: boolean
}

export interface ShoppingIn {
  recipes: { recipe: RecipeRef; meals?: number | null }[]
  use_pantry?: boolean
}

export interface BudgetEntry {
  recipe: string
  meals: number
  cost_egp: number | null
  complete: boolean
}
export interface BudgetCheck {
  budget_egp: number
  basis: 'full_cost' | 'to_buy'
  known_total_egp: number | null
  complete: boolean
  verdict: 'within_budget' | 'over_budget' | 'cannot_tell'
  remaining_egp: number | null
  over_by_egp: number | null
  entries: BudgetEntry[]
  unpriced: string[]
  status: DataStatus
  note: string
  currency: 'EGP'
}
export interface BudgetCheckIn {
  items: { recipe: RecipeRef; meals: number }[]
  budget_egp: number
  use_pantry?: boolean
}

// ---------------------------------------------------------------- business
export interface ProductionPlan {
  recipe: string
  meals: number
  recipe_servings: number | null
  scale_factor: number | null
  scaled_lines: CostLine[]
  missing_quantities: string[]
  ingredient_cost_egp: number | null
  extras_egp: number
  total_cost_egp: number | null
  cost_complete: boolean
  unpriced: string[]
  cost_per_meal_egp: number | null
  selling_price_per_meal_egp: number | null
  revenue_egp: number | null
  gross_profit_egp: number | null
  margin_pct: number | null
  status: DataStatus
  shopping: ShoppingList | null
  notes: string[]
  currency: 'EGP'
}
export interface ProductionPlanIn {
  recipe: RecipeRef
  meals: number
  selling_price_per_meal?: number | null
  extra_expenses?: ExtraExpense[]
  target_margin_pct?: number | null
  use_pantry?: boolean
}
export interface ProductionPlanOut {
  plan: ProductionPlan
  suggested_price_egp: number | null
  target_margin_pct: number | null
}

export interface MenuLine {
  recipe: string
  /** echoed from the request */
  recipe_id: string | null
  asked_name: string | null
  meals: number
  scale_factor: number | null
  cost_egp: number | null
  cost_per_meal_egp: number | null
  selling_price_per_meal_egp: number | null
  revenue_egp: number | null
  gross_profit_egp: number | null
  margin_pct: number | null
  suggested_price_egp: number | null
  cost_complete: boolean
  unpriced: string[]
  status: DataStatus
  notes: string[]
}

export interface BreakEven {
  fixed_costs_egp: number
  contribution_per_meal_egp: number | null
  meals_needed: number | null
  note: string
  currency: 'EGP'
}

export interface BusinessPlan {
  meals: number
  menu: MenuLine[]
  ingredient_cost_egp: number | null
  extras_egp: number
  total_cost_egp: number | null
  cost_per_meal_egp: number | null
  priced_meals: number
  revenue_egp: number | null
  gross_profit_egp: number | null
  margin_pct: number | null
  cost_complete: boolean
  unpriced: string[]
  status: DataStatus
  target_margin_pct: number | null
  break_even: BreakEven | null
  shopping: ShoppingList | null
  notes: string[]
  currency: 'EGP'
}
export interface BusinessPlanIn {
  items: { recipe: RecipeRef; meals: number; selling_price_per_meal?: number | null }[]
  target_margin_pct?: number | null
  extra_expenses?: ExtraExpense[]
  fixed_costs_egp?: number
  use_pantry?: boolean
}
export interface BreakEvenIn {
  fixed_costs_egp: number
  selling_price_per_meal: number
  cost_per_meal_egp: number
}

// ---------------------------------------------------------------- meal plans
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'meal'

export interface PlannedMeal {
  slot: number
  day: number
  meal_type: MealType
  recipe_id: string
  name: string
  category: string
  total_minutes: number | null
  cost_low_egp: number | null
  cost_high_egp: number | null
  price_complete: boolean
  unpriced: string[]
  repeat: boolean
}

export type PlanSuggestionCode =
  | 'recipes_short'
  | 'relax_exclusion'
  | 'relax_time'
  | 'budget_too_small'
  | 'no_other_recipe'
  | (string & {})

export interface PlanSuggestion {
  code: PlanSuggestionCode
  message_ar: string
  message_en: string
  [extra: string]: unknown
}

export interface MealPlanOut {
  meals: PlannedMeal[]
  repeats: number
  suggestions: PlanSuggestion[]
  total_low_egp: number | null
  total_high_egp: number | null
  budget_egp: number | null
  budget_status: 'within_budget' | 'might_exceed' | 'over_budget' | null
  partial_cost: boolean
  partial_cost_recipes: string[]
  applied_exclusions: string[]
  shopping: ShoppingList
  currency: 'EGP'
}

/** Give `meals`, or `days` with `meals_per_day` (1 lunch, 2 breakfast + dinner, 3 all). */
export interface MealPlanIn {
  meals?: number
  days?: number
  meals_per_day?: 1 | 2 | 3
  budget_egp?: number
  use_pantry?: boolean
  exclude?: string[]
  max_minutes?: number
  /** same input + same seed = same plan; seed + 1 = "another plan" */
  seed?: number
  lang?: Lang
}

export interface ReplanIn {
  plan: { recipe_id: string; meal_type: MealType }[]
  /** positions (0-based) or recipe ids */
  replace: (number | string)[]
  budget_egp?: number
  use_pantry?: boolean
  exclude?: string[]
  max_minutes?: number
  seed?: number
  cheaper?: boolean
  lang?: Lang
}
