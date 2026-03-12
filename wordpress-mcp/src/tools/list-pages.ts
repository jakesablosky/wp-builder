import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'List WordPress pages with filters. Returns pages ordered by menu_order (ascending) by default, with pagination info.';

export const schema = z.object({
  status: z.enum(['draft', 'publish', 'pending', 'private', 'future']).optional(),
  parent: z.coerce.number().optional()
    .describe('Filter by parent page ID. 0 for top-level pages only.'),
  per_page: z.coerce.number().min(1).max(100).default(10),
  page: z.coerce.number().default(1),
  search: z.string().optional(),
  orderby: z.enum(['date', 'title', 'modified', 'menu_order']).default('menu_order'),
  order: z.enum(['asc', 'desc']).default('asc'),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.listPages(args);
  return JSON.stringify(result, null, 2);
}
