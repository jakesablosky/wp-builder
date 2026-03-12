# Block Component Library

Canonical Gutenberg block components for the website builder toolkit. Every component uses the **serialization triple**: JSON attributes in block comment + CSS classes on HTML element + inline `style` attribute.

**Before assembling any page or post:** Read `brand.json` and substitute token placeholders (e.g., `{{colors.primary}}`) with actual values.

## Image Guidelines

- **Hero images:** landscape, minimum 1920x800px, JPEG/WebP, under 2MB
- **Section images:** landscape, minimum 1200px wide
- **Inline images:** any orientation, minimum 800px wide

---

## 1. Hero Cover

Full-width cover block with image background and H1 title overlay.

```html
<!-- wp:cover {"url":"IMAGE_URL","id":IMAGE_ID,"dimRatio":50,"customOverlayColor":"#000000","align":"full","style":{"spacing":{"padding":{"top":"{{spacing.hero_padding}}","bottom":"{{spacing.hero_padding}}","left":"2rem","right":"2rem"}}}} -->
<div class="wp-block-cover alignfull" style="padding-top:{{spacing.hero_padding}};padding-bottom:{{spacing.hero_padding}};padding-left:2rem;padding-right:2rem">
  <span aria-hidden="true" class="wp-block-cover__background has-background-dim" style="background-color:#000000"></span>
  <img class="wp-block-cover__image-background wp-image-IMAGE_ID" alt="ALT_TEXT" src="IMAGE_URL" data-object-fit="cover" />
  <div class="wp-block-cover__inner-container">
    <!-- wp:heading {"level":1,"style":{"typography":{"fontSize":"{{typography.hero_title.size}}","fontWeight":"{{typography.hero_title.weight}}"},"color":{"text":"{{colors.white}}"}}} -->
    <h1 class="wp-block-heading has-text-color" style="color:{{colors.white}};font-size:{{typography.hero_title.size}};font-weight:{{typography.hero_title.weight}}">Page Title</h1>
    <!-- /wp:heading -->
  </div>
</div>
<!-- /wp:cover -->
```

**Without image** (heading-only fallback):
```html
<!-- wp:heading {"level":1,"style":{"typography":{"fontSize":"{{typography.hero_title.size}}","fontWeight":"{{typography.hero_title.weight}}"},"color":{"text":"{{colors.text}}"}}} -->
<h1 class="wp-block-heading has-text-color" style="color:{{colors.text}};font-size:{{typography.hero_title.size}};font-weight:{{typography.hero_title.weight}}">Page Title</h1>
<!-- /wp:heading -->
```

> WRONG: `"overlayColor":"black"` — uses theme slug, may not exist.
> RIGHT: `"customOverlayColor":"#000000"` — inline hex, works on any theme.

---

## 2. Section Heading

H2 with explicit color and font size. Theme defaults (often lime green or bright blue) WILL leak through without these.

```html
<!-- wp:heading {"style":{"typography":{"fontSize":"{{typography.section_h2.size}}","fontWeight":"{{typography.section_h2.weight}}"},"color":{"text":"{{colors.text}}"}}} -->
<h2 class="wp-block-heading has-text-color" style="color:{{colors.text}};font-size:{{typography.section_h2.size}};font-weight:{{typography.section_h2.weight}}">Section Title</h2>
<!-- /wp:heading -->
```

> WRONG: `<h2 class="wp-block-heading">Title</h2>` — no color, no fontSize. Theme default leaks.
> RIGHT: Always include `color`, `fontSize`, `fontWeight` in both JSON attrs and inline style.

---

## 3. Body Paragraph

Paragraph with consistent font size and line height.

```html
<!-- wp:paragraph {"style":{"typography":{"fontSize":"{{typography.body.size}}","lineHeight":"{{typography.body.line_height}}"}}} -->
<p style="font-size:{{typography.body.size}};line-height:{{typography.body.line_height}}">Your content here. Keep paragraphs to 2-3 sentences for readability.</p>
<!-- /wp:paragraph -->
```

> WRONG: `<!-- wp:paragraph --><p>Text</p><!-- /wp:paragraph -->` — bare block, no styling applied.
> RIGHT: Every paragraph gets `fontSize` and `lineHeight` at minimum.

---

## 4. Inline Image

Image within content flow with alt text and size slug.

```html
<!-- wp:image {"id":IMAGE_ID,"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="IMAGE_URL" alt="Descriptive alt text" class="wp-image-IMAGE_ID"/></figure>
<!-- /wp:image -->
```

