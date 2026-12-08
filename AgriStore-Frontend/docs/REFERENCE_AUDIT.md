# Client Reference Audit

Nine screens were reviewed. Their repeated visual language is dark forest-green navigation, bright green actions, warm white/cream surfaces, yellow hero emphasis, orange offer badges, rounded compact cards, agricultural photography and dense desktop information layouts.

## Screen-by-screen inventory

| Screen             | Visible design and features                                                                                                                                                                                                                                                                                                          | Frontend mapping                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| 1. Classic home    | Delivery/support announcement; AgriStore logo; location and weather; wishlist/cart/account; category menu and search; six categories; farmer carousel; four offer banners; seasonal product cards; trust strip; multi-column footer; store/social links                                                                              | /home-classic; shared header/footer; offer artwork and cart cards                         |
| 2. Spider details  | Breadcrumbs; thumbnail gallery; main packshot; zoom/video; bestseller/brand/reviews; benefit chips; 4 packs; dynamic price/quantity; wishlist/compare/cart/buy; delivery assurances; tabs; benefits/how-it-works/expert support; reviews; product passport; crop/dose/safety sections; documents; comparison; three recommended kits | /product/spider-500-sc                                                                    |
| 3. Shop            | Search and category bar; shop banner; five farming goals; crop/category/pest/brand/price/pack filters; category tabs; result count; compare toggle; sort; grid/list controls; product badges, stock, packs, quick view and cart; comparison slots; trust reasons; expert help                                                        | /shop; goal links; representative demo catalogue                                          |
| 4. Crop solutions  | Farmer hero; crop selector; rice/wheat/cotton/tomato/sugarcane/vegetables; six ordered growth stages; pest/disease cards; recommended products; farming tips; seasonal alerts; solution banner                                                                                                                                       | /crop-solutions                                                                           |
| 5. Support         | Farmer/support hero; help search and popular topics; five quick-topic cards; six languages; voice assistance; FAQ categories; 3-step help; WhatsApp/agronomist/call/email support; contact form; trust strip; final help banner and footer                                                                                           | /support                                                                                  |
| 6. Smart home      | Navigation; search/categories; wide farmer/tractor hero; Crop Doctor, My Farm, Product Passport and Smart Crop Kits tiles; deal carousel; crop grid; complete kit banner; growth-stage widget; weather widget; brand row; trust strip; footer                                                                                        | / (primary homepage)                                                                      |
| 7. My Farm         | Dark left navigation; farmer/tablet hero; crop/location/sowing-date/acreage form; weather/forecast; six-stage tracker; upcoming reminders; quick actions; photo intake; symptom explorer; curated kits; stage products; video learning; language/voice controls; feature-plan notice                                                 | /my-farm and its linked feature routes                                                    |
| 8. Isabion details | Alternative header; branded packshot gallery; manufacturer; pricing and 4 packs; cart/buy/wishlist/compare/share; authenticity passport with QR and batch details; benefits/composition/crops/application/dose/safety; documents; delivery; alternatives/related products/reviews/footer                                             | /product/isabion uses an alternate product layout; content shares maintainable components |
| 9. Companion home  | Nashik/weather/language header; category row; companion hero; 4 farm tools; 4 offer banners; 6 featured products; crop/stage discovery; assurance strip; full footer                                                                                                                                                                 | /home-companion; composition retained with shared navigation                              |

## Implementation decisions

The green Bengaluru smart homepage is the default. Classic and companion home compositions remain separately reachable through footer links. All internal pages share the same navigation system to keep the frontend manageable.

Screens differ in logos/taglines, location, support contact, navigation labels, number/order of categories, footer columns and product pricing. These contradictions cannot all be one identical screen. Shared UI normalizes navigation and uses the supplied business contact +91 8951841657. It does not claim the screenshot Nashik address or unrelated phone number is the business address.

## Exactness limitations

- This is not a measured pixel-for-pixel reproduction.
- Original fonts, exact original icon assets, editable layered banners, SVG logos and clean full-resolution product photos were not provided separately.
- 87 artwork crops are extracted from the screenshot images. Their source rectangles and origins are recorded in public/assets/provenance.json.
- Hero/promotional banner text is partly rasterized. Other navigation, card copy, form fields and controls are actual HTML.
- Shared headers/footers, some product arrangements, document controls and Isabion secondary sections differ from the reference.
- Product comparison, alternatives and related products are available through the shared shop/comparison routes rather than every exact reference row.
- The reference shows video players, official PDFs, real weather, app stores, product authenticity and AI features. Their source services/files were not supplied; flows expose clear integration placeholders.
- Responsive arrangements are inferred because the supplied references are desktop images.

## Production assets to request from the client

1. Approved vector AgriStore logo and final tagline.
2. Original farmer/field photos and text-free banner layers.
3. Front/back product packshots for every SKU and pack size.
4. Font files or the exact licensed font names.
5. Real category, benefit and farming-stage icon assets.
6. Approved product labels, SDS sheets, brochures and usage videos.
7. Manufacturer-supplied registration, batch and verification data.
8. Final prices, tax/stock rules, reviews and catalogue data.
9. Final delivery, returns/refund, privacy and terms documents.
10. App store listings, business address, social profile URLs, support email and service hours.
