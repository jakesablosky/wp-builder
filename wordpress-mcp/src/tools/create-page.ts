import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';
import { validateContentSafety } from '../lib/content-safety.js';

export const description =
  'Create a WordPress page (draft or published). Supports parent pages, templates, menu order, and Rank Math SEO fields via meta.';

export const schema = z.object({
  title: z.string(),
  content: z.string(),
  status: z.enum(['draft', 'publish', 'pending', 'private']).default('draft'),
  parent: z.coerce.number().optional()
    .describe('Parent page ID. 0 or omit for top-level.'),
  template: z.string().optional()
    .describe('Page template filename (e.g., "template-full-width.php").'),
  menu_order: z.coerce.number().optional(),
  featured_media: z.coerce.number().optional(),
  excerpt: z.string().optional(),
  slug: z.string().optional(),
  meta: z
    .object({
      rank_math_title: z.string().optional(),
      rank_math_description: z.string().optional(),
      rank_math_focus_keyword: z.string().optional(),
    })
    .optional(),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  validateContentSafety(args.content);
  const result = await client.createPage(args);
  return JSON.stringify(result, null, 2);
}
