import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Download, Loader2, Pencil, Printer, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendCateringQuotation } from "@/lib/catering-quote.functions";
import { computeQuote, quoteBlockers } from "@/lib/catering-quote";
import { quotationContent } from "@/lib/catering-quotation-doc";
import { useCateringQuote } from "./CateringQuoteContext";
import { PdfPreview } from "./PdfPreview";

type Pdf = { bytes: Uint8Array; blob: Blob; url: string; fileName: string };

function download(pdf: Pdf) {
  const a = document.createElement("a");
  a.href = pdf.url;
  a.download = pdf.fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** The preliminary quotation as a real PDF file: the preview, the download and the print-out all come from the same generated file. */
export function QuotationView() {
  const { request, issued, trap, view, editOrder, finish, setReference, reset } = useCateringQuote();
  const send = useServerFn(sendCateringQuotation);
  const [pdf, setPdf] = useState<Pdf | null>(null);
  const [pdfFailed, setPdfFailed] = useState(false);
  const [problem, setProblem] = useState<string[]>([]);
  const printFrame = useRef<HTMLIFrameElement | null>(null);
  const reference = issued?.reference, createdAt = issued?.createdAt;

  useEffect(() => {
    if (!reference || !createdAt) return;
    let cancelled = false, url = "";
    setPdf(null);
    setPdfFailed(false);
    (async () => {
      try {
        const { renderQuotationPdf } = await import("@/lib/catering-quotation-pdf");
        const content = quotationContent({ reference, createdAt, request, quote: computeQuote(request) });
        const bytes = await renderQuotationPdf(content);
        if (cancelled) return;
        const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
        url = URL.createObjectURL(blob);
        setPdf({ bytes, blob, url, fileName: content.fileName });
      } catch (e) {
        console.error("Quotation PDF failed", e);
        if (!cancelled) setPdfFailed(true);
      }
    })();
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); printFrame.current?.remove(); printFrame.current = null; };
  }, [reference, createdAt, request]);

  const onDownload = async () => {
    if (!pdf) return;
    // Phones save through the share sheet ("Save to Files"); everything else downloads the file directly.
    const file = new File([pdf.blob], pdf.fileName, { type: "application/pdf" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: pdf.fileName }); return; }
      catch (e) { if ((e as DOMException).name === "AbortError") return; }
    }
    download(pdf);
  };
  const onPrint = () => {
    if (!pdf) return;
    if (matchMedia("(pointer: coarse)").matches) { window.open(pdf.url, "_blank"); return; } // phones print from their own PDF viewer
    printFrame.current?.remove();
    const frame = document.createElement("iframe");
    frame.title = "Quotation print";
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    frame.onload = () => { frame.contentWindow?.focus(); frame.contentWindow?.print(); };
    frame.src = pdf.url;
    document.body.appendChild(frame);
    printFrame.current = frame;
  };

  const submit = useMutation({
    mutationFn: async () => {
      const blockers = quoteBlockers(request, new Date());
      if (blockers.length || !issued) return { ok: false as const, errors: blockers.length ? blockers : ["Please review your selection."] };
      return send({ data: { requestId: issued.requestId, reference: issued.reference, createdAt: issued.createdAt, trap, request } });
    },
    onSuccess: (res) => {
      if (!res.ok) { setProblem(res.errors); return; }
      if (res.emailed) { setProblem([]); finish(res.reference); return; }
      setReference(res.reference);
      setProblem([`Your catering inquiry ${res.reference} has been saved, but we couldn't email your preliminary quotation just now. You can download your PDF below and press Submit Catering Inquiry again shortly; it will not create a second inquiry.`]);
    },
    onError: () => setProblem(["We couldn't submit your inquiry. Please check your connection and try again."]),
  });
  const sent = view === "sent";
  const action = "h-auto min-h-11 px-5 py-2.5";
  return (
    <section aria-label="Your preliminary catering quotation" className="bg-background px-4 py-8 md:px-6 md:py-12">
      <div className="mx-auto max-w-[210mm]">
        {sent ? (
          <div data-testid="quotation-sent" className="mb-8 rounded-2xl border border-border bg-cream p-6 text-center md:p-8">
            <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden />
            <h1 className="mt-3 text-3xl font-bold text-primary">Thank you for choosing Zaki!</h1>
            <p className="mt-3">Your catering inquiry has been received, and a copy of your preliminary quotation has been sent to your email.</p>
            <p className="mt-2 text-muted-foreground">Our catering team will contact you personally to review your requirements and finalize the details of your event.</p>
            <p className="mt-2 text-muted-foreground">We look forward to catering your next gathering!</p>
            <p className="mt-4 text-sm text-muted-foreground">Inquiry reference</p>
            <p className="text-xl font-bold tabular-nums text-primary">{issued?.reference}</p>
          </div>
        ) : (
          <div className="mb-5">
            <h1 className="text-2xl font-bold text-primary md:text-3xl">Review Your Selection</h1>
            <p className="mt-1 text-sm text-muted-foreground">Reference <span data-testid="quotation-reference" className="font-semibold tabular-nums text-foreground">{issued?.reference}</span> · Preliminary quotation</p>
          </div>
        )}

        {pdfFailed
          ? <p role="alert" className="rounded-lg border border-destructive/30 bg-white p-4 text-sm">We couldn't prepare your preliminary quotation. Please go back to your selection and try again.</p>
          : pdf ? <PdfPreview bytes={pdf.bytes} label={`Preliminary catering quotation ${issued?.reference ?? ""}`} />
          : <p className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Preparing your preliminary quotation…</p>}

        <div className="mt-6">
          {problem.length > 0 && (
            <div role="alert" data-testid="send-problem" className="mb-4 rounded-lg border border-destructive/30 bg-white p-4 text-sm">
              <ul className="space-y-1">{problem.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          )}
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-between">
            {sent
              ? <Button type="button" variant="outline" onClick={reset} className={action}>Start a New Inquiry</Button>
              : <Button type="button" variant="outline" disabled={submit.isPending} onClick={editOrder} className={action}><Pencil className="h-4 w-4" aria-hidden />Edit My Selection</Button>}
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button type="button" variant="outline" disabled={!pdf} onClick={onPrint} className={action}><Printer className="h-4 w-4" aria-hidden />Print</Button>
              <Button type="button" variant="outline" disabled={!pdf} onClick={onDownload} className={action}><Download className="h-4 w-4" aria-hidden />Download PDF</Button>
              {!sent && (
                <Button type="button" disabled={submit.isPending || !pdf} onClick={() => submit.mutate()} className="h-auto min-h-11 px-6 py-2.5">
                  {submit.isPending ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Submitting…</> : <><Send className="h-4 w-4" aria-hidden />Submit Catering Inquiry</>}
                </Button>
              )}
            </div>
          </div>
          {!sent && <p className="mt-3 text-xs text-muted-foreground">Nothing is sent until you press Submit Catering Inquiry. No payment is taken and this is not a confirmed booking.</p>}
        </div>
      </div>
    </section>
  );
}
