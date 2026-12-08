# AgriStore Frontend

Reference-based React + TypeScript frontend built from the nine client supplied screens. Backend implementation is intentionally separate.

## Run on Windows (CMD)

Install Node.js 22.18 or newer. Extract this project, then open CMD inside the extracted folder.

```cmd
npm install
npm run dev
```

Open the Local URL printed by Vite (normally http://127.0.0.1:5173). If that port is already occupied, Vite prints the next available port. Do not open index.html directly.

```cmd
npm run build
npm run preview
npm test
```

The production build is in `dist`. Configure your static host to serve `index.html` for frontend routes. For Hostinger Apache hosting, copy the included `public/.htaccess` with the build output and confirm mod_rewrite support.

## Main screens

| Reference                                     | Route                  |
| --------------------------------------------- | ---------------------- |
| Bengaluru smart farming home                  | /                      |
| Classic home with weather and seasonal offers | /home-classic          |
| Nashik companion homepage composition         | /home-companion        |
| Agricultural shop, filters and comparison     | /shop                  |
| Spider product details                        | /product/spider-500-sc |
| Isabion product details                       | /product/isabion       |
| Crop solutions                                | /crop-solutions        |
| My Farm dashboard                             | /my-farm               |
| Help and support                              | /support               |

Other routes: `/offers`, `/crop-kits`, `/brands`, `/cart`, `/wishlist`, `/compare`, `/account`, `/crop-doctor`, `/symptoms`, `/crop-calendar`, `/records`, `/learning`, `/settings`, `/about`, `/policies`, `/app`.

## Folder responsibilities

| Folder / file           | Purpose                                                                      |
| ----------------------- | ---------------------------------------------------------------------------- |
| src/pages/              | One file per page or feature screen                                          |
| src/components/         | Shared header, footer, product cards, crop tiles, headings and hero sections |
| src/context/Store.tsx   | Shared cart, wishlist, comparison and farm state                             |
| src/data/catalogue.ts   | Illustrative products, crops, categories and asset paths                     |
| src/lib/                | Pure cart, pricing and filtering logic                                       |
| src/services/storage.ts | Browser storage boundary                                                     |
| src/services/api.ts     | Fetch wrapper ready for the backend                                          |
| src/types/              | Shared TypeScript interfaces                                                 |
| src/styles/             | Base tokens, layout, page styles and responsive overrides                    |
| public/assets/          | 87 extracted reference artwork files and provenance manifest                 |
| tests/                  | Focused commerce and catalogue tests                                         |
| docs/                   | Reference audit, feature status and backend handover                         |
| .env.example            | Backend API URL example                                                      |
| DESIGN.md               | Implemented visual system and fidelity limitations                           |

## What works now

- Product search, category/crop/brand/price filters, sorting and grid/list views.
- Product pack selection, prices, quantities, gallery thumbnails and zoom.
- Cart, separate pack prices, totals, stock-aware addition, removal and checkout form validation.
- Persistent wishlist and up to three products for comparison.
- Crop and growth-stage selection; honest empty states where no sample product matches.
- Farm profile editing, stage tracking, calendar entries, local activity records and reminder toggles.
- Crop photo selection, preview, file type/size validation and symptom intake.
- Support topic search, FAQs, tracking form validation and contact drafts saved locally.
- Voice search through browser speech recognition when supported and permitted.
- Responsive layouts and keyboard navigation, including focus-managed product dialogs.

## Deliberately pending integrations

Authentication, account-synchronized records, live inventory/pricing, real orders/payments, shipping/tracking, refunds, live weather, agronomy recommendations, AI diagnosis, expert case submission, support message delivery, notifications, official product documents, actual app listings and business social profiles.

No checkout button charges money. No crop photo is diagnosed. No contact form sends an email. No login form authenticates a user. Their integration states are shown in the relevant flows.

## Fidelity and content

This is a substantial frontend recreation, not a certified 100% pixel match. The screenshots contain several conflicting header/home variants. Routes preserve the main compositions, while internal screens share a maintainable header/footer. Fonts, exact icons, micro-spacing and some card arrangements differ.

Artwork was extracted from the supplied screenshot files; some hero/promotional assets retain baked-in text. They reproduce those visual sections closely, but are less editable and can crop on narrow screens. Replace them with original photos, vector logos, product packshots, fonts and text-free banner artwork for production quality. See `docs/REFERENCE_AUDIT.md`.

Catalogue prices, ratings, availability, reviews, batch/expiry fields, weather and crop recommendations are reference/demo data. QR artwork does not perform authenticity verification. Document downloads are clearly labelled text previews until official PDFs are supplied.

## Validation performed

- TypeScript type check and Vite production build.
- Six automated tests for pack pricing, merging/stock limits, pack-specific removal, delivery thresholds, category aliases and crop/stage filtering.
- Native Chrome desktop inspection of homepage and cart, including add-to-cart persistence and correct totals.
- Independent source review and correction of navigation/state issues.
- Mobile CSS was implemented; mobile visual verification was interrupted by detected user input, so touch behavior and pixel fidelity are not certified.

## Developer starting point

Read `docs/BACKEND_HANDOVER.md` and `docs/FEATURE_STATUS.md`. Keep API credentials and service-account keys outside the frontend. Only public frontend settings belong in Vite environment variables.

## Run with the backend and admin dashboard

Use JDK 25 and Maven for Spring Boot, and Node.js 22.18 or newer for Vite.
In PowerShell, from the repository root, build and start the local backend:

```powershell
mvn -f .\agristore-backend\pom.xml package
powershell -NoProfile -File .\agristore-backend\Start-Local.ps1
```

In a second terminal, start the frontend:

```powershell
cd .\AgriStore-Frontend
npm ci
npm run dev
```

Open the storefront at http://127.0.0.1:5173 and the admin sign-in at
http://127.0.0.1:5173/admin/login. Vite forwards API requests to the backend
on port 8081. The local launcher creates a password for
`admin@agristore.local` in the ignored file `agristore-backend/data/local-admin.json`.
You can also supply `ADMIN_EMAIL` and `ADMIN_PASSWORD` before the first run.
Register a customer at `/register`.

The local backend initializes its catalogue from the updated storefront and
stores accounts, addresses, inventory, orders, and support requests under
`agristore-backend/data/`. Checkout supports cash on delivery. The supplied
Firebase integration can be enabled separately using externally configured
credentials and the frontend Firebase environment variables. For a deployed
frontend, route `/api/v1` to Spring Boot or set `VITE_API_BASE_URL` to its
public HTTPS API and configure the matching backend CORS origin.

To regenerate the starter catalogue after changing the source product data,
run `node --experimental-strip-types export-storefront-catalogue.mjs` from
this frontend directory. The backend uses the seed only for a new local store.

## Run with Firebase

For the supplied `agristore-dev` project, run
`powershell -NoProfile -File .\agristore-backend\Start-Firebase.ps1` from the
repository root instead of running the local backend launcher. Use the same
frontend command and URL. The frontend reads `.env.local` with
`VITE_AUTH_MODE=firebase` and the Firebase web app settings. The backend
uses `GOOGLE_APPLICATION_CREDENTIALS` or the ignored service-account file
`agristore-backend/data/firebase-service-account.json`.

Sign in at `/admin/login` with a Firebase user that has the AgriStore admin
role. The app reads the existing `storefront-v2` data in the default
Firestore database. Local accounts and catalogue data are stored separately.
