---
name: HF Viewer Design System
description: A warm editorial index for exploring live Hugging Face models, combining oversized humanist headlines, restrained monospace metadata, paper-like surfaces, precise ruled grids, and sparse coral and yellow intelligence signals.
colors:
  primary: "#181815"
  secondary: "#77766f"
  tertiary: "#ff5c35"
  neutral: "#f6f5f0"
  ink: "#181815"
  muted: "#77766f"
  paper: "#f6f5f0"
  card: "#fbfaf6"
  line: "#d9d7cf"
  accent: "#ff5c35"
  yellow: "#f3d65c"
  success: "#4fa94d"
  success-text: "#477c45"
  success-line: "#8db28b"
  neutral-status: "#aaaaaa"
  error-line: "#d95a3d"
  error-surface: "#fff5f1"
  key-surface: "#efeee8"
  skeleton-dark: "#e9e7df"
  skeleton-light: "#f3f1eb"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: 126px
    fontWeight: 700
    lineHeight: 0.88
    letterSpacing: "-0.075em"
  display-emphasis:
    fontFamily: "Georgia, serif"
    fontWeight: 400
    letterSpacing: "-0.06em"
  dialog-title:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: 62px
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.055em"
  card-title:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: 25px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "DM Mono, monospace"
    fontSize: 10px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.08em"
spacing:
  1: 3px
  2: 5px
  3: 8px
  4: 10px
  5: 12px
  6: 14px
  7: 18px
  8: 20px
  9: 22px
  10: 28px
  11: 30px
  12: 42px
  page-inline: "clamp(20px, 4vw, 64px)"
  hero-inline: "clamp(20px, 6vw, 92px)"
rounded:
  none: 0px
  badge: 2px
  subtle: 3px
  pill: 99px
  circle: 999px
components:
  site-header:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: 74px
  toolbar:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: 72px
  filter-chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: 8px
  filter-chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: 8px
  model-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: 28px
  model-dialog:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    width: 1100px
  badge:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    rounded: "{rounded.badge}"
    padding: 5px
  capability-flag:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.badge}"
    padding: 4px

---

## Overview

HF Viewer should feel like an independent field guide to the open-model ecosystem, not a generic SaaS dashboard. Its character comes from tension: warm off-white paper and a faint fixed noise layer make live API data tactile; strict one-pixel rules and DM Mono labels make it inspectable; very large Manrope display type makes discovery feel editorial. Coral is a pointer, not a brand wash. The interface must remain quiet enough that model names, capabilities, providers, and provenance dominate.

Treat the tokens above as the current source of truth. Preserve the sparse palette, square geometry, deliberate type contrast, and dense information architecture when extending the product.

## Colors

- **Paper** (`#f6f5f0`) is the page and dialog canvas and is also the browser theme color. It avoids clinical dashboard white.
- **Card** (`#fbfaf6`) distinguishes controls and hover-elevated cards without introducing a new hue.
- **Ink** (`#181815`) is primary text, strong borders, active chips, and high-emphasis controls.
- **Muted** (`#77766f`) carries descriptions, authors, statistics, labels, and secondary guidance. Do not use it for essential state without another cue.
- **Line** (`#d9d7cf`) structures nearly everything: card grids, metrics, tables, inputs, and dividers. Strong boundaries use ink.
- **Accent** (`#ff5c35`) marks editorial eyebrows, gated access, interactive focus, and selected checkbox accent. Use it sparingly so it retains meaning.
- **Yellow** (`#f3d65c`) highlights provider capability flags, not general calls to action.
- **Success** uses `#4fa94d` for live dots and `#477c45` with `#8db28b` for open/available text and borders. A live dot includes a four-pixel translucent halo.
- Error treatment is `#fff5f1` behind an ink message with `#d95a3d` border and coral punctuation. Status must always be named in text.

## Typography

Manrope is the reading and display face, loaded at 400–800; DM Mono is the instrumentation face, loaded at 400 and 500. Georgia appears only as the italic human note inside the hero headline. System fallbacks are mandatory.

