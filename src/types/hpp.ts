export type IngredientUnit = "gr" | "ml" | "butir" | "pcs" | "sdm" | "sdt";

export const INGREDIENT_UNITS: { value: IngredientUnit; label: string }[] = [
  { value: "gr", label: "gr" },
  { value: "ml", label: "ml" },
  { value: "butir", label: "butir" },
  { value: "pcs", label: "pcs" },
  { value: "sdm", label: "sdm" },
  { value: "sdt", label: "sdt" },
];

export interface Ingredient {
  id: string;
  name: string;
  buy_price: number;
  package_qty: number;
  recipe_qty: number;
  unit: IngredientUnit;
}

export interface MenuRecipe {
  id: string;
  name: string;
  yield_count: number;
  yield_unit: string;
  extra_cost: number;
  updated_at: string;
  ingredients: Ingredient[];
}

export interface AppStorageData {
  app_version: string;
  active_menu_id: string | null;
  menus: MenuRecipe[];
}

export interface MenuCostSummary {
  subtotalIngredients: number;
  extraCost: number;
  totalHpp: number;
  hppPerUnit: number;
}
