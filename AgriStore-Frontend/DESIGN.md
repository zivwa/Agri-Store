---
name: AgriStore
description: Reference-led agricultural commerce and farm tools
colors:
  forest: "#004c29"
  green: "#086c00"
  leaf: "#72ac20"
  yellow: "#ffce08"
  orange: "#ff7b00"
  cream: "#faf9f3"
  border: "#e2e5db"
  muted: "#50574f"
  ink: "#101914"
  white: "#fff"
typography:
  headline:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: "-0.025em"
  subtitle:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.35
  label:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: "12px"
  badge:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: "10px"
    fontWeight: 700
    lineHeight: 1
rounded:
  small: "6px"
  control: "8px"
  card: "13px"
  panel: "14px"
  pill: "20px"
  search: "24px"
spacing:
  compact: "6px"
  control: "8px"
  item: "10px"
  grid: "12px"
  feature: "14px"
  panel: "16px"
  shop: "18px"
  section: "20px"
components:
  button-green:
    backgroundColor: "linear-gradient(#178200, #005100)"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "10px 17px"
  button-green-hover:
    backgroundColor: "#005d08"
    textColor: "{colors.white}"
  button-orange:
    backgroundColor: "linear-gradient(#ff9709, #ff6400)"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "10px 17px"
  button-yellow:
    backgroundColor: "{colors.yellow}"
    textColor: "#102800"
    rounded: "{rounded.control}"
    padding: "10px 17px"
  button-outline:
    backgroundColor: "{colors.white}"
    textColor: "#064e0a"
    rounded: "{rounded.control}"
    padding: "10px 17px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "#172018"
    rounded: "{rounded.control}"
    padding: "9px 11px"
  badge:
    backgroundColor: "linear-gradient(#64a60b, #186c00)"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "5px 10px"
    typography: "{typography.badge}"
  card:
    backgroundColor: "linear-gradient(120deg, #fff, #fdfcf5)"
    rounded: "{rounded.card}"
  panel:
    backgroundColor: "linear-gradient(110deg, #fafbf4, #f7f8f0)"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel}"
---

# Design System: AgriStore

## Overview

AgriStore follows the nine client-supplied agricultural ecommerce screenshots. Dense, image-led compositions combine dark forest navigation, fresh green controls, yellow and orange offers, and cream panels. The references are the visual authority; this document captures the implemented system without introducing a newly approved creative direction.

Three home variants preserve different reference compositions. Shared headers, catalogue cards, forms and panels connect the shop, two product-detail compositions, crop solutions, farm dashboard, support and local commerce/tools. Hero art is extracted raster imagery; catalogue content and surrounding controls use editable HTML.

**Key Characteristics:**

- Compact commercial density with many products and tools visible together.
- Agricultural photography and extracted product artwork anchor the layout.
- Green gradients, warm pale surfaces, rounded cards and pill accents.
- A shared system with deliberate page-specific reference variations.

This is a development handoff, not an approved claim of exact fidelity. Native desktop home and cart interactions were observed. Mobile browser QA was interrupted; responsive behavior below describes source CSS, not completed mobile validation. Two source-review issues were being corrected at documentation time. No detector ran, and no accessibility or performance conformance is asserted.

## Colors

Frontmatter values are normative for the reusable palette; source CSS also contains contextual gradients and tints.

### Primary

- **Forest:** dark identity surfaces, farm navigation and structural accents.
- **Green:** primary actions, links and selected states. Primary buttons use a deeper green gradient rather than a flat palette swatch.
- **Leaf:** agricultural highlights and supporting icon accents.

### Secondary

- **Yellow:** bright emphasis and yellow actions.
- **Orange:** purchase urgency, offers, cart counts and alternate primary actions; orange buttons use their own gradient.

### Neutral

- **Cream / white:** warm surface context, headers, fields and content backgrounds.
- **Ink / muted:** primary text and supporting information.
- **Border:** restrained separation between pale panels and page backgrounds.

**The Reference Authority Rule.** Preserve each route's established reference composition when adding content; do not harmonize away intentional homepage or product-detail variants.

## Typography

HTML text uses Arial, Helvetica and sans-serif fallbacks. Default page headlines, section titles and subheadings follow the frontmatter scale. Body paragraphs use the body line height; the root itself sets no global line height. Small metadata, badges, prices, stock labels and supporting actions use local sizes, often between 9px and 13px on desktop.

Product titles are bold with tight leading. Prices are heavier and larger than supporting descriptions. Reference raster headlines retain their embedded type and cannot be changed through these tokens.

**The Editable Text Rule.** Keep new catalogue descriptions, prices, labels and form content as HTML. Raster text is a known reference-recreation compromise, not a reusable typography technique.

## Layout

