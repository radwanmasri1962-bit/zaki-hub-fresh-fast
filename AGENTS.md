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
- Keep showcase rotation eligibility and cyclic indexing in a browser-safe helper with focused tests; the showcase owns visibility, focus and motion-preference tracking so timers never run unattended.
- Generate menu item anchors through the shared menu-anchors helper and apply sticky-navigation scroll offsets to item targets so homepage featured links remain stable.
- Keep location addresses and confirmed food-service hours in src/data/locations.ts and render shared LocationCards on home and locations pages to avoid inconsistent business details.
- Keep public location-specific ordering destinations in src/data/locations.ts; only location selection cards use external ordering links, while general and menu-popup ordering links use /order without transferring item or cart data, so destinations never mix.
- Mount floating ordering only in the Menu route; its dedicated component tracks modal visibility and footer clearance, and its browser-safe helper tests destination and visibility rules without changing shared navigation.
- The full workbook-driven menu remains pending until the supplied workbook is available; publish only the six dishes explicitly confirmed in the brief rather than importing outdated website data.
- Keep homepage recognition in the hero text flow above the headline, separate from navigation, in a dedicated component using the pixel-preserved seal and original certificate with the shared dialog, so spacing prevents overlaps and accessible enlargement preserves the artwork.
- Keep the catering menu PDF in public/catering/ and its path plus catering contacts in src/data/catering.ts, so the hero download and tap-to-call links stay synchronized instead of duplicating details in markup.
- Keep the Catering hero in its own component with scoped .catering-hero styles: an edge-to-edge photograph with only the headline over a left-side scrim, so edits cannot affect other page sections.
- Render the Catering page as hero, category cards, the staged ordering journey and a compact call/quote section; the general inquiry form lives only at /catering/inquiry (catering_.inquiry.tsx, ?type=food-truck preselects), and staff names/numbers are never shown, so the ordering page stays short. Gate the hero PDF download on its approval flag and never embed a reader. The occasions + food-truck section lives in CateringOccasions, mounted after the journey behind CATERING_OCCASIONS_VISIBLE in src/data/catering.ts, so it can return without rebuilding.
- Keep Catering category prices and original photo pointers in src/data/catering.ts, with separate category-card and bespoke occasion-art components; category buttons open the Food stage of the ordering journey on that category, so presentation does not simulate orders.
- Keep catering guest count, dietary counts and selected style in the single CateringOrderProvider state with rules in src/lib/catering-order.ts, so future ordering sections never duplicate guest fields.
- Tray products in src/data/catering.ts store only the full-tray price and yield; half-tray price (60%) and yield (50%) are derived in src/lib/catering-order.ts and full/half are separate cart lines, so prices never drift.
- Catering ordering is one CateringJourney with stages defined in src/lib/catering-checkout.ts (Event Details → Food → Extras → Service → Special Requests → Review); only the active stage renders, all state lives in CateringOrderProvider, and the single shared OrderSummary is the only cart view, so stage switches never lose selections.
- Running estimates (orderEstimate), submit blockers and dietary warnings live in src/lib/catering-checkout.ts; only confirmed charges enter the estimated total and unpriced items are listed as pending, never zero.
- Drinks & Extras use cart sections beverages/extras (one line per beverage from beverageOptions) and are excluded from food subtotals via foodSubtotal so they never count toward the food minimum.
- Delivery pricing (dispatch address, zone fees, food minimums, service charges) lives only in src/lib/catering-delivery.ts; deliveryQuote returns no fee without a verified driving distance and address edits clear the stored distance, so fees are never invented.
- Delivery address verification runs only on an explicit Verify Address press (owner's choice to limit Google Maps cost); no live autocomplete, and the button stays disabled once verified until the address changes.
- Catering visibility is controlled by CATERING_PUBLIC in src/lib/launch-flags.ts; keep robots.txt synchronized with the switch so public access, links and indexing can be toggled without altering the page.
- Catering offers two customer-facing styles in cateringStyles (individual meals, build-your-own spread); retired buffet package data, rules and the BuffetOrder component stay in the code behind BUFFET_PACKAGES_ACTIVE in src/data/catering.ts, so packages are hidden everywhere without deleting them.
