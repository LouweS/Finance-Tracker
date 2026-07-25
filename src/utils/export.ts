import type { Transaction } from "@/types";
import { formatDate } from "@/utils/format";

export function exportToCSV(
  transactions: Transaction[],
  filename = "transactions.csv"
): void {
  const headers = ["Date", "Type", "Category", "Description", "Amount"];
  const rows = transactions.map((t) => [
    t.date,
    t.type,
    t.category,
    t.description ?? "",
    t.amount.toString(),
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    ),
  ].join("\n");

  downloadFile(csvContent, filename, "text/csv;charset=utf-8;");
}

export function exportReportToCSV(
  data: Record<string, string | number>[],
  filename = "report.csv"
): void {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const rows = data.map((row) => headers.map((h) => row[h]));

  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    ),
  ].join("\n");

  downloadFile(csvContent, filename, "text/csv;charset=utf-8;");
}

export async function exportToPDF(
  title: string,
  transactions: Transaction[],
  stats: Record<string, string>,
  filename = "report.pdf"
): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFontSize(20);
  doc.setTextColor(99, 102, 241);
  doc.text(title, pageWidth / 2, 20, { align: "center" });

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated on ${formatDate(new Date().toISOString())}`, pageWidth / 2, 28, {
    align: "center",
  });

  let yPos = 40;
  doc.setFontSize(12);
  doc.setTextColor(0);

  Object.entries(stats).forEach(([key, value]) => {
    doc.text(`${key}: ${value}`, 14, yPos);
    yPos += 8;
  });

  autoTable(doc, {
    startY: yPos + 5,
    head: [["Date", "Type", "Category", "Description", "Amount"]],
    body: transactions.slice(0, 50).map((t) => [
      t.date,
      t.type,
      t.category,
      t.description ?? "-",
      `$${Number(t.amount).toFixed(2)}`,
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [99, 102, 241] },
  });

  doc.save(filename);
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
