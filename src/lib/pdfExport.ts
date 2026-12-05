import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { MenuRecipe } from "@/types/hpp";
import {
  calcIngredientCost,
  calcMenuTotals,
  formatQty,
  formatRupiah,
} from "./calculations";

export function buildPdfFileName(menuName: string): string {
  const safeName = (menuName.trim() || "Menu")
    .replace(/[^a-zA-Z0-9\s_-]/g, "")
    .trim()
    .replace(/\s+/g, "_");
  return `HPP_${safeName || "Menu"}.pdf`;
}

export function buildWhatsAppSummaryText(
  menu: MenuRecipe,
  includeAttachHint = false
): string {
  const totals = calcMenuTotals(menu);
  const unitLabel = menu.yield_unit.trim() || "porsi";

  const lines: string[] = [
    `*Rincian HPP: ${menu.name}*`,
    `Tanggal: ${new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })}`,
    "",
    "*Daftar Bahan:*",
  ];

  if (menu.ingredients.length === 0) {
    lines.push("- (Belum ada bahan)");
  } else {
    menu.ingredients.forEach((ing, idx) => {
      const cost = calcIngredientCost(
        ing.buy_price,
        ing.package_qty,
        ing.recipe_qty
      );
      const name = ing.name.trim() || `Bahan ${idx + 1}`;
      lines.push(
        `${idx + 1}. ${name} (${formatQty(ing.recipe_qty)} ${ing.unit}) = ${formatRupiah(cost)}`
      );
    });
  }

  lines.push("");
  lines.push(`Subtotal Bahan Baku: ${formatRupiah(totals.subtotalIngredients)}`);

  if (totals.extraCost > 0) {
    lines.push(`Biaya Tambahan: ${formatRupiah(totals.extraCost)}`);
  }

  lines.push(`*Total Modal (HPP): ${formatRupiah(totals.totalHpp)}*`);

  if (menu.yield_count > 0 && totals.hppPerUnit > 0) {
    lines.push(
      `*Modal per ${unitLabel} (${formatQty(menu.yield_count)} ${unitLabel}): ${formatRupiah(totals.hppPerUnit)}*`
    );
  }

  if (includeAttachHint) {
    lines.push("");
    lines.push("_(File PDF rincian terlampir)_");
  }

  lines.push("");
  lines.push("_Dihitung menggunakan HitungResep_");

  return lines.join("\n");
}

