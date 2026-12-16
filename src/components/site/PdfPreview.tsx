import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

/** Shows the pages of a generated PDF file exactly as they are in the file, on phones as well as desktops. */
export function PdfPreview({ bytes, label }: { bytes: Uint8Array; label: string }) {
  const holder = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    let cancelled = false;
    setState("loading");
    (async () => {
      try {
        const [pdfjs, worker] = await Promise.all([import("pdfjs-dist/legacy/build/pdf.mjs"), import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url")]);
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise; // a copy: the reader takes ownership of what it is given
        const canvases: HTMLCanvasElement[] = [];
        for (let n = 1; n <= doc.numPages; n++) {
          const page = await doc.getPage(n);
          const viewport = page.getViewport({ scale: 2 });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.className = "block h-auto w-full border border-border bg-white shadow-card";
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", `${label}, page ${n} of ${doc.numPages}`);
          canvas.dataset["testid"] = "quotation-page";
          await page.render({ canvas, viewport }).promise;
          canvases.push(canvas);
        }
        if (cancelled || !holder.current) return;
        holder.current.replaceChildren(...canvases);
        setState("ready");
      } catch (e) {
        console.error("Quotation preview failed", e);
        if (!cancelled) setState("failed");
      }
    })();
    return () => { cancelled = true; };
  }, [bytes, label]);
  return (
    <div>
      {state === "loading" && <p className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Preparing your quotation…</p>}
      {state === "failed" && <p role="alert" className="rounded-lg border border-border bg-white p-4 text-sm">The preview could not be shown on this device. Your quotation is ready: use Download PDF to open it.</p>}
      <div ref={holder} data-testid="quotation-preview" data-state={state} className="space-y-4" />
    </div>
  );
}
