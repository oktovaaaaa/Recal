import type { Ingredient, MenuCostSummary, MenuRecipe } from "@/types/hpp";

/**
 * Hitung biaya terpakai per bahan baku:
 * (Takaran Resep / Berat Kemasan) * Harga Beli Kemasan
 * Dibulatkan ke Rupiah terdekat. Mengembalikan 0 jika input invalid / pembagi 0.
 */
export function calcIngredientCost(
  buyPrice: number,
  packageQty: number,
  recipeQty: number
): number {
  if (
    !Number.isFinite(buyPrice) ||
    !Number.isFinite(packageQty) ||
    !Number.isFinite(recipeQty) ||
    buyPrice <= 0 ||
    packageQty <= 0 ||
    recipeQty <= 0
  ) {
    return 0;
  }
  const result = (recipeQty / packageQty) * buyPrice;
  return Number.isFinite(result) ? Math.round(result) : 0;
}

/**
 * Hitung ringkasan biaya total & HPP per porsi untuk satu menu.
 */
export function calcMenuTotals(menu: MenuRecipe): MenuCostSummary {
  const subtotalIngredients = menu.ingredients.reduce(
    (sum: number, ing: Ingredient) =>
      sum + calcIngredientCost(ing.buy_price, ing.package_qty, ing.recipe_qty),
    0
  );

  const extraCost =
    Number.isFinite(menu.extra_cost) && menu.extra_cost > 0
      ? Math.round(menu.extra_cost)
      : 0;

  const totalHpp = subtotalIngredients + extraCost;

  const hppPerUnit =
    Number.isFinite(menu.yield_count) && menu.yield_count > 0
      ? Math.round(totalHpp / menu.yield_count)
      : 0;

  return {
    subtotalIngredients,
    extraCost,
    totalHpp,
    hppPerUnit,
  };
}

/**
 * Format angka ke mata uang Rupiah (contoh: Rp 41.500).
 */
export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp ${safe.toLocaleString("id-ID")}`;
}

/**
 * Format angka bulat dengan pemisah ribuan titik (contoh: 415.000).
 */
export function formatThousands(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "";
  return Math.round(value).toLocaleString("id-ID");
}

/**
 * Parse string input Rupiah berformat titik menjadi angka bulat.
 */
export function parseRupiahDigits(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Format angka desimal ringkas untuk tampilan takaran (maksimal 2 desimal, gaya Indonesia).
 */
export function formatQty(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  return Number(value.toFixed(2)).toLocaleString("id-ID", {
    maximumFractionDigits: 2,
  });
}

/**
 * Parse input desimal gaya Indonesia: titik (.) adalah pemisah ribuan, koma (,) adalah desimal.
 */
export function parseDecimalValue(raw: string): number {
  const withoutThousands = raw.replace(/\./g, "");
  const normalized = withoutThousands.replace(",", ".").replace(/[^0-9.]/g, "");
  if (!normalized) return 0;
  const parts = normalized.split(".");
  const clean =
    parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : normalized;
  const parsed = Number.parseFloat(clean);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

/**
 * Format angka atau draft input desimal dengan pemisah ribuan titik (.) dan desimal koma (,).
 */
export function formatDecimalDraft(raw: string): string {
  // Hapus titik pemisah ribuan lama & karakter selain angka/koma
  const cleaned = raw.replace(/\./g, "").replace(/[^0-9,]/g, "");
  if (!cleaned) return "";

  const commaIdx = cleaned.indexOf(",");
  if (commaIdx === -1) {
    const intNum = Number.parseInt(cleaned, 10);
    if (!Number.isFinite(intNum)) return "";
    return intNum.toLocaleString("id-ID");
  }

  const rawInt = cleaned.slice(0, commaIdx);
  const rawDec = cleaned.slice(commaIdx + 1).replace(/,/g, "");
  const intNum = rawInt ? Number.parseInt(rawInt, 10) : 0;
  const formattedInt = Number.isFinite(intNum)
    ? intNum.toLocaleString("id-ID")
    : "0";

  return `${formattedInt},${rawDec}`;
}