export function buildWhatsAppUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function generateHppPdf(menu: MenuRecipe): {
  doc: jsPDF;
  blob: Blob;
  fileName: string;
} {
  const totals = calcMenuTotals(menu);
  const fileName = buildPdfFileName(menu.name);
  const unitLabel = menu.yield_unit.trim() || "porsi";

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;

  // Top Accent Banner
  doc.setFillColor(217, 119, 6); // amber-600
  doc.rect(0, 0, pageWidth, 6, "F");

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(180, 83, 9); // amber-700
  doc.text("HITUNGRESEP  •  RINCIAN MODAL RESEP", marginX, 16);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(28, 25, 23); // stone-900
  const titleLines = doc.splitTextToSize(
    `Rincian HPP: ${menu.name}`,
    pageWidth - marginX * 2
  );
  doc.text(titleLines, marginX, 24);

  const afterTitleY = 24 + (titleLines.length - 1) * 7 + 6;

  const printDate = new Date().toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(87, 83, 78); // stone-600
  doc.text(`Tanggal Cetak: ${printDate} WIB`, marginX, afterTitleY);

  let tableStartY = afterTitleY + 7;
  if (menu.yield_count > 0) {
    doc.text(
      `Estimasi Hasil Jadi: ${formatQty(menu.yield_count)} ${unitLabel}`,
      marginX,
      afterTitleY + 5.5
    );
    tableStartY = afterTitleY + 12;
  }

  // Table Rows
  const tableBody =
    menu.ingredients.length > 0
      ? menu.ingredients.map((ing, idx) => {
          const cost = calcIngredientCost(
            ing.buy_price,
            ing.package_qty,
            ing.recipe_qty
          );
          return [
            String(idx + 1),
            ing.name.trim() || `Bahan ${idx + 1}`,
            `${formatRupiah(ing.buy_price)}\n(${formatQty(ing.package_qty)} ${ing.unit})`,
            `${formatQty(ing.recipe_qty)} ${ing.unit}`,
            formatRupiah(cost),
          ];
        })
      : [["-", "Belum ada daftar bahan", "-", "-", "Rp 0"]];

  autoTable(doc, {
    startY: tableStartY,
    margin: { left: marginX, right: marginX, bottom: 22 },
    head: [["No", "Nama Bahan", "Harga Beli", "Takaran", "Biaya Terpakai"]],
    body: tableBody,
    theme: "grid",
    headStyles: {
      fillColor: [28, 25, 23],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9.5,
      cellPadding: 3.5,
    },
    bodyStyles: {
      fontSize: 9.5,
      textColor: [41, 37, 36],
      cellPadding: 3.2,
      valign: "middle",
    },
    alternateRowStyles: {
      fillColor: [250, 248, 245],
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 11 },
      1: { cellWidth: "auto" },
      2: { halign: "right", cellWidth: 38 },
      3: { halign: "right", cellWidth: 26 },
      4: { halign: "right", cellWidth: 34, fontStyle: "bold" },
    },
    didDrawPage: () => {
      // Watermark at bottom of every page
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(150, 150, 150);
      doc.text(
        "Dihitung menggunakan HitungResep",
        pageWidth / 2,
        pageHeight - 10,
        { align: "center" }
      );
    },
  });

  // Summary Block below table
  const lastTable = (
    doc as unknown as { lastAutoTable?: { finalY: number } }
  ).lastAutoTable;
  let summaryY = (lastTable?.finalY ?? tableStartY + 20) + 8;

  const summaryRowsCount =
    2 + (totals.extraCost > 0 ? 1 : 0) + (menu.yield_count > 0 ? 1 : 0);
  const summaryBoxHeight = summaryRowsCount * 8 + 10;

  if (summaryY + summaryBoxHeight > pageHeight - 18) {
    doc.addPage();
    summaryY = 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(150, 150, 150);
    doc.text(
      "Dihitung menggunakan HitungResep",
      pageWidth / 2,
      pageHeight - 10,
      { align: "center" }
    );
  }

  const boxWidth = pageWidth - marginX * 2;
  doc.setFillColor(246, 251, 248);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(marginX, summaryY, boxWidth, summaryBoxHeight, 2.5, 2.5, "FD");

  let lineY = summaryY + 8;
  const labelX = marginX + 5;
  const valueX = marginX + boxWidth - 5;

  // Subtotal Bahan Baku
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(68, 64, 60);
  doc.text("Subtotal Bahan Baku", labelX, lineY);
  doc.text(formatRupiah(totals.subtotalIngredients), valueX, lineY, {
    align: "right",
  });
  lineY += 7.5;

  // Biaya Tambahan (if > 0)
  if (totals.extraCost > 0) {
    doc.text("Biaya Tambahan / Operasional", labelX, lineY);
    doc.text(formatRupiah(totals.extraCost), valueX, lineY, { align: "right" });
    lineY += 7.5;
  }

  // Divider
  doc.setDrawColor(167, 243, 208);
  doc.line(labelX, lineY - 3.5, valueX, lineY - 3.5);

  // Total Modal (HPP) - Bold
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(6, 95, 70);
  doc.text("Total Modal (HPP)", labelX, lineY + 1);
  doc.text(formatRupiah(totals.totalHpp), valueX, lineY + 1, {
    align: "right",
  });
  lineY += 8;

  // Modal per Porsi/Toples (if yield_count > 0)
  if (menu.yield_count > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(4, 120, 87);
    doc.text(
      `Modal per ${unitLabel} (${formatQty(menu.yield_count)} ${unitLabel})`,
      labelX,
      lineY + 0.5
    );
    doc.text(formatRupiah(totals.hppPerUnit), valueX, lineY + 0.5, {
      align: "right",
    });
  }

  const blob = doc.output("blob");
  return { doc, blob, fileName };
}

export function downloadPdfOnly(menu: MenuRecipe): string {
  const { doc, fileName } = generateHppPdf(menu);
  doc.save(fileName);
  return fileName;
}

export type SharePdfResult =
  | { status: "shared"; fileName: string }
  | { status: "cancelled"; fileName: string }
  | { status: "fallback-downloaded"; fileName: string; whatsappUrl: string };

export async function sharePdfToWhatsApp(
  menu: MenuRecipe
): Promise<SharePdfResult> {
  const { doc, blob, fileName } = generateHppPdf(menu);
  const pdfFile = new File([blob], fileName, { type: "application/pdf" });
  const summaryText = buildWhatsAppSummaryText(menu, true);

  const canShareFiles =
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [pdfFile] });

  if (canShareFiles) {
    try {
      await navigator.share({
        files: [pdfFile],
        title: `Rincian HPP: ${menu.name}`,
        text: `Berikut rincian HPP resep ${menu.name} dari HitungResep.`,
      });
      return { status: "shared", fileName };
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return { status: "cancelled", fileName };
      }
      // Fall through to desktop/fallback mode on unexpected share error
    }
  }

  // Mode Fallback (Desktop / Browser Lama): auto-download PDF & prepare wa.me link
  doc.save(fileName);
  return {
    status: "fallback-downloaded",
    fileName,
    whatsappUrl: buildWhatsAppUrl(summaryText),
  };
}
