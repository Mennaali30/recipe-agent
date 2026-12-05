"""Plain-Python tools: ingredient matching, shopping list, nutrition, recipe lookup,
allergy filtering and substitution candidates."""
import logging
import re

from recipe_agent import egypt_store

log = logging.getLogger(__name__)
from recipe_agent.allergy import EXTRA_ENGLISH_TERMS
from recipe_agent.price_range import label_text, make_range, range_text
from recipe_agent.retriever import get_recipe, search
from recipe_agent.utils import fahrenheit_to_celsius

# Assumed to be available in any kitchen, so they are never reported as missing.
PANTRY = {
    "salt", "kosher salt", "sea salt", "table salt", "pepper", "black pepper",
    "ground black pepper", "water", "boiling water", "oil", "vegetable oil",
    "olive oil", "extra virgin olive oil", "canola oil", "cooking oil",
}

_DESCRIPTORS = {
    "fresh", "freshly", "chopped", "minced", "diced", "sliced", "large", "small",
    "medium", "boneless", "skinless", "unsalted", "salted", "whole", "finely",
    "cooked", "raw", "frozen", "of", "and", "ground", "dried",
    "table", "boiling", "all", "purpose", "extra", "virgin", "kosher", "sea",
    "coarse", "coarsely", "cracked",
}

# Words that turn an ingredient into a different product:
# "chicken broth" is not "chicken", "garlic powder" is not "garlic".
_PROCESSED = {
    "broth", "stock", "bouillon", "sauce", "powder", "soup", "paste", "oil",
    "butter", "cream", "milk", "cheese", "flour", "sugar", "vinegar",
    "dressing", "seasoning", "extract", "mix", "instant", "cider",
}


# Two-word foods that are NOT the plain ingredient: "peanut butter" is not "butter",
# "coconut milk" is not "milk", "sweet potato" is not "potato", "bell pepper" is not "pepper".
_COMPOUND_FOODS = [
    ("peanut", "butter"), ("almond", "butter"), ("cocoa", "butter"), ("apple", "butter"),
    ("cashew", "butter"), ("coconut", "milk"), ("coconut", "cream"), ("almond", "milk"),
    ("soy", "milk"), ("oat", "milk"), ("rice", "milk"), ("sweet", "potato"),
    ("bell", "pepper"), ("chili", "pepper"), ("chile", "pepper"), ("cayenne", "pepper"),
    ("red", "pepper"), ("green", "pepper"), ("jalapeno", "pepper"), ("hot", "pepper"),
    ("sour", "cream"), ("ice", "cream"), ("cream", "cheese"), ("rice", "vinegar"),
    ("coconut", "oil"), ("peanut", "oil"), ("sesame", "oil"), ("water", "chestnut"),
]


def _stem(token: str) -> str:
    """Very small singularizer (tomatoes -> tomato, berries -> berry, eggs -> egg)."""
    if len(token) > 4 and token.endswith("ies"):
        return token[:-3] + "y"
    if len(token) > 4 and token.endswith("oes"):
        return token[:-2]
    if len(token) > 4 and token.endswith(("ches", "shes", "xes")):
        return token[:-2]
    if len(token) > 3 and token.endswith("s") and not token.endswith(("ss", "us")):
        return token[:-1]
    return token


def normalize(text: str) -> frozenset:
    """Reduce an ingredient string to a set of stemmed keywords."""
    text = re.sub(r"\(.*?\)", " ", str(text).lower())
    tokens = re.findall(r"[a-z]+", text)
    return frozenset(_stem(t) for t in tokens if t not in _DESCRIPTORS)


def _words(text) -> frozenset:
    """All stemmed words of a free text (used to scan recipe steps)."""
    return frozenset(_stem(t) for t in re.findall(r"[a-z]+", str(text).lower()))


_PANTRY = {normalize(p) for p in PANTRY}
_COMPOUNDS = [frozenset(_stem(w) for w in c) for c in _COMPOUND_FOODS]
_SPLIT_LIST = re.compile(r"\s*(?:,|/|&|\band\b|\bor\b)\s*")