Wide fluid desktop layouts usually cap at 1920px. Home uses percentage gutters (2.5%), four feature columns, paired content sections and four- or six-column product rows. Shop uses a filter rail, flexible four-column catalogue and supporting rail; its default columns are 233px, flexible centre and 276px, with an 18px gap. Product details use a gallery, purchase information and trust-passport panel, with 30% / 36% / remaining columns. Farm uses a dark left navigation rail and a flexible dashboard. Support overlays an editable search field on reference artwork.

Spacing is compact rather than a strict universal scale. Repeated gaps and padding are recorded in frontmatter; page-specific values remain in their stylesheets. Responsive overrides load last. Breakpoints at 1450px and 1150px compress desktop layouts, 800px switches navigation and stacks major regions, and 480px further reduces gutters and control sizes. A min-width 1800px rule expands selected desktop details. Scrollable tabs and category rows accommodate narrow widths.

Raster heroes scale proportionally; positioned links provide interactions over selected artwork. Their text shrinks with the image and does not reflow. Reference-resolution assets may blur when enlarged, contain baked-in text and decorative UI, and limit accessibility, localization, editability and exact responsive fidelity. Original production artwork and editable composition are needed for further fidelity improvements; full visual and assistive-technology QA remains outstanding.

## Elevation & Depth

Most cards rely on warm gradients, thin borders and contrasting pale surfaces rather than shadows. Temporary layers have stronger depth: dropdowns use `0 10px 25px #052e1730`, location popovers use `0 12px 32px #002c2029`, and toast feedback uses `0 8px 30px #0003`. Search has a small `0 1px 3px #00400012` shadow. These values and motion live in the sidecar rather than frontmatter.

Background, color and filter transitions use 0.15s ease inside the no-preference motion query. Progress width uses 0.35s ease-out. These declarations are not performance evidence.

## Shapes

Gently rounded controls sit inside slightly rounder cards and panels. Small actions use the small radius, standard fields and buttons use the control radius, and cards use the card radius with a panel variant. Badges, small calls to action, search and active navigation use pill-like rounding. Circular category thumbnails and icon buttons contrast with rectangular product photography. One-pixel green or warm-gray borders define fields and panels; imagery is clipped to its container.

## Components

### Buttons

Bold, compact and rounded. Green is the standard primary action; orange serves purchase and offer contexts, yellow provides emphasis, and white outlined actions use a green stroke. The base control has a 37px minimum height; catalogue and utility variants override it. Green hover changes to solid darker green; global button hover applies brightness(0.96). Disabled controls use opacity 0.5 and a not-allowed cursor. Global keyboard focus uses a 3px gold outline with a 3px offset; hero hotspot focus uses white.

### Inputs / Fields

White fields use a pale green stroke, the control radius and compact padding. Semibold labels sit above full-width fields. Checkboxes and radios use a green accent. Header search is a rounded composite field with a green action. Some composite inputs remove their own outline; keyboard-focus treatment requires review rather than an accessibility claim.

### Navigation

The desktop header layers announcement, logo/navigation/actions, search and illustrated category links. Active links receive a pale green pill; offers use an orange gradient. Mobile CSS switches to expandable navigation and scrollable categories. Farm navigation uses a forest rail with a pale active row.

### Chips / Badges

Green gradient capsules mark product status; orange is the alternate promotion badge. Discount labels are small red rectangles. Benefit chips and pack selectors use pale backgrounds, thin green borders and explicit selected states.

### Cards / Containers

Product cards combine an image region, floating badge and wishlist action, editable title, ratings, pack/price information and compact purchase controls. Their warm gradient has a thin border and clipped rounded corners. Standard content padding is 8px 10px 7px; denser shop and compact variants override it. Panels group forms, advice, weather and farm information using pale gradients and the panel padding token.

### Reference hero and trust passport

Heroes combine reference images with named links over visible calls to action; support adds live search. Product trust passports use a green title band, structured information rows, guidance and document actions. Reference content and QR artwork are illustrative, not proof of verification or live backend services.

## Do's and Don'ts

### Do:

- **Do** use the frontmatter palette and implemented green/orange gradients for matching controls.
- **Do** retain dense image-led sections and route-specific reference compositions.
- **Do** use editable HTML for catalogue content, forms, prices and new text.
- **Do** preserve visible keyboard focus and review composite fields and image hotspots during QA.
- **Do** use original high-resolution source assets when improving production fidelity.

### Don't:

- **Don't** treat reference raster text as responsive, localizable or independently editable content.
- **Don't** claim exact fidelity, mobile validation, accessibility conformance or performance approval from this documentation.
- **Don't** present illustrative catalogue, farm, weather, passport or agronomy data as live verified services.
- **Don't** replace deliberate reference variants with a new visual direction without a brief.
