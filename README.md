# Website Builder Toolkit for Claude Code

Build WordPress pages and blog posts directly from Claude Code using natural language. Write a content brief in markdown, run `/build-page` or `/build-content`, and get a **styled** WordPress draft with proper colors, typography, and spacing — ready to review and publish.

## What's Included

| Component | What It Does |
|-----------|-------------|
| `wordpress-mcp/` | MCP server that connects Claude Code to your WordPress site (20 tools: posts, pages, media, categories, tags) |
| `website-builder/` | Claude Code plugin with 2 skills and a design token system |
| `examples/` | Sample content briefs to test with |

**Skills:**
- `/build-page` — landing pages from a content brief
- `/build-content` — blog posts from a draft or topic

**Design system:**
- `brand.json` — your colors, typography, spacing, and CTA config (edit once, applied everywhere)
- `block-components.md` — 10 canonical Gutenberg block templates with anti-pattern warnings

## Prerequisites

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) installed
- A WordPress site with:
  - REST API enabled (most WordPress sites have this by default)
  - An admin account with an Application Password
  - Gutenberg editor active (not Classic Editor plugin)
- Node.js 18+

## Setup

### 1. Clone This Repo

```
git clone <repo-url> ~/website-builder-toolkit
cd ~/website-builder-toolkit
```

### 2. Create a WordPress Application Password

1. Log into your WordPress admin
2. Go to **Users > Your Profile**
3. Scroll to **Application Passwords**
4. Enter a name (e.g., "Claude Code") and click **Add New Application Password**
5. Copy the generated password — you won't see it again

> Application Passwords require HTTPS. If you're on localhost, add this filter to your theme's `functions.php`: `add_filter('wp_is_application_passwords_available', '__return_true');`

### 3. Configure the MCP Server

```
cd wordpress-mcp
cp .env.example .env
```

Edit `.env` with your credentials:

```
WP_SITE_URL=https://yoursite.com
WP_USERNAME=your_username
WP_APP_PASSWORD=xxxx xxxx xxxx xxxx xxxx xxxx
```

Install dependencies and build:

```
npm install
npm run build
```

### 4. Test Your Connection

```
npm run test-connection
```

This validates your credentials and reports your site URL, username, role, and capabilities. Fix any issues before proceeding.

### 5. Register the MCP Server with Claude Code

```
claude mcp add wordpress-mcp -- node ~/website-builder-toolkit/wordpress-mcp/dist/index.js
```

Restart Claude Code after adding the server.

### 6. Install the Plugin

```
claude plugin install ~/website-builder-toolkit/website-builder
```

### 7. Customize Your Brand (Optional but Recommended)

Edit `website-builder/references/brand.json` with your brand colors, typography, and CTA URL:

```json
{
  "colors": {
    "primary": "#2563EB",
    "text": "#1E293B",
    "white": "#FFFFFF"
  },
  "cta": {
    "url": "https://yoursite.com/contact",
    "text": "Get Started"
  }
}
```

The toolkit ships with neutral defaults (blue primary, slate text) that produce styled output even without customization. Edit this file to match your brand.

## Usage

### Build a Landing Page

```
/build-page
```

Then provide a content brief — paste it inline or point to a markdown file:

> "Build a page from examples/sample-page-brief.md"

Claude will:
1. Load your brand tokens and block templates
2. Parse the content into sections
3. Convert to styled Gutenberg blocks with your colors, typography, and spacing
4. Run validation checks (heading hierarchy, CTA presence, no bare blocks)
5. Push to WordPress as a **draft**
6. Verify the content survived the push
7. Give you the draft URL to review

### Build a Blog Post

```
/build-content
```

> "Build a blog post from examples/sample-blog-draft.md, category: Marketing Tips"

Claude will:
1. Load your brand tokens and block templates
2. Parse the draft and create categories/tags if needed
3. Build styled Gutenberg blocks with hero, sections, CTAs
4. Upload any referenced images with alt text
5. Generate a plain-text excerpt for SEO
6. Push as a **draft** with categories, tags, and featured image
7. Verify block survival and report results