def _is_pantry(ingredient: str) -> bool:
    """True if the ingredient is a pantry item, or a list of pantry items
    such as 'salt and pepper' or 'salt & freshly ground black pepper'."""
    if normalize(ingredient) in _PANTRY:
        return True
    parts = [p for p in _SPLIT_LIST.split(str(ingredient).lower()) if p.strip()]
    return len(parts) > 1 and all(normalize(p) in _PANTRY for p in parts)


def _group(*words) -> frozenset:
    return frozenset(_stem(w) for w in words)


# Allergen families. Matching is deliberately conservative (it may exclude harmless
# recipes such as ones with coconut milk) because a wrong inclusion is worse than a miss.
# Hidden sources not listed here (e.g. chocolate that may contain milk) are NOT detected.
_DAIRY = _group(
    "milk", "cheese", "butter", "cream", "yogurt", "yoghurt", "whey", "ghee",
    "buttermilk", "casein", "custard", "mozzarella", "parmesan", "cheddar",
    "feta", "ricotta", "gruyere", "mascarpone", "halloumi", "paneer", "kefir",
    "brie", "camembert", "gouda", "provolone", "gorgonzola", "romano",
    "pecorino", "creamer",
)
_WHEAT = _group(
    "wheat", "flour", "bread", "breadcrumb", "pasta", "noodle", "couscous",
    "semolina", "barley", "rye", "bulgur", "cracker", "tortilla", "spaghetti",
    "macaroni", "pita", "pastry", "dough", "crust", "bisquick", "biscuit",
    "pancake", "waffle", "muffin",
)
ALLERGEN_GROUPS = {
    "milk": _DAIRY,
    "dairy": _DAIRY,
    "lactose": _DAIRY,
    "egg": _group(
        "egg", "mayonnaise", "mayo", "meringue", "eggnog", "custard", "aioli",
        "hollandaise",
    ),
    "peanut": _group("peanut"),
    "nut": _group(
        "nut", "almond", "walnut", "pecan", "cashew", "pistachio", "hazelnut",
        "macadamia", "peanut",
    ),
    "wheat": _WHEAT,
    "gluten": _WHEAT,
    "soy": _group("soy", "soya", "tofu", "edamame", "miso", "tempeh", "tamari", "soybean"),
    "fish": _group(
        "fish", "salmon", "tuna", "cod", "anchovy", "tilapia", "sardine", "trout",
        "catfish", "snapper", "haddock", "halibut", "mackerel", "herring",
        "worcestershire", "caesar",
    ),
    "shellfish": _group(
        "shellfish", "shrimp", "prawn", "crab", "lobster", "clam", "mussel",
        "oyster", "scallop", "seafood", "surimi",
    ),
    "sesame": _group("sesame", "tahini", "hummus", "halva", "halvah"),
}

for _key, _words_ in EXTRA_ENGLISH_TERMS.items():
    _extra = _group(*_words_)
    ALLERGEN_GROUPS[_key] = ALLERGEN_GROUPS[_key] | _extra
    if _key == "dairy":
        for _alias in ("milk", "lactose"):
            ALLERGEN_GROUPS[_alias] = ALLERGEN_GROUPS[_alias] | _extra
    if _key == "wheat":
        ALLERGEN_GROUPS["gluten"] = ALLERGEN_GROUPS["gluten"] | _extra
    if _key == "peanut":
        ALLERGEN_GROUPS["nut"] = ALLERGEN_GROUPS["nut"] | _extra

# Multi-word forms that the word lists cannot catch (matched on the raw lowercase text).
_HALF_AND_HALF = re.compile(r"half[\s-]*(?:and|&)[\s-]*half")
ALLERGEN_PHRASES = {
    "milk": [_HALF_AND_HALF],
    "dairy": [_HALF_AND_HALF],
    "lactose": [_HALF_AND_HALF],
}

