"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { downloadBlob } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { defaultInvoiceData, createInvoiceItem, calculateTotals, generateInvoicePdf, type InvoiceData } from "./invoice-generator";

const TOOL_SLUG = "invoice-generator";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{label}</Label>
      {children}
    </div>
  );
}

export default function InvoiceGeneratorTool() {
  const t = useTranslations("tools.invoice_generator");
  const { trackStarted, trackCompleted, trackDownload } = useToolTracking(TOOL_SLUG);

  const [data, setData] = React.useState<InvoiceData>(() => defaultInvoiceData());
  const startedRef = React.useRef(false);

  function update<K extends keyof InvoiceData>(key: K, value: InvoiceData[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
    if (!startedRef.current) {
      startedRef.current = true;
      void trackStarted();
    }
  }

  function updateItem(id: string, field: "name" | "qty" | "unitPrice", value: string | number) {
    setData((prev) => ({ ...prev, items: prev.items.map((it) => (it.id === id ? { ...it, [field]: value } : it)) }));
  }

  function addItem() {
    setData((prev) => ({ ...prev, items: [...prev.items, createInvoiceItem()] }));
  }

  function removeItem(id: string) {
    setData((prev) => (prev.items.length > 1 ? { ...prev, items: prev.items.filter((it) => it.id !== id) } : prev));
  }

  function reset() {
    setData(defaultInvoiceData());
    startedRef.current = false;
  }

  function handleDownload() {
    const blob = generateInvoicePdf(data);
    downloadBlob(blob, `${data.invoiceNumber || "invoice"}.pdf`);
    trackCompleted();
    trackDownload();
  }

  const totals = calculateTotals(data);

  return (
    <Card className="space-y-6 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          <p className="text-sm font-semibold text-ink">{t("fromLabel")}</p>
          <Field label={t("companyName")}>
            <Input value={data.companyName} onChange={(e) => update("companyName", e.target.value)} placeholder={t("companyNamePlaceholder")} />
          </Field>
          <Field label={t("address")}>
            <Textarea value={data.companyAddress} onChange={(e) => update("companyAddress", e.target.value)} className="min-h-[70px] text-sm" />
          </Field>
          <Field label={t("email")}>
            <Input type="email" value={data.companyEmail} onChange={(e) => update("companyEmail", e.target.value)} />
          </Field>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-ink">{t("billToLabel")}</p>
          <Field label={t("clientName")}>
            <Input value={data.clientName} onChange={(e) => update("clientName", e.target.value)} placeholder={t("clientNamePlaceholder")} />
          </Field>
          <Field label={t("address")}>
            <Textarea value={data.clientAddress} onChange={(e) => update("clientAddress", e.target.value)} className="min-h-[70px] text-sm" />
          </Field>
          <Field label={t("email")}>
            <Input type="email" value={data.clientEmail} onChange={(e) => update("clientEmail", e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t("invoiceNumber")}>
          <Input value={data.invoiceNumber} onChange={(e) => update("invoiceNumber", e.target.value)} />
        </Field>
        <Field label={t("issueDate")}>
          <Input type="date" value={data.issueDate} onChange={(e) => update("issueDate", e.target.value)} />
        </Field>
        <Field label={t("dueDate")}>
          <Input type="date" value={data.dueDate} onChange={(e) => update("dueDate", e.target.value)} />
        </Field>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">{t("itemsLabel")}</p>
        {data.items.map((item) => (
          <div key={item.id} className="flex items-end gap-2">
            <div className="flex-1">
              <Input value={item.name} onChange={(e) => updateItem(item.id, "name", e.target.value)} placeholder={t("itemNamePlaceholder")} />
            </div>
            <div className="w-16">
              <Input
                type="number"
                min={0}
                value={item.qty}
                onChange={(e) => updateItem(item.id, "qty", Number(e.target.value))}
                aria-label={t("qty")}
              />
            </div>
            <div className="w-24">
              <Input
                type="number"
                min={0}
                value={item.unitPrice}
                onChange={(e) => updateItem(item.id, "unitPrice", Number(e.target.value))}
                aria-label={t("unitPrice")}
              />
            </div>
            {data.items.length > 1 && (
              <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)} aria-label={t("removeItem")}>
                <Trash2 className="size-3.5" />
              </Button>
            )}
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={addItem}>
          <Plus className="size-3.5" />
          {t("addItem")}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t("taxPercent")}>
          <Input type="number" min={0} value={data.taxPercent} onChange={(e) => update("taxPercent", Number(e.target.value))} />
        </Field>
        <Field label={t("discountPercent")}>
          <Input type="number" min={0} value={data.discountPercent} onChange={(e) => update("discountPercent", Number(e.target.value))} />
        </Field>
        <Field label={t("shipping")}>
          <Input type="number" min={0} value={data.shipping} onChange={(e) => update("shipping", Number(e.target.value))} />
        </Field>
      </div>

      <Field label={t("notes")}>
        <Textarea value={data.notes} onChange={(e) => update("notes", e.target.value)} className="min-h-[70px] text-sm" placeholder={t("notesPlaceholder")} />
      </Field>

      <div className="space-y-2 rounded-xl border border-border p-4">
        <div className="flex justify-between text-sm text-ink-muted">
          <span>{t("subtotal")}</span>
          <span>{data.currencySymbol}{totals.subtotal.toFixed(2)}</span>
        </div>
        {data.discountPercent > 0 && (
          <div className="flex justify-between text-sm text-ink-muted">
            <span>{t("discount")}</span>
            <span>-{data.currencySymbol}{totals.discountAmount.toFixed(2)}</span>
          </div>
        )}
        {data.taxPercent > 0 && (
          <div className="flex justify-between text-sm text-ink-muted">
            <span>{t("tax")}</span>
            <span>{data.currencySymbol}{totals.taxAmount.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-border pt-2 text-base font-semibold text-ink">
          <span>{t("total")}</span>
          <span>{data.currencySymbol}{totals.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleDownload}>
          <Download className="size-3.5" />
          {t("downloadButton")}
        </Button>
        <Button variant="ghost" onClick={reset}>
          <RotateCcw className="size-3.5" />
          {t("reset")}
        </Button>
      </div>
    </Card>
  );
}