The hero runs at `clamp(58px, 8.8vw, 126px)`, 700 weight, `.88` leading, and `-.075em` tracking. Keep line breaks intentional and use Georgia emphasis at 400—not synthetic Manrope italics. Dialog titles use `clamp(30px, 5vw, 62px)`; card names use `clamp(18px, 2vw, 25px)`. Supporting hero copy is 15px/1.7.

Metadata is deliberately small: most labels and statistics are 8–11px DM Mono with `.04em–.18em` tracking and uppercase wording. This should label facts, never carry paragraphs. Preserve sentence case in descriptions and error explanations. Long model IDs and provider URLs require `overflow-wrap:anywhere`.

## Layout

The header spans the viewport with `clamp(20px, 4vw, 64px)` gutters. The hero is centered at 1320px maximum width; the explorer is centered at 1440px with the same page gutters and 100px bottom padding. The hero's generous vertical padding—up to 155px above and 126px below—creates the editorial opening before dense data.

The toolbar is a framed grid: flexible search, intrinsic sort, and 54px refresh action. Model cards form a border-shared three-column grid. Dataset and detail metrics form six-column strips. Prefer shared rules over isolated floating containers; data should read as one continuous index.

Spacing is functional rather than perfectly uniform. Common gaps are 5, 8, 10, 12, 15, 18, 20, 22, 28, 30, and 42px. Card padding is 28px, dialog sections use responsive `clamp(20px, 4vw, 50px)`, and bottom card statistics are anchored 27–28px from edges.

## Elevation & Depth

Most surfaces have no elevation. Structure comes from rules and whitespace. The only standard shadow is `0 16px 45px rgba(31, 29, 20, .08)`, used by the toolbar and a hovered card; a card also lifts 3px. The modal is deliberately stronger at `0 30px 100px rgba(0,0,0,.3)` over an `rgba(24,24,21,.62)` backdrop with 5px blur.

A fixed fractal-noise overlay at `.025` opacity gives the paper texture; it is pointer-inert and sits at z-index 20. The giant outlined “HF” watermark uses transparent fill and a one-pixel `rgba(24,24,21,.055)` stroke. Neither texture may reduce data legibility.

## Shapes

The system is predominantly square. Cards, toolbar, tables, previews, and dialog use zero-radius frames. Use 2px radius for badges and signals, 3px for capability controls, keyboard hints, and skeletons, and 99px only for task filters. Avatars, provider marks, status dots, and the dialog close control are circles.

This contrast is intentional: rectangles describe datasets and operations; circles identify people, providers, or compact point states. Do not soften the whole interface with fashionable rounded cards.

## Components

- **Header:** three columns at desktop: emoji wordmark, centered live provenance, outbound HF Models link. At 900px the center metadata disappears and the layout becomes two columns.
- **Emoji logo:** render the native `🤗` at 25px inside a 29px square, with `font-family: system-ui`; pair it with uppercase “HF VIEWER.” It is friendly ecosystem shorthand, not decoration. Keep `aria-hidden="true"` on the emoji and put “HF Viewer home” on the link. Do not recolor, crop, animate, or repeat it as an icon language.
- **Toolbar:** search has a visible label for assistive technology, magnifier, placeholder, and `⌘ K` hint. Sort uses a native select and CSS chevron. Refresh is an icon button. Preserve strong outer ink border and internal line dividers.
- **Task filters:** horizontally scroll when necessary. Default is transparent with muted text; active is ink with white text. The result count sits separately and reports state.
- **Capability bar:** checkboxes expose Has API, Tool calling, Structured output, and Open access; provider remains a native select; Clear is an underlined text action. Checked chips invert to ink. These filters describe evidence from model/provider data, not inferred model quality.
- **Dataset summary:** show feed count, LLM/VLM count, provider routes, live routes, tool-calling models, and structured-output models. Values are Manrope; labels are DM Mono.
- **Model card:** entire article is keyboard operable with Enter/Space. Show author/avatar, access and metadata badges, model name, task, capability signals, downloads/likes/recency, and overlapping provider marks. Focus is a two-pixel coral inset outline.
- **Dialog:** use native `<dialog>`, labelled by the model title, close on its button/backdrop/Escape, and provide a direct Hugging Face link. Metrics precede the horizontally scrollable provider table. On mobile it becomes a borderless full-screen sheet.
- **Feedback states:** shimmer skeletons reserve card geometry; an empty state provides a recovery instruction; the error panel names the failure and offers Try Again. Live regions announce result, summary, and loading changes.