# Canned / packaged soup used as an ingredient is often dairy or wheat based (cream soups,
# onion soup mix) but it is frequently missing from the ingredient list of the dataset.
# This is a word-level heuristic: it ignores cookware and serving phrases ("soup pot",
# "as a soup", "whole soup") and may still produce false alarms or miss some cases.
_SOUP_FAMILIES = frozenset({"milk", "dairy", "lactose", "wheat", "gluten"})
_SOUP_STRONG = re.compile(r"\bcondensed\b|\bcream of (?:\w+ ){0,2}soup\b|\bsoup mix\b")
_SOUP_WORD = re.compile(r"\bsoup\b")
_SOUP_NOT_AFTER = {"pot", "pots", "pan", "bowl", "bowls", "spoon", "spoons", "kettle", "ladle", "mug"}
_SOUP_NOT_BEFORE = {"a", "as", "whole", "large", "big", "medium", "small", "for", "this", "your", "entire"}


def _canned_soup_in_steps(texts) -> bool:
    """True if the texts seem to use ready-made soup as an ingredient."""
    for text in texts:
        low = str(text).lower()
        if _SOUP_STRONG.search(low):
            return True
        for m in _SOUP_WORD.finditer(low):
            before = [re.sub(r"[^a-z]", "", w) for w in low[: m.start()].split()[-1:]]
            after = [re.sub(r"[^a-z]", "", w) for w in low[m.end():].split()[:1]]
            if before and before[0] in _SOUP_NOT_BEFORE:
                continue
            if after and after[0] in _SOUP_NOT_AFTER:
                continue
            return True
    return False


def _matches(user: frozenset, ing: frozenset) -> bool:
    """Does what the user typed cover this recipe ingredient?

    chicken ~ chicken breast (extra words are fine),
    but chicken !~ chicken broth (extra word turns it into another product).
    """
    if not user or not ing:
        return False
    if user == ing:
        return True
    for compound in _COMPOUNDS:
        # one side is the compound food, the other side only shares part of it
        if (compound <= user) != (compound <= ing) and (user & compound) and (ing & compound):
            return False
    if user < ing:
        return not ((ing - user) & _PROCESSED)
    if ing < user:
        return not ((user - ing) & _PROCESSED)
    return False


def compare_ingredients(user_ingredients, recipe_ingredients, assume_pantry: bool = True) -> dict:
    """Split a recipe's ingredients into what the user has and what is missing."""
    user = [normalize(u) for u in user_ingredients]
    have, missing = [], []
    for ing in recipe_ingredients:
        norm = normalize(ing)
        if assume_pantry and _is_pantry(ing):
            continue
        if any(_matches(u, norm) for u in user):
            have.append(ing)
        else:
            missing.append(ing)
    total = len(have) + len(missing)
    coverage = len(have) / total if total else 0.0
    return {"have": have, "missing": missing, "coverage": round(coverage, 2)}


def nutrition_per_serving(recipe: dict) -> dict:
    """Nutrition values as given by the dataset (treated as per-serving, approximate)."""
    return {
        "calories": round(float(recipe["calories"])),
        "protein_g": round(float(recipe["protein_g"]), 1),
        "carbs_g": round(float(recipe["carbs_g"]), 1),
        "fat_g": round(float(recipe["fat_g"]), 1),
        "sugar_g": round(float(recipe["sugar_g"]), 1),
    }


def shopping_list(missing_lists) -> list:
    """Merge the missing ingredients of several recipes without duplicates."""
    seen, out = set(), []
    for items in missing_lists:
        for item in items:
            key = normalize(item) or frozenset({str(item).lower()})
            if key not in seen:
                seen.add(key)
                out.append(item)
    return out


def _egypt_lines(recipe_id) -> dict:
    """name (Arabic or English) -> priced line of an Egyptian recipe."""
    e = egypt_store.get_recipe(recipe_id)
    out = {}
    for ar, en, line in zip(e["ingredients"], e["ingredients_en"], e["cost"]["lines"]):
        out.setdefault(ar, line)
        if en:
            out.setdefault(en, line)
    return out


