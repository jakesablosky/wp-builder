---
name: build-page
description: Assemble a landing page from a content brief and push to WordPress as a styled draft with design tokens and quality gates
command: build-page
version: 2.0.0
references:
  - references/block-components.md
  - references/brand.json
---

# Build Page

Assemble a landing page from a content brief and push it to WordPress as a **styled draft page** using Gutenberg blocks via the WordPress MCP. Every block gets explicit design tokens (colors, typography, spacing) from `brand.json`.

## Input

The user provides ONE of:
- A local markdown file path containing the page content
- Inline content in the conversation
- A slug for an existing draft to update

## Workflow

### Step 1: Load References

Before any other action, read these files using the Read tool:

1. **`references/brand.json`** — design tokens (colors, typography, spacing, CTA config)
2. **`references/block-components.md`** — canonical Gutenberg block templates with anti-patterns

Parse `brand.json` as JSON. If the file is missing, warn the user and use these defaults:
```json
{
  "colors": { "primary": "#2563EB", "primary_dark": "#1D4ED8", "surface": "#F8FAFC", "text": "#1E293B", "text_muted": "#64748B", "white": "#FFFFFF" },
  "typography": { "hero_title": { "size": "42px", "weight": 700 }, "section_h2": { "size": "28px", "weight": 600 }, "subsection_h3": { "size": "20px", "weight": 600 }, "body": { "size": "17px", "weight": 400, "line_height": "1.7" } },
  "spacing": { "section_gap": "2rem", "hero_padding": "4rem 2rem", "card_padding": "1.5rem" },
  "cta": { "url": "https://yoursite.com/contact", "text": "Get Started" }
}
```

- **VERIFY:** `brand.json` parses as valid JSON. If malformed, STOP and report the parse error with guidance to fix it.

### Step 2: Gather Content

If the user provided a file path, read it. If inline, use the conversation content.

Extract from the content:
- **Page title** (H1 or first heading)
- **Slug** (from title, kebab-case)
- **Sections** (H2s become page sections)
- **CTAs** (any calls to action — use `brand.cta.url` if none specified)
- **Images** (any referenced local file paths)

### Step 3: Pre-flight Checks

1. **Check for existing page:** Use `wp_list_pages` with `search` param matching the title
2. If found and is a **draft**: Ask user — "This will REPLACE all content in the existing draft. Any manual edits will be lost. Proceed?"
3. If found and is **published**: STOP — ask user what they want to do (update draft, create new page, cancel)
4. **VERIFY:** If multiple pages match the search, show all matches and ask user to disambiguate.

### Step 4: Upload Images

If the content references local image files:
1. Upload each via `wp_upload_media`
2. Set descriptive `alt_text` via `wp_update_media`
3. Track the hero image ID for `featured_media`

If an image upload fails, log the error and continue without that image. Report failures at the end.

### Step 5: Assemble Gutenberg Blocks

Convert the content into Gutenberg block markup using the component templates from `block-components.md`. Substitute all `{{token}}` placeholders with values from `brand.json`.

**Assembly guidance:**
- Start with a Hero Cover (component 1) if a hero image is available, otherwise use heading-only fallback
- Use Section Headings (component 2) for each H2
- Use Body Paragraphs (component 3) for text content — max 3 sentences per block
- Use Spacers (component 9) between major sections for breathing room
- Place at least one Button (component 8) CTA — use `brand.cta.url` and `brand.cta.text`
- End with a CTA Footer (component 10) as the page closer
- Use Full-Width Images (component 5) between sections if images are available
- Use Callout Boxes (component 7) for tips, highlights, or key stats
- Use Two-Column Layouts (component 6) for comparisons or feature grids

**Key rules:**
- Every heading gets explicit `color` and `fontSize` from brand tokens
- Every paragraph gets `fontSize` and `lineHeight`
- No blank lines between block comments (creates ghost paragraphs)
- Button styles go on inner `<a>`, not wrapper `<div>`
- Cover blocks use `customOverlayColor` (hex), not `overlayColor` (slug)
- Cover blocks need `dimRatio` (50 is a good default)
- No `<style>` tags anywhere in the content

### Step 6: Validation Gate

Before pushing to WordPress, verify the assembled markup:

1. **Heading hierarchy:** H1 only in hero (if present), H2 for sections, H3 for subsections. No skipped levels (H1 → H3).
2. **No bare blocks:** Every `wp:heading` has `color` in JSON attributes AND inline style. Every `wp:paragraph` has `fontSize`.
3. **CTA present:** At least 1 `wp:button` block with a non-placeholder URL.
4. **No `<style>` tags** in the assembled content.
5. **Serialization triple:** Spot-check 2-3 styled blocks for all 3 layers (JSON attrs, CSS classes, inline style).

- **VERIFY:** All checks pass. If any fail, fix automatically by adding missing token values from `brand.json`. Max 2 auto-fix attempts. If issues remain after 2 attempts, report to user and ask whether to proceed anyway or stop.

### Step 7: Push to WordPress

Use `wp_create_page` (new) or `wp_update_page` (existing draft) with:
- `title`: page title
- `content`: assembled Gutenberg block markup
- `status`: `"draft"` — always draft, never publish directly
- `slug`: kebab-case slug
- `featured_media`: hero image ID (if uploaded)

Record the pre-push block count (count `<!-- wp:` occurrences, excluding closing tags).

### Step 8: Post-Push Verification

1. Re-fetch the page via `wp_get_page` with the returned ID
2. Count blocks in the returned content
3. Compare pre-push vs post-push block count
4. Check content length delta

**Report to user:**
- Page ID and draft URL
- Block survival: "X of Y blocks survived push"
- Status: draft

**If content length dropped >10%:** Warn — "WordPress may have stripped block attributes. Check the draft in wp-admin. Your user role may need the `unfiltered_html` capability (requires Administrator role)."

**If block count dropped >20%:** Warn with same message, suggest running `npm run test-connection` to check capabilities.

## Important Notes

- **Always push as draft** — never publish directly from this skill
- **Content safety** — the MCP server validates all content for `<script>` tags and event handlers before pushing
- **Large content** — the MCP handles content up to ~40KB without issues
- **No inline `<style>` blocks** — on managed hosting with aggressive caching, inline styles in page content can cause blank pages for anonymous visitors

## Graceful Degradation

| Condition | Fallback |
|-----------|----------|
| `brand.json` missing | Use shipped defaults, warn user to customize |
| `brand.json` malformed | STOP with parse error and guidance |
| `block-components.md` missing | STOP — skill cannot produce styled output without templates |
| No images provided | Use heading-only hero, skip image blocks |
| Image upload fails | Continue without that image, report which failed |
| Page exists (published) | STOP, ask user |
| Page exists (draft) | Confirm replacement with data loss warning |
| MCP connection fails | Report error, suggest `npm run test-connection` |
| Post-push block count drops >20% | Warn about `unfiltered_html` capability |
| Validation gate fails after 2 auto-fixes | Report remaining issues, ask user whether to proceed |
