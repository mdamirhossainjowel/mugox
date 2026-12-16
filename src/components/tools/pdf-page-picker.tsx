"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { formatPageRanges } from "@/lib/tools/page-ranges";
import type { loadPdfDocument } from "@/lib/tools/pdfjs-client";

type PdfDocument = Awaited<ReturnType<typeof loadPdfDocument>>;

/** Thumbnails are drawn one at a time so a long PDF does not freeze the page while it loads. */
let renderQueue: Promise<unknown> = Promise.resolve();
function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = renderQueue.then(job, job);
  renderQueue = run.catch(() => undefined);
  return run;
}

const THUMB_CSS_WIDTH = 120;

function PageThumb({
  pdf,
  index,
  selected,
  variant,
  label,
  onToggle,
}: {
  pdf: PdfDocument;
  index: number;
  selected: boolean;
  variant: "keep" | "remove";
  label: string;
  onToggle: (index: number) => void;
}) {
  const wrapperRef = React.useRef<HTMLButtonElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [aspect, setAspect] = React.useState(3 / 4);
  // Remember WHICH document the thumbnail was drawn for, so choosing a new PDF redraws it.
  const [drawnFor, setDrawnFor] = React.useState<PdfDocument | null>(null);
  const drawn = drawnFor === pdf;

  // Draw the thumbnail only once it scrolls into view.
  React.useEffect(() => {
    const el = wrapperRef.current;
    if (!el || drawn) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        void enqueue(async () => {
          if (cancelled) return;
          const page = await pdf.getPage(index + 1);
          const natural = page.getViewport({ scale: 1 });
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const viewport = page.getViewport({ scale: (THUMB_CSS_WIDTH * dpr) / natural.width });
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext("2d");
          if (!canvas || !ctx || cancelled) return;
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          setAspect(viewport.width / viewport.height);
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          page.cleanup();
          if (!cancelled) setDrawnFor(pdf);
        }).catch(() => undefined);
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [pdf, index, drawn]);

  const remove = variant === "remove";
  return (
    <button
      ref={wrapperRef}
      type="button"
      onClick={() => onToggle(index)}
      aria-pressed={selected}
      aria-label={label}
      className={cn(
        "group relative overflow-hidden rounded-lg border-2 bg-white text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        selected ? (remove ? "border-danger" : "border-accent") : "border-border hover:border-border-strong",
      )}
    >
      <div style={{ aspectRatio: aspect }} className="w-full">
        <canvas ref={canvasRef} className={cn("block h-full w-full object-contain", remove && selected && "opacity-40")} />
      </div>
      <span
        className={cn(
          "absolute left-1.5 top-1.5 flex size-5 items-center justify-center rounded-full text-white shadow",
          selected ? (remove ? "bg-danger" : "bg-accent") : "bg-black/35 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
        )}
        aria-hidden="true"
      >
        {selected && remove ? <X className="size-3" /> : <Check className="size-3" />}
      </span>
      <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1.5 text-[11px] font-medium text-white" dir="ltr">
        {index + 1}
      </span>
    </button>
  );
}

interface PdfPageSelectorProps {
  pdf: PdfDocument;
  pageCount: number;
  /** The text in the page-range box; it is the single source of truth. */
  value: string;
  onChange: (value: string) => void;
  /** Zero-based pages the current text selects (empty while the text is empty or invalid). */
  selected: number[];
  /** "keep": selected pages are the ones wanted. "remove": selected pages are the ones to delete. */
  variant: "keep" | "remove";
  label: string;
  placeholder: string;
  hint: string;
  error: string | null;
  summary: string | null;
}

/**
 * Page-range box plus clickable thumbnails of every page, kept in step with each other:
 * type "1-3, 5" and those thumbnails light up; click a thumbnail and the text updates.
 */
export function PdfPageSelector({ pdf, pageCount, value, onChange, selected, variant, label, placeholder, hint, error, summary }: PdfPageSelectorProps) {
  const t = useTranslations("tools.common");
  const selectedSet = React.useMemo(() => new Set(selected), [selected]);

  function setPages(pages: number[]) {
    onChange(formatPageRanges(pages));
  }
  function toggle(index: number) {
    const next = new Set(selectedSet);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    setPages(Array.from(next));
  }
  const all = Array.from({ length: pageCount }, (_, i) => i);

  return (
    <div className="space-y-3">
      <div>
        <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{label}</Label>
        <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode="text" dir="ltr" />
        <p className="mt-1.5 text-xs text-ink-faint">{hint}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setPages(all)}>
          {t("pickerSelectAll")}
        </Button>
        <Button size="sm" variant="outline" onClick={() => setPages(all.filter((i) => i % 2 === 0))}>
          {t("pickerOdd")}
        </Button>
        <Button size="sm" variant="outline" onClick={() => setPages(all.filter((i) => i % 2 === 1))}>
          {t("pickerEven")}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => onChange("")} disabled={value === ""}>
          {t("pickerClear")}
        </Button>
      </div>

      <p className="text-xs text-ink-muted">{t("pickerHint")}</p>
      <div className="grid max-h-[420px] grid-cols-3 gap-2.5 overflow-y-auto rounded-lg bg-surface-raised p-2.5 sm:grid-cols-4 md:grid-cols-5">
        {all.map((index) => (
          <PageThumb
            key={index}
            pdf={pdf}
            index={index}
            selected={selectedSet.has(index)}
            variant={variant}
            label={t("pickerPage", { page: index + 1 })}
            onToggle={toggle}
          />
        ))}
      </div>

      {error && (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      )}
      {summary && !error && <p className="text-xs font-medium text-ink">{summary}</p>}
    </div>
  );
}