def priced_shopping(recipes, lang: str = "ar") -> list:
    """Shopping list with an approximate EGP price next to each item.

    Items with the same name (ignoring "ال" and a section prefix like "للصلصة:") are merged across
    recipes and their prices added. Prices come from the recipe's own cost lines (the quantity the
    recipe needs, at the price map's price). Egyptian recipes only: other recipes have no prices, so
    their items are listed by name. An item whose price is unknown says so; it is never guessed,
    and the total only counts the priced items and says that.
    """
    ar = lang == "ar"
    merged, order, plain, plain_seen = {}, [], [], set()
    for r in recipes:
        lines = _egypt_lines(r["recipe_id"]) if egypt_store.is_egypt_id(r["recipe_id"]) else None
        for name in r.get("missing", []):
            if lines is None or name not in lines:
                key = normalize(name) or frozenset({str(name).lower()})
                if key not in plain_seen:
                    plain_seen.add(key)
                    plain.append(str(name))
                continue
            line = lines[name]
            clean = name.split(":", 1)[-1].strip() or name
            key = tuple(sorted(egypt_store._name_tokens(clean)))
            item = merged.get(key)
            if item is None:
                item = merged[key] = {"name": clean, "amounts": [], "cost": 0.0, "priced": True, "parts": []}
                order.append(key)
            if line.get("amount_text") and line["amount_text"] not in item["amounts"]:
                item["amounts"].append(line["amount_text"])
            if line.get("cost_egp") is None:
                item["priced"] = False
            else:
                item["cost"] += line["cost_egp"]
                item["parts"].append({"cost": line["cost_egp"], "source": line.get("price_source"),
                                      "reliability": line.get("price_reliability"), "price_date": line.get("price_date")})
    out, total, unpriced, parts = [], 0.0, 0, []
    for key in order:
        it = merged[key]
        amount = f" ({' + '.join(it['amounts'])})" if it["amounts"] else ""
        if it["priced"]:
            total += it["cost"]
            parts += it["parts"]
            guess = any(p["source"] == "estimated" for p in it["parts"])
            price = (f"{it['cost']:.2f} جنيه تقريبًا" + (" (تقديري)" if guess else "")) if ar else (
                f"about {it['cost']:.2f} EGP" + (" (estimated)" if guess else ""))
        else:
            unpriced += 1
            price = "السعر غير متاح" if ar else "price not available"
        out.append(f"{it['name']}{amount} - {price}" if ar else f"{it['name']}{amount}: {price}")
    out += plain
    if order and total > 0:
        note = ""
        if unpriced:
            note = " (من غير الأصناف اللي ملهاش سعر)" if ar else " (not counting items without a price)"
        rng = make_range(parts)
        if rng:
            shown = f"{range_text(rng['low'], rng['high'], lang)} ({label_text(rng, lang)})"
        else:
            shown = f"{total:.2f} جنيه" if ar else f"{total:.2f} EGP"
        out.append(f"الإجمالي التقريبي: {shown}{note}" if ar else f"Approximate total: {shown}{note}")
    return out


def _used_count(user_ingredients, recipe_ingredients) -> int:
    """How many of the USER's ingredients does this recipe actually use?"""
    user = [normalize(u) for u in user_ingredients]
    ings = [normalize(i) for i in recipe_ingredients]
    return sum(1 for u in user if any(_matches(u, i) for i in ings))


def get_full_recipe(recipe_id) -> dict:
    """The stored recipe (Food.com via the retriever, or a curated Egyptian one)."""
    if egypt_store.is_egypt_id(recipe_id):
        return egypt_store.get_recipe(recipe_id)
    return get_recipe(recipe_id)


def get_instructions(recipe_id, lang: str = "en") -> list:
    """The recipe's steps, as plain strings. Fahrenheit is shown Celsius-first even when
    the stored data was prepared before the ingest conversion ran."""
    if egypt_store.is_egypt_id(recipe_id):
        return egypt_store.instructions(recipe_id, lang)
    return [fahrenheit_to_celsius(str(s)) for s in get_recipe(recipe_id)["instructions"]]


