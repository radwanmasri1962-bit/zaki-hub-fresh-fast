import { PDFDocument, StandardFonts, rgb, setCharacterSpacing, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import { quotationLogoPng, quotationQrPng } from "./catering-quotation-assets";
import type { PanelLine, QuotationContent } from "./catering-quotation-doc";

/* A4 portrait, laid out to the owner's approved master quotation (same proportions, type sizes and colours). */
const W = 595.28, H = 841.89, M = 34, R = W - M, CW = R - M;
const GAP = 11, COL = (CW - GAP) / 2;
/** Lowest point body content may reach; the footer lives below it on every page. */
const FLOOR = 112;
const green = rgb(0.1686, 0.349, 0.2392), orange = rgb(0.8392, 0.3255, 0.0745), ivory = rgb(0.9608, 0.9529, 0.9137);
const ink = rgb(0.1333, 0.1333, 0.1333), grey = rgb(0.3333, 0.3333, 0.3333), rule = rgb(0.851, 0.8235, 0.749), white = rgb(1, 1, 1);
const colQty = M + CW * 0.6145, colUnit = M + CW * 0.8594, colAmount = R - 6, itemWidth = CW * 0.5;

/** Builds the quotation as a real PDF file. Runs unchanged in the browser and on the server. */
export async function renderQuotationPdf(c: QuotationContent): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = await pdf.embedPng(quotationLogoPng), qr = await pdf.embedPng(quotationQrPng);
  const made = new Date(c.createdAt);
  pdf.setTitle(`Zaki Catering Quotation ${c.reference}`);
  pdf.setAuthor("Zaki Mediterranean Grill");
  pdf.setCreator("Zaki Mediterranean Grill");
  pdf.setProducer("Zaki Mediterranean Grill");
  pdf.setCreationDate(made);
  pdf.setModificationDate(made);

  // The standard fonts cover Western European text; anything else is replaced so a quotation never fails to build.
  const known = new Set(regular.getCharacterSet());
  const clean = (s: string) => Array.from(s.replace(/\s+/g, " ").trim(), (ch) => (known.has(ch.codePointAt(0) ?? 0) ? ch : "?")).join("");
  // Measured glyph by glyph: the library's own measurement assumes kerning that it does not draw, which misplaces right-aligned text.
  const glyphs = new Map<string, number>();
  const glyph = (ch: string, f: PDFFont) => {
    const key = `${f.name}:${ch}`;
    let w = glyphs.get(key);
    if (w === undefined) { w = f.widthOfTextAtSize(ch, 1000); glyphs.set(key, w); }
    return w;
  };
  const width = (s: string, f: PDFFont, size: number) => Array.from(s).reduce((sum, ch) => sum + glyph(ch, f), 0) * size / 1000;
  const wrap = (raw: string, f: PDFFont, size: number, max: number) => {
    const lines: string[] = [];
    let line = "";
    for (let word of clean(raw).split(" ")) {
      while (width(word, f, size) > max) { // a single very long word (an email, a URL)
        let cut = word.length - 1;
        while (cut > 1 && width(word.slice(0, cut), f, size) > max - width(line ? `${line} ` : "", f, size)) cut--;
        lines.push(`${line ? `${line} ` : ""}${word.slice(0, cut)}`);
        line = "";
        word = word.slice(cut);
      }
      const next = line ? `${line} ${word}` : word;
      if (width(next, f, size) > max) { lines.push(line); line = word; } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  };

  let page!: PDFPage;
  const text = (s: string, x: number, y: number, size: number, f: PDFFont = regular, color: RGB = ink, align: "left" | "right" | "center" = "left") => {
    const t = clean(s);
    const w = align === "left" ? 0 : width(t, f, size);
    page.drawText(t, { x: align === "right" ? x - w : align === "center" ? x - w / 2 : x, y, size, font: f, color });
  };
  const box = (x: number, y: number, w: number, h: number, color: RGB) => page.drawRectangle({ x, y, width: w, height: h, color });
  const line = (x1: number, x2: number, y: number, thickness: number) => page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness, color: rule });
  const label = (s: string, x: number, y: number) => {
    page.pushOperators(setCharacterSpacing(1.6));
    text(s, x, y, 6.4, bold, orange);
    page.pushOperators(setCharacterSpacing(0));
  };
  const image = (img: PDFImage, x: number, y: number, w: number, h: number) => page.drawImage(img, { x, y, width: w, height: h });
  const tableHead = (top: number) => {
    box(M, top - 20, CW, 20, green);
    text("Item", M + 6, top - 12.5, 7.6, bold, white);
    text("Qty", colQty, top - 12.5, 7.6, bold, white, "center");
    text("Unit price", colUnit, top - 12.5, 7.6, bold, white, "right");
    text("Amount", colAmount, top - 12.5, 7.6, bold, white, "right");
    return top - 20;
  };
  const newPage = () => { page = pdf.addPage([W, H]); return H - 46; };

  /* ---- Header: logo and company details left, QUOTATION and its facts right ---- */
  let y = newPage();
  image(logo, M, H - 77, 89, 43);
  c.company.forEach((s, i) => text(s, M, H - 88 - i * 12, 7.6, i === 0 ? bold : regular, i === 0 ? ink : grey));
  text("QUOTATION", R, H - 56, 25, bold, green, "right");
  c.meta.forEach(([k, v], i) => {
    text(k, R - 104, H - 75 - i * 13.5, 7.6, regular, grey, "right");
    text(v, R, H - 75 - i * 13.5, 7.6, regular, ink, "right");
  });
  box(M, H - 141, CW, 2.6, green);

  /* ---- Prepared for / Event panels ---- */
  const panels = [{ x: M, title: "PREPARED FOR", lines: c.preparedFor }, { x: M + COL + GAP, title: "EVENT", lines: c.event }]
    .map((p) => ({ ...p, wrapped: p.lines.flatMap((s, i) => wrap(s, i === 0 ? bold : regular, i === 0 ? 8.4 : 8, COL - 20).map((t) => ({ t, head: i === 0 }))) }));
  const panelTop = H - 150, panelH = Math.max(75, 36 + Math.max(...panels.map((p) => p.wrapped.length)) * 13);
  for (const p of panels) {
    box(p.x, panelTop - panelH, COL, panelH, ivory);
    box(p.x, panelTop - panelH, 2.6, panelH, orange);
    label(p.title, p.x + 10, panelTop - 12);
    p.wrapped.forEach((l, i) => text(l.t, p.x + 10, panelTop - 25 - i * 13.4, l.head ? 8.4 : 8, l.head ? bold : regular));
  }

  /* ---- Itemized table; long orders continue on further pages with the heading repeated ---- */
  y = tableHead(panelTop - panelH - 13);
  for (const r of c.rows) {
    const item = wrap(r.item, bold, 7.6, itemWidth);
    const h = 15 + (item.length - 1) * 9.5;
    if (y - h < FLOOR) y = tableHead(newPage());
    item.forEach((s, i) => text(s, M + 6, y - 11 - i * 9.5, 7.6, bold));
    text(r.qty, colQty, y - 11, 7.4, regular, ink, "center");
    text(r.unit, colUnit, y - 11, 7.4, regular, ink, "right");
    text(r.amount, colAmount, y - 11, 7.4, regular, ink, "right");
    y -= h;
    line(M, R, y, 0.6);
  }

  /* ---- Notes on the left, financial summary on the right ---- */
  const sumX = R - 240, leftW = sumX - M - 28;
  const notes = c.notes.flatMap((n) => wrap(n, regular, 7.6, leftW));
  const leftH = (c.vegetarian ? 46 : 0) + 12 + notes.length * 11;
  const rightH = c.summary.length * 15.5 + 25 + (c.deposit ? 16 : 0);
  if (y - 24 - Math.max(leftH, rightH) < FLOOR) y = newPage(); else y -= 24;
  const blockTop = y;
  let ly = blockTop;
  if (c.vegetarian) {
    box(M, ly - 36, leftW, 36, ivory);
    text(c.vegetarian.title, M + 8, ly - 16, 12.5, bold, orange);
    text(c.vegetarian.line, M + 8, ly - 28, 7.6);
    ly -= 46;
  }
  text("ORDER NOTES", M, ly - 8, 7.6, bold);
  notes.forEach((s, i) => text(s, M, ly - 19 - i * 11, 7.6));
  let ry = blockTop;
  for (const [k, v] of c.summary) {
    text(k, sumX + 6, ry - 9, 7.6);
    text(v, colAmount, ry - 9, 7.6, regular, ink, "right");
    ry -= 15.5;
    line(sumX, R, ry, 0.4);
  }
  box(sumX, ry - 25, 240, 20, green);
  text(c.totalLabel, sumX + 12, ry - 19, 10, bold, white);
  text(c.total, colAmount, ry - 19.5, 12.5, bold, white, "right");
  if (c.deposit) {
    text(c.deposit[0], sumX + 6, ry - 37, 7.6, bold, green);
    text(c.deposit[1], colAmount, ry - 37, 7.6, bold, green, "right");
  }
  y = blockTop - Math.max(leftH, rightH);

  /* ---- Delivery or pickup panel and payment panel ---- */
  const lay = (lines: PanelLine[]) => {
    const out: { t: string; bold: boolean; y: number }[] = [];
    let at = 27;
    for (const l of lines) {
      if (l.gapBefore) at += 6;
      for (const t of wrap(l.text, l.bold ? bold : regular, 7.4, COL - 16)) { out.push({ t, bold: !!l.bold, y: at }); at += 11; }
    }
    return { out, height: at };
  };
  const info = [{ x: M, title: c.service.title, ...lay(c.service.lines) }, { x: M + COL + GAP, title: "PAYMENT & CONFIRMATION", ...lay(c.payment) }];
  const infoH = Math.max(89, ...info.map((p) => p.height));
  if (y - 22 - infoH < FLOOR) y = newPage(); else y -= 22;
  for (const p of info) {
    page.drawRectangle({ x: p.x, y: y - infoH, width: COL, height: infoH, borderColor: rule, borderWidth: 0.9 });
    text(p.title, p.x + 8, y - 13, 7.8, bold, green);
    p.out.forEach((l) => text(l.t, p.x + 8, y - l.y, 7.4, l.bold ? bold : regular));
  }

  /* ---- Branded footer and page numbers on every page ---- */
  const pages = pdf.getPages();
  pages.forEach((p, i) => {
    page = p;
    box(M, 98, CW, 1.8, green);
    image(qr, M + 2, 50, 36, 36);
    text(c.footer.web, M + 51, 76, 10.5, bold, green);
    text(c.footer.contact, M + 51, 61, 6.8, regular, grey);
    text(c.footer.thanks[0], R, 76, 10, bold, orange, "right");
    text(c.footer.thanks[1], R, 63, 10, bold, orange, "right");
    text(`${c.reference}  |  Page ${i + 1} of ${pages.length}`, W / 2, 30, 6.8, regular, grey, "center");
  });
  return pdf.save();
}
