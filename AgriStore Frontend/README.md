# AgriStore frontend

A React + Vite UI built from the seven supplied reference images. All artwork is bundled locally, including the reference hero banners, product packshots, crop photography, farming illustrations and brand logos. Fonts are also bundled locally.

## Run

```powershell
npm install
npm run dev -- --port 5173
```

Open http://localhost:5173. To create a production build, run `npm run build`. To preview that build, run `npm run preview`. Run `npm run test:carousel` to check automatic banner timing, navigation, looping, pause/play and motion preferences.

## Pages and interactions

- Home: six products per desktop row, followed by Pest Control, Crop Kit, Shop by Crop, Seeds, Seeds Brands, Organic and Natural Farming Kit, Pesticides, Pesticides Brands, Fertilizers, Crop Nutrition, Disease Control, Growth Promoters, Crop Kits and Top Agricultural Brands. The hero automatically slides through three banners at a five-second reading interval with a 650ms transition. It supports arrows, dots and pause/play, pauses on hover/focus, and respects reduced-motion preferences. Shop by Crop cards open Crop Kit with the clicked crop selected (Paddy maps to Rice). Category cards follow the hero directly; the four promotional tiles have been removed. The trust strip, More Products catalog, expert advice and app banner remain below.
- All products and category listings: search, brand/category/price/rating filters, sorting and grid/list views. Products load automatically in batches as you scroll, with no page numbers or Next button. Filtering or sorting starts a fresh result list.
- Product cards follow the supplied shopping reference: large packshots, corner discount and wishlist controls, green rating badges, brand names, prices, size selectors and outlined cart buttons. Selecting another pack size updates its price, details link, wishlist and cart action. The second Deals of the Day card includes the reference sale ribbon.
- Product details: reference image gallery, quantity controls, wishlist, cart actions, description, usage information, specifications, review dialog and FAQs.
- Cart: quantity controls, removal, editable delivery details, coupon `AGRI10`, calculated totals and checkout navigation.
- Supporting crop, brand, pest-control, wishlist, local profile and demo checkout pages.
- Pest Control (`/pest-control`): the home banner opens a crop and pest explorer based on the supplied page reference. It includes eight larger crop cards (Paddy/Rice, Wheat, Maize, Cotton, Chilli, Tomato, Groundnut and Sugarcane), arranged eight per row on desktop/tablet with horizontal scrolling on phones, growth-stage filtering, pest/disease thumbnails, observation details and crop-protection product cards. Crop, stage and guide selections support URL links and browser back/forward. Cart, wishlist and expert contact use the existing store interactions. Below Solutions, the page shows Best Selling, an HD banner, Trending, Seeds, a three-panel Expert Farming Tips / Seasonal Alerts / Crop Kits banner, and More Products, in that order. More Products includes the complete catalog.

- Crop Kit (`/crop-kit`): the home Crop Kit banner opens the crop-care explorer from the supplied reference. Nine crop selectors, including Groundnut, drive a seven-step crop-specific growth timeline, pest and disease details, and a stage-specific kit product area. Each stage displays an illustrative day range, beginning with Rice 0–15 and 16–21 days. Below the result area are Best Selling, an HD banner, Trending, Fungicides, a second HD banner and More Products. The default Rice/Seedling state shows the reference empty catalog state; later growth stages include sample kit cards with working cart and wishlist actions. URL selections, browser back/forward and a horizontally scrollable phone timeline are supported.

## Preview data

This is a frontend-only demonstration. Cart, wishlist, delivery details, profile and coupon state are stored in browser localStorage. The cart starts with the three products from the cart reference so that page can be reviewed immediately. No authentication, live weather, orders or payments are connected. The checkout clearly identifies its demo state and does not collect payment details.

The catalog includes the reference products and sample pack-size variants to populate the requested sections. Product ratings, contact details and the default delivery address reproduce supplied reference content. Live availability, product claims, business links and policies need confirmation before a production launch.

## Image provenance

The 7 user-supplied WhatsApp JPEGs dated 2026-12-02 supply the banners, product artwork, category images and crop photography. `scripts/extract-assets.py` records those crops and can regenerate them if the original files remain at the supplied Downloads path. The website itself only needs `public/assets/`; it has no dependency on the original images or Downloads folder at runtime.

Brand rows use original SVG or high-resolution PNG files instead of screenshot crops. Their download sources and original dimensions are recorded in `public/assets/brands/sources.json`. PNG files have been cropped to remove unused padding. The compact brand rows show seven logos on desktop; the header and home category grid omit Farm Tools and Irrigation, and the shared assurance strip contains five items.

Pest Control photographs are bundled in `public/assets/pests/`, with author, licence and source records in `sources.json` and `credits.json`. Photo attribution is on a dedicated Image credits page linked in the footer; the crop explorer has no credits box or source links. These are reference guides; products are presented for exploration rather than as verified treatment recommendations.


The Pest Control advice banner uses two HD images generated with the built-in image tool. Saved assets and exact prompts are recorded in `public/assets/farming-advice-banner.source.json`. The Rabi and Monsoon cards open relevant crop guides, and Crop Kits opens `/crop-kit`.