def _is_excluded(
    recipe_name, recipe_ingredients, exclude, instructions=None, check_soup=False
) -> bool:
    """True if the recipe's name, ingredients or steps contain an excluded ingredient.

    Allergen words (milk, egg, nut, wheat, ...) are expanded to their whole family,
    so 'milk' also excludes cheese, butter, cream, etc. The steps are scanned too,
    because some recipes mention an ingredient only there (e.g. 'serve with sour cream').
    With check_soup=True (used by the recipe search), a recipe that uses ready-made soup is
    also excluded for milk / dairy / wheat / gluten (see _canned_soup_in_steps).
    Hidden sources that are not in the lists (e.g. chocolate) are still not detected.
    """
    if not exclude:
        return False
    ings = [str(i) for i in recipe_ingredients]
    steps = [str(s) for s in instructions] if instructions else []
    texts = [normalize(recipe_name)] + [normalize(i) for i in ings]
    step_words = _words(" ".join(steps)) if steps else frozenset()
    raw = " ".join([str(recipe_name), *ings, *steps]).lower()
    for item in exclude:
        target = normalize(item)
        if not target:
            continue
        if any(target <= text for text in texts):
            return True
        if step_words and target <= step_words:
            return True
        family = frozenset().union(*(ALLERGEN_GROUPS.get(tok, frozenset()) for tok in target))
        if family and any(family & text for text in texts):
            return True
        if family and family & step_words:
            return True
        if any(p.search(raw) for tok in target for p in ALLERGEN_PHRASES.get(tok, [])):
            return True
    if check_soup and not _SOUP_WORD.search(str(recipe_name).lower()):
        wanted = set()
        for item in exclude:
            wanted |= set(normalize(item))
        if wanted & _SOUP_FAMILIES and _canned_soup_in_steps(ings + steps):
            return True
    return False


# --------------------------------------------------------------------------- #
# Substitutions: a small hand-written table (NOT exhaustive, culinary notes are
# general and were not tested in real recipes). The LLM only chooses among these
# candidates; the code removes anything that conflicts with the user's allergies.
# --------------------------------------------------------------------------- #
_SUB_IGNORE = frozenset(
    {
        "reduced", "sodium", "low", "fat", "free", "plain", "unsweetened", "pure",
        "light", "clove", "granulated", "yellow",
    }
)


def _sub_key(text: str) -> frozenset:
    return normalize(text) - _SUB_IGNORE


_CREAM_SUBS = [
    ("coconut milk", "richer texture with a slight coconut flavor"),
    ("yogurt", "thicker and tangy; stir it in off the heat so it does not curdle"),
    ("milk", "thinner result; simmer to reduce if you need it thicker"),
]
_BROTH_SUBS = [
    ("vegetable broth", "same use; milder flavor"),
    ("water", "add a bit more salt and seasoning"),
]
_WINE_SUBS = [
    ("chicken broth", "add a splash of lemon juice or vinegar for acidity"),
]

