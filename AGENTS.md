<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep approved product photography and confirmed dish prices in src/data/menu.ts as the shared source for favorites and menu detail views, so replacements stay synchronized.
- Keep optional menu subgroup labels on the shared menu items and render consecutive group headings within the existing category anchor, so subgroup organization does not duplicate items or navigation tabs.
- Keep promotional poster references and their bowl identities in the shared menu data; derive prices from the matching menu item so accessible labels stay synchronized without replacing menu photography.
- The homepage seasonal section is SeasonalGreeting, an SVG/CSS component whose wording and `enabled` switch live in src/data/seasonal.ts, so it can be reworded or switched off after the season without layout edits; holidayStamps there feed the reusable static HolidayStamp SVG, shown in the greeting and on the Worthington photo of the full LocationCards only.
- The home hero photo is a band under the copy below 1024px and sits behind the copy from 1024px, offset by --hero-image-left in src/styles.css so the food starts past the headline; change the photo and that offset together.
- Generate menu item anchors through the shared menu-anchors helper and apply sticky-navigation scroll offsets to item targets so homepage featured links remain stable.
- Keep location addresses and confirmed food-service hours in src/data/locations.ts and render shared LocationCards on home and locations pages to avoid inconsistent business details.
- Keep public location-specific ordering destinations in src/data/locations.ts; only location selection cards use external ordering links, while general and menu-popup ordering links use /order without transferring item or cart data, so destinations never mix.
- Mount floating ordering only in the Menu route; its dedicated component tracks modal visibility and footer clearance, and its browser-safe helper tests destination and visibility rules without changing shared navigation.
- The full workbook-driven menu remains pending until the supplied workbook is available; publish only the six dishes explicitly confirmed in the brief rather than importing outdated website data.
- Keep the catering menu PDF in public/catering/ and its path plus catering contacts in src/data/catering.ts, so the hero download and tap-to-call links stay synchronized instead of duplicating details in markup.
- Keep the Catering hero in its own component with scoped .catering-hero styles: an edge-to-edge photograph with only the headline over a left-side scrim, so edits cannot affect other page sections.
- The Catering route renders hero, category cards, CateringBuilder (rendered only after a category card sets `opened` in the provider, so the cards are the single entry point) and a call/quote strip; QuotationView replaces them all when a quotation is shown, sharing CateringQuoteProvider state so Edit My Order loses nothing. The inquiry form lives only at /catering/inquiry; CateringOccasions stays behind CATERING_OCCASIONS_VISIBLE.
- cateringProducts in src/data/catering.ts is the single source of catering products, options and prices (full and half trays priced independently, never derived); carts store only line id → quantity, so every screen, the quotation and the server price from it.
- Catering is an inquiry, not a priced order: computeQuote in src/lib/catering-quote.ts returns only the selected lines and food subtotal, and quoteBlockers requires only one item, contact details and a future event time; never add minimums, delivery, service charge, tax or deposit maths, because the catering team confirms those personally. The browser and the server run the same functions.
- Quotation requests are saved only by sendCateringQuotation (catering-quote.server.ts): it re-validates, recalculates the food subtotal, inserts once per client requestId (unique, with the full request kept in details) and then calls deliverQuotationEmails, the single seam that renders the PDF and sends the customer and internal emails through Resend's API with RESEND_API_KEY (never a simulated send); email_status records which emails Resend accepted, so a repeat request only sends the missing ones from the saved data; the table has RLS with no policies and is reached only by the service role.
- Email wording, sender and recipients live in catering-quotation-emails.ts as a pure tested function imported only by server code, so the catering inbox address never reaches the client bundle.
- Catering visibility is controlled by CATERING_PUBLIC in src/lib/launch-flags.ts; keep robots.txt synchronized with the switch so public access, links and indexing can be toggled without altering the page.
- The quotation is one PDF: catering-quotation-doc.ts turns a request and its computed quote into plain content (tested), and catering-quotation-pdf.ts draws it with pdf-lib using embedded base64 assets, so the browser preview (PdfPreview via pdf.js), download, print and server attachment come from the same code with no HTML copy to drift.
- The quotation fine print (importantInformation) and the subtotal label live in src/lib/catering-quote.ts, so the page, PDF and emails share the owner's exact wording.
- Load catering-quotation-pdf.ts and pdfjs-dist only through dynamic import inside effects or handlers, so the PDF code stays out of server rendering and the first page load.
- Truck stops come only from StreetFoodFinder's widget. Its 429 to the published hosting means app code never fetches it: the database reads it (pg_net, request/collect_truck_schedule, service role only) into truck_schedule_snapshots, triggered by the refresh-truck-schedule App Workflow, and getTruckSchedule turns that copy into stops with the tested scheduleFromSnapshot; a missing, unreadable or expired copy is ok: false (unavailability notice), never an empty or hand-written schedule.
- Food truck inquiries are saved only by sendTruckInquiry (truck-inquiry.server.ts) into food_truck_inquiries (RLS, service role only), once per client requestId, then emailed through the shared Resend sendEmail; InquiryForm uses it whenever serviceType is "food-truck", so every copy of the form delivers.