> WRONG: Missing `sizeSlug` — WordPress may serve the full-resolution original.
> RIGHT: Always include `sizeSlug` (`"large"`, `"medium"`, or `"full"`).

---

## 5. Full-Width Section Image

Visual rhythm separator between major sections.

```html
<!-- wp:image {"align":"full","id":IMAGE_ID,"sizeSlug":"full","linkDestination":"none"} -->
<figure class="wp-block-image alignfull size-full"><img src="IMAGE_URL" alt="Descriptive alt text" class="wp-image-IMAGE_ID"/></figure>
<!-- /wp:image -->
```

Use landscape images only. Portrait images will be cropped awkwardly at full width.

---

## 6. Two-Column Layout

Side-by-side content. Good for text + image or feature comparisons.

```html
<!-- wp:columns {"style":{"spacing":{"blockGap":{"left":"{{spacing.section_gap}}"}}}} -->
<div class="wp-block-columns" style="gap:{{spacing.section_gap}}">
  <!-- wp:column -->
  <div class="wp-block-column">
    <!-- wp:heading {"level":3,"style":{"typography":{"fontSize":"{{typography.subsection_h3.size}}","fontWeight":"{{typography.subsection_h3.weight}}"},"color":{"text":"{{colors.text}}"}}} -->
    <h3 class="wp-block-heading has-text-color" style="color:{{colors.text}};font-size:{{typography.subsection_h3.size}};font-weight:{{typography.subsection_h3.weight}}">Column Heading</h3>
    <!-- /wp:heading -->
    <!-- wp:paragraph {"style":{"typography":{"fontSize":"{{typography.body.size}}","lineHeight":"{{typography.body.line_height}}"}}} -->
    <p style="font-size:{{typography.body.size}};line-height:{{typography.body.line_height}}">Column content here.</p>
    <!-- /wp:paragraph -->
  </div>
  <!-- /wp:column -->
  <!-- wp:column -->
  <div class="wp-block-column">
    <!-- wp:heading {"level":3,"style":{"typography":{"fontSize":"{{typography.subsection_h3.size}}","fontWeight":"{{typography.subsection_h3.weight}}"},"color":{"text":"{{colors.text}}"}}} -->
    <h3 class="wp-block-heading has-text-color" style="color:{{colors.text}};font-size:{{typography.subsection_h3.size}};font-weight:{{typography.subsection_h3.weight}}">Column Heading</h3>
    <!-- /wp:heading -->
    <!-- wp:paragraph {"style":{"typography":{"fontSize":"{{typography.body.size}}","lineHeight":"{{typography.body.line_height}}"}}} -->
    <p style="font-size:{{typography.body.size}};line-height:{{typography.body.line_height}}">Column content here.</p>
    <!-- /wp:paragraph -->
  </div>
  <!-- /wp:column -->
</div>
<!-- /wp:columns -->
```

---

## 7. Callout Box

Highlighted info block with background color and border.

```html
<!-- wp:group {"style":{"color":{"background":"{{colors.surface}}"},"border":{"left":{"color":"{{colors.primary}}","width":"4px"}},"spacing":{"padding":{"top":"{{spacing.card_padding}}","bottom":"{{spacing.card_padding}}","left":"{{spacing.card_padding}}","right":"{{spacing.card_padding}}"}}}} -->
<div class="wp-block-group has-background" style="background-color:{{colors.surface}};border-left:4px solid {{colors.primary}};padding:{{spacing.card_padding}}">
  <!-- wp:paragraph {"style":{"typography":{"fontSize":"{{typography.body.size}}","lineHeight":"{{typography.body.line_height}}"}}} -->
  <p style="font-size:{{typography.body.size}};line-height:{{typography.body.line_height}}">Important information or tip goes here.</p>
  <!-- /wp:paragraph -->
</div>
<!-- /wp:group -->
```

---

## 8. Button

Centered CTA button. Styles go on the inner `<a>`, NOT the wrapper `<div>`.

```html
<!-- wp:buttons {"layout":{"type":"flex","justifyContent":"center"}} -->
<div class="wp-block-buttons">
  <!-- wp:button {"style":{"color":{"background":"{{colors.primary}}","text":"{{colors.white}}"},"border":{"radius":"6px"},"typography":{"fontSize":"{{typography.body.size}}"}}} -->
  <div class="wp-block-button"><a class="wp-block-button__link has-text-color has-background wp-element-button" href="{{cta.url}}" style="background-color:{{colors.primary}};color:{{colors.white}};border-radius:6px;font-size:{{typography.body.size}}">{{cta.text}}</a></div>
  <!-- /wp:button -->
</div>
<!-- /wp:buttons -->
```