### Direct MCP Tools

You can also use the WordPress MCP tools directly:

- "List my recent blog posts"
- "Upload this image to my media library"
- "Create a new category called Marketing Tips"
- "Show me the content of page 42"

## Theme Compatibility

**Required:**
- Gutenberg editor active (not Classic Editor plugin)
- Theme supports `align-wide` — most modern themes do. Test: create a page, add a full-width image, check if it spans the viewport.

**Notes:**
- Elementor pages cannot coexist with Gutenberg content on the same page. This toolkit works for pages built with Gutenberg.
- Some themes apply aggressive default colors to headings. The toolkit uses inline styles to override these, but check your first draft visually.
- The toolkit uses inline `style` attributes on blocks for cross-theme compatibility. This works on both FSE (Full Site Editing) and classic themes.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| "Missing required env vars" | Check your `.env` file has all 3 values set |
| `test-connection` shows 401 | Regenerate your Application Password. Check that your site uses HTTPS. |
| `test-connection` shows 403 | Your user needs Administrator role. Check if a security plugin (Wordfence, Sucuri) is blocking REST API access. |
| `test-connection` shows 404 | Check `WP_SITE_URL` — no trailing slash, must include `https://`. The Classic Editor plugin may disable the REST API. |
| Connection times out | Verify the site is reachable. Check for firewall rules blocking the server's IP. |
| MCP server not showing tools | Restart Claude Code after `claude mcp add` |
| Plugin not found | Run `claude plugin install` with the **full absolute path** |
| Unstyled output (no colors/spacing) | Make sure `brand.json` exists in `website-builder/references/`. Check that your skills are v2.0.0 (`/build-page` should mention "Load References" in its workflow). |
| Content looks different after push | WordPress `wp_kses` may strip block attributes. Your user needs Administrator role for `unfiltered_html` capability. Run `npm run test-connection` to check. |
| Blank page on managed hosting | Never put `<style>` tags in page content. The toolkit avoids this, but if you've manually added CSS, move it to the WordPress Customizer or a mu-plugin. |
| `alignfull` blocks don't span full width | Your theme may not support `align-wide`. Check theme documentation or try a different theme (Twenty Twenty-Four supports it). |

## How It Works

```
You (markdown brief)
  → Claude Code (loads brand.json + block templates)
    → Assembles styled Gutenberg blocks
      → Validates (heading hierarchy, CTAs, no bare blocks)
        → WordPress MCP → WordPress REST API
          → Draft page/post
            → Post-push verification
              → Report to you
```

Content is always pushed as **drafts**. Nothing goes live without you reviewing it first.

## Customization

### Brand Colors and Typography

Edit `website-builder/references/brand.json`. Changes take effect on the next `/build-page` or `/build-content` run — no restart needed.

### Brand Voice

Create a `.claude/rules/content.md` file in your project with your brand guidelines:

```markdown
# Content Rules

## Brand Voice
- Tone: professional but approachable
- Always use "we" not "I"
- Avoid jargon — write at an 8th grade reading level

## Page Structure
- Every page needs a CTA above the fold
- Use customer testimonials when available
```

Claude will automatically pick up these rules when building content.

### Adding More Skills

The plugin is a standard Claude Code plugin. Add new skills by:

1. Creating a new `.md` file in `website-builder/skills/`
2. Adding it to `plugin.json`
3. Running `claude plugin update`

## What's Next

This is a starter kit. The system it was extracted from also includes:

- **mu-plugins** for page-specific CSS delivery via `wp_head` hooks (avoids caching issues on managed hosting) and Rank Math SEO field registration
- **Elementor conflict detection** (checks page builder metadata before building)
- **Schema markup injection** (JSON-LD structured data via content or mu-plugin)
- **Multi-agent content pipelines** (research, draft, review, publish)
- **Fact-checking gates** (verify claims before publishing)
- **Browser-based verification** (Playwright visual checks on drafts)
- **Analytics integration** (GA4, Search Console)

These can be added as your workflow matures. Start simple — build pages, get comfortable with the toolkit, then layer in complexity.