_RAW_SUBSTITUTIONS = {
    "butter": [
        ("olive oil", "works for cooking and baking; the flavor is different"),
        ("vegetable oil", "works for cooking and baking; the flavor is milder"),
        ("margarine", "usually a direct swap"),
    ],
    "milk": [
        ("almond milk", "similar texture; unsweetened works best in savory dishes"),
        ("oat milk", "creamy; fine for most recipes"),
        ("soy milk", "closest in protein; fine for most recipes"),
        ("water", "only when the recipe needs a little liquid; the result is less rich"),
    ],
    "heavy cream": _CREAM_SUBS,
    "cream": _CREAM_SUBS,
    "whipping cream": _CREAM_SUBS,
    "heavy whipping cream": _CREAM_SUBS,
    "buttermilk": [
        ("yogurt", "thin it with a little milk or water"),
        ("milk", "add a spoonful of lemon juice or vinegar and let it sit a few minutes"),
    ],
    "sour cream": [("yogurt", "the closest swap; slightly more tangy")],
    "egg": [
        ("banana", "mashed; for sweet baking such as cakes and muffins"),
        ("applesauce", "unsweetened; for sweet baking such as cakes and muffins"),
    ],
    "garlic": [("garlic powder", "use much less than fresh garlic")],
    "onion": [
        ("shallot", "milder and slightly sweeter"),
        ("scallion", "milder; use the white and green parts"),
        ("onion powder", "use much less than fresh onion"),
    ],
    "lemon juice": [
        ("lime juice", "same acidity, slightly different flavor"),
        ("white vinegar", "sharper; use less"),
    ],
    "lime juice": [("lemon juice", "same acidity, slightly different flavor")],
    "honey": [
        ("maple syrup", "similar sweetness"),
        ("sugar", "dissolve it in a little warm water first"),
    ],
    "brown sugar": [("sugar", "slightly less depth of flavor")],
    "sugar": [("honey", "sweeter and liquid; reduce other liquids a little")],
    "soy sauce": [
        ("coconut aminos", "slightly sweeter; soy-free and gluten-free"),
        ("tamari", "similar flavor; check the label if you avoid gluten"),
    ],
    "chicken broth": _BROTH_SUBS,
    "chicken stock": _BROTH_SUBS,
    "baking powder": [
        ("baking soda", "not a direct swap: use less, plus a little lemon juice or vinegar"),
    ],
    "cornstarch": [
        ("flour", "use about twice as much to thicken"),
        ("potato starch", "use the same amount to thicken"),
    ],
    "tomato paste": [("tomato sauce", "use more and simmer to thicken")],
    "basil": [("oregano", "different flavor; use a little less")],
    "thyme": [
        ("oregano", "use a little less"),
        ("marjoram", "similar and slightly sweeter"),
    ],
    "rosemary": [("thyme", "milder")],
    "parsley": [("cilantro", "different flavor")],
    "cilantro": [("parsley", "milder and less citrusy")],
    "dry white wine": _WINE_SUBS,
    "white wine": _WINE_SUBS,
}

SUBSTITUTIONS = {_sub_key(k): v for k, v in _RAW_SUBSTITUTIONS.items()}

# Plant milks are fine for a dairy allergy (but still checked for nut / soy allergies).
_PLANT_MILKS = {
    normalize(m) for m in ("almond milk", "oat milk", "soy milk", "coconut milk", "rice milk")
}
_DAIRY_WORDS = frozenset({"milk", "dairy", "lactose"})

# Substitutes that may contain an allergen the word lists cannot see.
_HIDDEN_RISK = {
    normalize("margarine"): {"milk", "dairy", "lactose"},
    normalize("oat milk"): {"gluten", "wheat"},
    normalize("tamari"): {"gluten", "wheat"},
}


def _substitute_blocked(name: str, exclude) -> bool:
    """True if this substitute conflicts with something the user must avoid."""
    if not exclude:
        return False
    norm = normalize(name)
    risk = _HIDDEN_RISK.get(norm, set())
    effective = []
    for item in exclude:
        target = normalize(item)
        if not target:
            continue
        if target & risk:
            return True
        if norm in _PLANT_MILKS and target <= _DAIRY_WORDS:
            continue  # plant milk is not dairy
        effective.append(item)
    return _is_excluded(name, [name], effective)


def substitute_candidates(missing_item, user_ingredients, exclude=None) -> list:
    """Allowed substitutes for one missing ingredient (empty if the table has none)."""
    user = [normalize(u) for u in user_ingredients]
    out = []
    for name, note in SUBSTITUTIONS.get(_sub_key(missing_item), []):
        if _substitute_blocked(name, exclude):
            continue
        norm = normalize(name)
        user_match = any(_matches(u, norm) for u in user)
        out.append(
            {
                "substitute": name,
                "note": note,
                "user_has": user_match or norm in _PANTRY,
                "_user_match": user_match,
            }
        )
    out.sort(key=lambda c: not c["_user_match"])  # stable: what you own comes first
    for c in out:
        c.pop("_user_match")
    return out


