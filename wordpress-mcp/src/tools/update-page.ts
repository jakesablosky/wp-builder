import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';
import { validateContentSafety } from '../lib/content-safety.js';

export const description =
  'Update an existing WordPress page — change content, status, parent, template, featured image, or Rank Math SEO fields.';

export const schema = z.object({
  id: z.coerce.number(),
  title: z.string().optional(),
  content: z.string().optional(),
  status: z.enum(['draft', 'publish', 'pending', 'private']).optional(),
  parent: z.coerce.number().optional(),
  template: z.string().optional(),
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
  if (args.content) {
    validateContentSafety(args.content);
  }
  const { id, ...rest } = args;
  const result = await client.updatePage(id, rest);
  return JSON.stringify(result, null, 2);
}
