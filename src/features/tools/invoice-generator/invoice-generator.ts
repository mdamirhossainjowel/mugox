import { jsPDF } from "jspdf";

export interface InvoiceItem {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface InvoiceData {
  companyName: string;
  companyAddress: string;
  companyEmail: string;
  clientName: string;
  clientAddress: string;
  clientEmail: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  taxPercent: number;
  discountPercent: number;
  shipping: number;
  notes: string;
  currencySymbol: string;
}

let idCounter = 0;
export function createInvoiceItem(): InvoiceItem {
  idCounter += 1;
  return { id: String(idCounter), name: "", qty: 1, unitPrice: 0 };
}

export function defaultInvoiceData(): InvoiceData {
  const today = new Date();
  const due = new Date(today);
  due.setDate(due.getDate() + 14);
  return {
    companyName: "",
    companyAddress: "",
    companyEmail: "",
    clientName: "",
    clientAddress: "",
    clientEmail: "",
    invoiceNumber: `INV-${today.getFullYear()}-001`,
    issueDate: today.toISOString().split("T")[0],
    dueDate: due.toISOString().split("T")[0],
    items: [createInvoiceItem()],
    taxPercent: 0,
    discountPercent: 0,
    shipping: 0,
    notes: "",
    currencySymbol: "$",
  };
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
}

export function calculateTotals(data: InvoiceData): InvoiceTotals {
  const subtotal = data.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  const discountAmount = (subtotal * data.discountPercent) / 100;
  const taxable = subtotal - discountAmount;
  const taxAmount = (taxable * data.taxPercent) / 100;
  const total = taxable + taxAmount + data.shipping;
  return { subtotal, discountAmount, taxAmount, total };
}

function money(symbol: string, value: number): string {
  return `${symbol}${value.toFixed(2)}`;
}

export function generateInvoicePdf(data: InvoiceData): Blob {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const MARGIN = 48;
  const WIDTH = 595.28;
  let y = MARGIN;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("INVOICE", MARGIN, y);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(data.invoiceNumber, WIDTH - MARGIN, y - 4, { align: "right" });
  y += 20;
  doc.text(`Issued: ${data.issueDate}   Due: ${data.dueDate}`, WIDTH - MARGIN, y, { align: "right" });
  y += 30;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("From", MARGIN, y);
  doc.text("Bill To", MARGIN + 280, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  const fromLines = [data.companyName, ...data.companyAddress.split("\n"), data.companyEmail].filter(Boolean);
  const toLines = [data.clientName, ...data.clientAddress.split("\n"), data.clientEmail].filter(Boolean);
  const maxLines = Math.max(fromLines.length, toLines.length);
  for (let i = 0; i < maxLines; i++) {
    if (fromLines[i]) doc.text(fromLines[i], MARGIN, y);
    if (toLines[i]) doc.text(toLines[i], MARGIN + 280, y);
    y += 14;
  }
  y += 20;

  // Table header
  doc.setFillColor(240, 240, 240);
  doc.rect(MARGIN, y, WIDTH - MARGIN * 2, 22, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Item", MARGIN + 8, y + 15);
  doc.text("Qty", MARGIN + 300, y + 15);
  doc.text("Unit Price", MARGIN + 360, y + 15);
  doc.text("Amount", WIDTH - MARGIN - 8, y + 15, { align: "right" });
  y += 22;

  doc.setFont("helvetica", "normal");
  data.items.forEach((item) => {
    if (!item.name) return;
    const amount = item.qty * item.unitPrice;
    doc.text(item.name, MARGIN + 8, y + 15);
    doc.text(String(item.qty), MARGIN + 300, y + 15);
    doc.text(money(data.currencySymbol, item.unitPrice), MARGIN + 360, y + 15);
    doc.text(money(data.currencySymbol, amount), WIDTH - MARGIN - 8, y + 15, { align: "right" });
    y += 22;
    doc.setDrawColor(230, 230, 230);
    doc.line(MARGIN, y, WIDTH - MARGIN, y);
  });

  y += 20;
  const totals = calculateTotals(data);
  const totalsX = WIDTH - MARGIN - 8;
  const labelX = MARGIN + 300;

  doc.setFontSize(10);
  doc.text("Subtotal", labelX, y);
  doc.text(money(data.currencySymbol, totals.subtotal), totalsX, y, { align: "right" });
  y += 16;

  if (data.discountPercent > 0) {
    doc.text(`Discount (${data.discountPercent}%)`, labelX, y);
    doc.text(`-${money(data.currencySymbol, totals.discountAmount)}`, totalsX, y, { align: "right" });
    y += 16;
  }
  if (data.taxPercent > 0) {
    doc.text(`Tax (${data.taxPercent}%)`, labelX, y);
    doc.text(money(data.currencySymbol, totals.taxAmount), totalsX, y, { align: "right" });
    y += 16;
  }
  if (data.shipping > 0) {
    doc.text("Shipping", labelX, y);
    doc.text(money(data.currencySymbol, data.shipping), totalsX, y, { align: "right" });
    y += 16;
  }

  y += 4;
  doc.setDrawColor(0, 0, 0);
  doc.line(labelX, y, WIDTH - MARGIN, y);
  y += 18;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Total", labelX, y);
  doc.text(money(data.currencySymbol, totals.total), totalsX, y, { align: "right" });

  if (data.notes) {
    y += 40;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Notes", MARGIN, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    const wrapped = doc.splitTextToSize(data.notes, WIDTH - MARGIN * 2) as string[];
    wrapped.forEach((line) => {
      doc.text(line, MARGIN, y);
      y += 13;
    });
  }

  return doc.output("blob");
}