## Do's and Don'ts

### Do

- Use warm surfaces and one-pixel rules to organize dense factual content.
- Keep model identity and provenance more prominent than aggregate scores.
- Pair every color-coded state with text, shape, or position.
- Use native inputs, select, dialog, links, and buttons before custom controls.
- Format large numbers compactly while retaining explicit metric labels.
- Verify intelligence claims against returned API/provider fields.
- Preserve visible keyboard focus and complete empty, loading, and error paths.

### Don't

- Don't turn coral or yellow into large background fills or decorative gradients.
- Don't add rounded dashboard tiles, glass effects, or extra shadow tiers.
- Don't use DM Mono for prose or Manrope display styling for dense table labels.
- Don't rank a model as “best,” “smart,” or “safe” from popularity or capability flags.
- Don't imply that a provider route is live, open, cheap, or tool-capable without source data.
- Don't substitute the Hugging Face emoji for button icons or status indicators.
- Don't hide model access restrictions, source links, or data-unavailable states.

## Motion

Motion communicates response, not personality. Cards transition background, transform, and shadow over 200ms and lift 3px; filters transition over 180ms; the refresh glyph rotates 90° over 300ms on hover; loading shimmer runs for 1.4s across a 200% gradient. Smooth document scrolling is allowed. Under `prefers-reduced-motion: reduce`, smooth scrolling is disabled and all animation and transition durations collapse to `.01ms`. Never animate live metrics merely to attract attention.

## Responsive Behavior

At 900px, card grids move from three to two columns, six-cell summary and detail strips become three columns, and centered header provenance is removed. At 640px, the header drops from 74px to 62px; the toolbar becomes search/refresh on row one and sort across row two; filters remain horizontally scrollable; cards become one column with 10px inline padding; summary and detail strips become two columns; footer and section headings stack. The dialog fills `100vw × 100vh`; provider tables retain a 760px minimum width inside horizontal scrolling rather than crushing columns. Preserve content and actions at every breakpoint—only reflow or hide redundant provenance.

## Data Visualization & LLM Intelligence

HF Viewer visualizes comparisons as aligned metric strips, ruled tables, compact counters, badges, and status dots rather than charts. This suits heterogeneous model metadata: exact values and availability matter more than decorative trends. Maintain column alignment, explicit units, and provider-reported price context (“per 1M tokens when available”). Use em dashes or clear unavailable text for missing values; never coerce absence to zero.

“LLM / VLM,” API availability, tool calling, structured output, open access, provider routes, and live routes are facets, not endorsements. Separate model-level facts from provider-level capabilities. Yellow row flags identify discrete supported features; green identifies confirmed availability; gray indicates neutral or unknown. Do not synthesize intelligence, benchmark comparisons, or safety conclusions that the payload does not contain.

## Accessibility

Retain semantic headings, articles, tables, figures, native dialog, labelled controls, `aria-live="polite"` result regions, screen-reader-only labels, and descriptive link/button names. Interactive cards require `tabindex="0"`, Enter and Space parity, and `:focus-visible`. The texture is `aria-hidden` and pointer-inert; the emoji logo is hidden from assistive technology because the parent link supplies its name. Never rely on 8–10px labels alone for primary instructions, and validate the muted-on-paper combination when text becomes essential. External links must state destination in their text and keep safe `rel` attributes.

## Content Voice

Write like a precise, calm index maintained close to the data. Navigation and metadata are terse uppercase nouns: “THE OPEN MODEL INDEX,” “LIVE ROUTES,” “OPEN ACCESS.” Explanations are plain sentence case: “Prices are provider-reported…” Use concrete verbs—find, search, filter, compare, open, retry—and name Hugging Face when provenance matters. Error copy is candid (“Couldn't reach Hugging Face.”) and immediately gives a next action. Avoid hype, anthropomorphism, benchmark theater, and unsupported superlatives. Prefer “tool-calling model” over “agentic,” and “data unavailable” over invented certainty.
