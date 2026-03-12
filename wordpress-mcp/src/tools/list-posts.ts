import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'List WordPress posts with filters. Returns posts with pagination info (total count and total pages).';

export const schema = z.object({
  status: z.enum(['draft', 'publish', 'pending', 'private', 'future']).optional(),
  categories: z.array(z.coerce.number()).optional(),
  per_page: z.coerce.number().min(1).max(100).default(10),
  page: z.coerce.number().default(1),
  search: z.string().optional(),
  orderby: z.enum(['date', 'title', 'modified']).default('date'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.listPosts(args);
  return JSON.stringify(result, null, 2);
}
