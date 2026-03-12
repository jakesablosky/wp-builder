import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'List WordPress tags. Optionally search by name. Returns tag ID, name, slug, and post count.';

export const schema = z.object({
  per_page: z.coerce.number().default(100),
  search: z.string().optional(),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.listTags(args.per_page, args.search);
  return JSON.stringify(result, null, 2);
}