> WRONG: `style="background-color:blue"` on the `<div class="wp-block-button">` wrapper.
> RIGHT: All styles on the inner `<a class="wp-block-button__link">` element.

---

## 9. Spacer

Breathing room between sections.

```html
<!-- wp:spacer {"height":"{{spacing.section_gap}}"} -->
<div style="height:{{spacing.section_gap}}" class="wp-block-spacer"></div>
<!-- /wp:spacer -->
```

Use between major sections. Don't overuse — one spacer between sections is enough.

---

## 10. CTA Footer

Dark-background closing section with heading, supporting text, and button.

```html
<!-- wp:group {"style":{"color":{"background":"{{colors.text}}"},"spacing":{"padding":{"top":"3rem","bottom":"3rem","left":"2rem","right":"2rem"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group has-background" style="background-color:{{colors.text}};padding:3rem 2rem">
  <!-- wp:heading {"textAlign":"center","style":{"typography":{"fontSize":"{{typography.section_h2.size}}","fontWeight":"{{typography.section_h2.weight}}"},"color":{"text":"{{colors.white}}"}}} -->
  <h2 class="wp-block-heading has-text-align-center has-text-color" style="color:{{colors.white}};font-size:{{typography.section_h2.size}};font-weight:{{typography.section_h2.weight}}">Ready to Get Started?</h2>
  <!-- /wp:heading -->
  <!-- wp:paragraph {"align":"center","style":{"typography":{"fontSize":"{{typography.body.size}}"},"color":{"text":"{{colors.white}}"}}} -->
  <p class="has-text-align-center has-text-color" style="color:{{colors.white}};font-size:{{typography.body.size}}">Supporting text that reinforces the value proposition.</p>
  <!-- /wp:paragraph -->
  <!-- wp:buttons {"layout":{"type":"flex","justifyContent":"center"}} -->
  <div class="wp-block-buttons">
    <!-- wp:button {"style":{"color":{"background":"{{colors.primary}}","text":"{{colors.white}}"},"border":{"radius":"6px"},"typography":{"fontSize":"{{typography.body.size}}"}}} -->
    <div class="wp-block-button"><a class="wp-block-button__link has-text-color has-background wp-element-button" href="{{cta.url}}" style="background-color:{{colors.primary}};color:{{colors.white}};border-radius:6px;font-size:{{typography.body.size}}">{{cta.text}}</a></div>
    <!-- /wp:button -->
  </div>
  <!-- /wp:buttons -->
</div>
<!-- /wp:group -->
```

---

## Anti-Patterns (Common LLM Block Assembly Errors)

### 1. Missing companion class
WRONG: `class="wp-block-heading"` with `"color":{"text":"#1E293B"}` in JSON
RIGHT: `class="wp-block-heading has-text-color"` — the `has-text-color` class is required for WordPress to apply the color.

### 2. Button styles on wrong element
WRONG: Inline styles on `<div class="wp-block-button">`
RIGHT: Inline styles on `<a class="wp-block-button__link">`

### 3. Ghost paragraphs
WRONG: Blank lines between block comments create empty `wp:paragraph` blocks
RIGHT: No blank lines between closing `<!-- /wp:block -->` and next `<!-- wp:block -->`

### 4. Cover overlay confusion
WRONG: `"overlayColor":"black"` — references a theme color slug that may not exist
RIGHT: `"customOverlayColor":"#000000"` — inline hex works on any theme

### 5. Missing dimRatio on cover
WRONG: Cover block without `"dimRatio"` — defaults to 100% opaque overlay, hiding the image
RIGHT: `"dimRatio":50` — 50% overlay for readable text over photo

### 6. Heading without explicit color
WRONG: `<!-- wp:heading -->` with no color attributes — theme default bleeds through
RIGHT: Always include `"color":{"text":"#HEX"}` in JSON AND `style="color:#HEX"` in HTML

### 7. Image without sizeSlug
WRONG: `<!-- wp:image {"id":123} -->` — WordPress may serve the unoptimized original
RIGHT: `<!-- wp:image {"id":123,"sizeSlug":"large"} -->` — serves responsive size

### 8. Inline CSS in page content
WRONG: `<style>.my-class { color: red; }</style>` inside page content
RIGHT: Never put `<style>` tags in page content. On managed hosting with aggressive caching (SiteGround, WP Engine), this can cause blank pages for anonymous visitors. Use the WordPress Customizer, a mu-plugin, or theme.json for custom CSS.
