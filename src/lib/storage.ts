import { AppStorageData, Ingredient, IngredientUnit, MenuRecipe } from "@/types/hpp";

export const STORAGE_KEY = "hitungresep_hpp_data_v1";
export const APP_VERSION = "1.1";

const VALID_UNITS = new Set<IngredientUnit>([
  "gr",
  "ml",
  "butir",
  "pcs",
  "sdm",
  "sdt",
]);

export function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyIngredient(): Ingredient {
  return {
    id: createId("ing"),
    name: "",
    buy_price: 0,
    package_qty: 0,
    recipe_qty: 0,
    unit: "gr",
  };
}

export function createNewMenu(name: string, withInitialIngredient = true): MenuRecipe {
  return {
    id: createId("menu"),
    name: name.trim() || "Menu Baru",
    yield_count: 0,
    yield_unit: "porsi",
    extra_cost: 0,
    updated_at: new Date().toISOString(),
    ingredients: withInitialIngredient ? [createEmptyIngredient()] : [],
  };
}

export function createEmptyAppData(): AppStorageData {
  return {
    app_version: APP_VERSION,
    active_menu_id: null,
    menus: [],
  };
}

function sanitizeIngredient(raw: unknown): Ingredient | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const rawUnit = typeof obj.unit === "string" ? (obj.unit as IngredientUnit) : "gr";
  return {
    id: typeof obj.id === "string" && obj.id ? obj.id : createId("ing"),
    name: typeof obj.name === "string" ? obj.name : "",
    buy_price: typeof obj.buy_price === "number" && Number.isFinite(obj.buy_price) ? Math.max(0, obj.buy_price) : 0,
    package_qty: typeof obj.package_qty === "number" && Number.isFinite(obj.package_qty) ? Math.max(0, obj.package_qty) : 0,
    recipe_qty: typeof obj.recipe_qty === "number" && Number.isFinite(obj.recipe_qty) ? Math.max(0, obj.recipe_qty) : 0,
    unit: VALID_UNITS.has(rawUnit) ? rawUnit : "gr",
  };
}

function sanitizeMenu(raw: unknown): MenuRecipe | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const ingredientsRaw = Array.isArray(obj.ingredients) ? obj.ingredients : [];
  const ingredients = ingredientsRaw
    .map(sanitizeIngredient)
    .filter((item): item is Ingredient => item !== null);

  return {
    id: typeof obj.id === "string" && obj.id ? obj.id : createId("menu"),
    name: typeof obj.name === "string" && obj.name.trim() ? obj.name : "Menu Tanpa Nama",
    yield_count:
      typeof obj.yield_count === "number" && Number.isFinite(obj.yield_count)
        ? Math.max(0, obj.yield_count)
        : 0,
    yield_unit:
      typeof obj.yield_unit === "string" && obj.yield_unit.trim()
        ? obj.yield_unit
        : "porsi",
    extra_cost:
      typeof obj.extra_cost === "number" && Number.isFinite(obj.extra_cost)
        ? Math.max(0, obj.extra_cost)
        : 0,
    updated_at:
      typeof obj.updated_at === "string" && obj.updated_at
        ? obj.updated_at
        : new Date().toISOString(),
    ingredients,
  };
}

export function loadStorageData(): AppStorageData {
  if (typeof window === "undefined") {
    return createEmptyAppData();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyAppData();
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const menusRaw = Array.isArray(parsed.menus) ? parsed.menus : [];
    const menus = menusRaw
      .map(sanitizeMenu)
      .filter((item): item is MenuRecipe => item !== null);

    const activeId =
      typeof parsed.active_menu_id === "string" &&
      menus.some((m) => m.id === parsed.active_menu_id)
        ? parsed.active_menu_id
        : menus[0]?.id ?? null;

    return {
      app_version: APP_VERSION,
      active_menu_id: activeId,
      menus,
    };
  } catch {
    return createEmptyAppData();
  }
}

export function saveStorageData(data: AppStorageData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota / private browsing errors gracefully
  }
}

export function clearAllStorageData(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.clear();
  } catch {
    // Ignore storage errors
  }
}
