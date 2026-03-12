---
name: build-content
description: Assemble a blog post from a draft and push to WordPress with styled Gutenberg blocks, hero image, design tokens, and quality gates
command: build-content
version: 2.0.0
references:
  - references/block-components.md
  - references/brand.json
---

# Build Content

Assemble a blog post from a content draft (markdown or inline) and push it to WordPress as a **styled draft post** with Gutenberg blocks. Every block gets explicit design tokens from `brand.json`.

## Input

The user provides ONE of:
- A local markdown file path containing the blog draft
- Inline content in the conversation
- A title/topic for a new post (Claude will help draft it)

Optional:
- Category name(s) to assign
- Tag name(s) to assign
- Featured image (local file path)

## Workflow

### Step 1: Load References

Before any other action, read these files using the Read tool:

1. **`references/brand.json`** — design tokens (colors, typography, spacing, CTA config)
2. **`references/block-components.md`** — canonical Gutenberg block templates with anti-patterns

Parse `brand.json` as JSON. If the file is missing, warn the user and use shipped defaults (same as build-page).

- **VERIFY:** `brand.json` parses as valid JSON. If malformed, STOP and report the parse error.

### Step 2: Gather Content

Read or receive the draft content. Identify:
- **Title** (H1 or first heading)
- **Slug** (kebab-case from title)
- **Sections** (H2 headings)
- **Body paragraphs**
- **Images** (referenced local file paths)
- **Internal links** (links to other pages/posts on the site)
- **CTAs** (calls to action — use `brand.cta.url` if none specified)

**If the user provided only a topic/title** (no draft content): Inform the user — "I'll draft the content based on this topic. Generated text should be reviewed for accuracy before publishing." Then draft 800-1200 words of content with the standard blog structure (intro, 3-5 sections, conclusion with CTA).

### Step 3: Pre-flight Checks

1. **Check for existing post:** Use `wp_list_posts` with `search` param matching the title
2. If a draft with the same title exists: Ask user — "This will REPLACE all content in the existing draft. Any manual edits will be lost. Update existing or create new?"
3. If a published post with the same title exists: STOP — ask user what they want to do

4. **Check categories:** Use `wp_list_categories`. If the user specified categories, verify they exist. Create if needed with `wp_create_category`.
   - **VERIFY:** Category creation succeeded. Report any failures.

5. **Check tags:** Use `wp_list_tags` / `wp_create_tag`. Same pattern as categories.

### Step 4: Upload Images

If the draft references local image files:
1. Upload each via `wp_upload_media`
2. Set descriptive `alt_text` on each via `wp_update_media`
3. Track the hero image ID for `featured_media`

If an image upload fails, log the error and continue. Report failures at the end.

### Step 5: Assemble Gutenberg Blocks

Convert the draft into Gutenberg block markup using component templates from `block-components.md`. Substitute all `{{token}}` placeholders with values from `brand.json`.

**Blog post structure:**

1. **Hero Cover** (component 1) — with image and H1 title overlay. If no image, use heading-only fallback.
2. **Section Heading** (component 2) — H2 immediately after hero. Required before first paragraph.
3. **Body Paragraphs** (component 3) — max 3 sentences per block
4. **Full-Width Images** (component 5) — between major sections for visual rhythm
5. **Inline Images** (component 4) — within content flow
6. **Callout Boxes** (component 7) — for key takeaways, tips, statistics
7. **Button** (component 8) — mid-article CTA (approximately halfway through)
8. Continue sections with headings, paragraphs, images...
9. **CTA Footer** (component 10) — final section with booking/contact CTA
10. **Spacers** (component 9) — between major sections, not between every block

**Key rules (same as build-page plus):**
- Every heading gets explicit `color` and `fontSize` from brand tokens
- Every paragraph gets `fontSize` and `lineHeight`
- No blank lines between block comments
- Button styles on inner `<a>`, not wrapper `<div>`
- Cover blocks: `customOverlayColor` (hex), `dimRatio:50`
- No `<style>` tags in content
- H2 must appear before the first body paragraph (sets section context)
- At least 2 CTAs: one mid-article, one at the end

### Step 6: Validation Gate

Before pushing, verify the assembled markup:

1. **Heading hierarchy:** H1 only in hero, H2 for sections, H3 for subsections. No skipped levels.
2. **No bare blocks:** Every heading has `color` in JSON + inline style. Every paragraph has `fontSize`.
3. **CTA count:** At least 2 button blocks (mid-article + end).
4. **Internal links:** At least 1 internal link in the content (to another page/post on the site).
5. **Image alt text:** Every `wp:image` block has a non-empty `alt` attribute.
6. **Title length:** Under 60 characters (SEO best practice).
7. **H2 after hero:** An H2 appears before the first `wp:paragraph`.
8. **No `<style>` tags** in content.

- **VERIFY:** All checks pass. Auto-fix where possible (add missing tokens, adjust heading levels). Max 2 auto-fix attempts, then report remaining issues to user.

### Step 7: Generate Excerpt

Extract the first paragraph of content (the text, not block markup). Strip any HTML tags or markdown syntax. Truncate to 155 characters, ending at a word boundary. This becomes the post excerpt for SEO/social previews.

### Step 8: Push to WordPress

Use `wp_create_post` (new) or `wp_update_post` (existing draft) with:
- `title`: post title
- `content`: assembled Gutenberg block markup
- `status`: `"draft"` — always draft, never publish directly
- `slug`: kebab-case slug
- `categories`: array of category IDs
- `tags`: array of tag IDs
- `featured_media`: hero image ID (if uploaded)
- `excerpt`: generated excerpt from Step 7

Record the pre-push block count.

### Step 9: Post-Push Verification

1. Re-fetch the post via `wp_get_post` with the returned ID
2. Count blocks in returned content
3. Compare pre-push vs post-push block count
4. Check content length delta

**Report to user:**
- Post ID and draft URL
- Block survival: "X of Y blocks survived push"
- Categories and tags assigned
- Featured media set (yes/no)
- Status: draft
- "Review the draft in WordPress admin, then publish when ready"

**If content length dropped >10%:** Warn about `wp_kses` stripping and `unfiltered_html` capability.

## Important Notes

- **Always push as draft** — never auto-publish
- **Heading hierarchy matters** — H1 only in hero, H2 for sections, H3 for subsections
- **Alt text on every image** — accessibility and SEO
- **Excerpt** — always set a custom plain-text excerpt, don't rely on WordPress auto-generation
- **Content safety** — the MCP server validates all content for `<script>` tags and event handlers
- **No inline `<style>` blocks** — causes caching issues on managed hosting
- **Generated content** — if you drafted from a topic (not a user-provided draft), remind the user to review for accuracy

## Graceful Degradation

| Condition | Fallback |
|-----------|----------|
| `brand.json` missing | Use shipped defaults, warn user to customize |
| `brand.json` malformed | STOP with parse error and guidance |
| `block-components.md` missing | STOP — skill cannot produce styled output without templates |
| No images provided | Use heading-only hero, skip image blocks |
| Image upload fails | Continue without that image, report which failed |
| Category doesn't exist | Create it automatically (root-level) |
| Tag doesn't exist | Create it automatically |
| Post exists (published) | STOP, ask user |
| Post exists (draft) | Confirm replacement with data loss warning |
| MCP connection fails | Report error, suggest `npm run test-connection` |
| Post-push block count drops >20% | Warn about `unfiltered_html` capability |
| Validation gate fails after 2 auto-fixes | Report issues, ask user whether to proceed |
| Content generated from topic only | Remind user to review for accuracy |