INTL_MAX_DISTANCE = 0.5   # cosine distance; farther than this is not "the same dish", so nothing is shown


def find_international_by_name(query: str, max_minutes=None, exclude=None, top_k: int = 3,
                               max_distance: float = INTL_MAX_DISTANCE) -> list:
    """International recipes close to a dish NAME (used only when no Egyptian recipe has that name).

    Real recipes from the local index only, never invented. Allergies are enforced; recipes farther than
    max_distance are dropped. Same shape as find_recipes() with nothing "have" (no ingredients given)."""
    if not query:
        return []
    
    out = []
    try:
        hits = search(query, n_results=15, max_minutes=max_minutes)
    except Exception:
        log.exception("international dish lookup unavailable")
        return []
    for hit in hits:
        if hit["distance"] is not None and hit["distance"] > max_distance:
            continue
        recipe = get_recipe(hit["recipe_id"])
        ings = list(recipe["ingredients"])
        if _is_excluded(recipe["name"], ings, exclude, [str(s) for s in recipe["instructions"]], check_soup=True):
            continue
        cmp = compare_ingredients([], ings)
        out.append({"recipe_id": hit["recipe_id"], "name": recipe["name"], "category": recipe["category"],
                    "total_minutes": hit["total_minutes"], "servings": int(recipe["servings"]),
                    "nutrition": nutrition_per_serving(recipe), "used": 0, "have": cmp["have"],
                    "missing": cmp["missing"], "coverage": cmp["coverage"], "distance": hit["distance"]})
        if len(out) >= top_k:
            break
    return out


def find_recipes(
    ingredients, max_minutes=None, exclude=None, top_k: int = 5, candidates: int = 40,
    lang: str = "en",
) -> list:
    """Search the index, compare ingredients, and rank recipes.

    Ranking: uses the most of the user's ingredients first, then fewest missing items,
    then highest coverage, then closest semantic match.
    Recipes containing an excluded ingredient (or its allergen family) are dropped.
    The curated Egyptian recipes (egypt_store) are searched too and merged into the
    same ranking; they carry an approximate EGP cost (cost_text).
    """
    query = "Ingredients: " + ", ".join(ingredients)
    min_used = min(2, len(ingredients))
    
    results = []
    try:
        hits = search(query, n_results=candidates, max_minutes=max_minutes)
    except Exception:  # no international index yet: Egyptian recipes only
        log.exception("international recipe search unavailable")
        hits = []
    for hit in hits:
        recipe = get_recipe(hit["recipe_id"])
        recipe_ings = list(recipe["ingredients"])
        steps = [str(s) for s in recipe["instructions"]]
        if _is_excluded(recipe["name"], recipe_ings, exclude, steps, check_soup=True):
            continue
        used = _used_count(ingredients, recipe_ings)
        if used < min_used:
            continue
        cmp = compare_ingredients(ingredients, recipe_ings)
        results.append(
            {
                "recipe_id": hit["recipe_id"],
                "name": recipe["name"],
                "category": recipe["category"],
                "total_minutes": hit["total_minutes"],
                "servings": int(recipe["servings"]),
                "nutrition": nutrition_per_serving(recipe),
                "used": used,
                "have": cmp["have"],
                "missing": cmp["missing"],
                "coverage": cmp["coverage"],
                "distance": hit["distance"],
            }
        )
    try:
        results += egypt_store.find(
            ingredients, max_minutes=max_minutes, exclude=exclude, top_k=top_k, lang=lang
        )
    except Exception:  # the English index still answers if the Egyptian data is missing
        log.exception("Egyptian recipe search skipped")
    results.sort(
        key=lambda r: (
            -r["used"], len(r["missing"]), -r["coverage"],
            r["distance"] if r["distance"] is not None else 0.5,
        )
    )
    return results[:top_k]
