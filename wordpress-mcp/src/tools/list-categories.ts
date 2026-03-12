import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'List all WordPress categories. Returns category ID, name, slug, post count, and description.';

export const schema = z.object({
  per_page: z.coerce.number().default(100),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.listCategories(args.per_page);
  return JSON.stringify(result, null, 2);
}
