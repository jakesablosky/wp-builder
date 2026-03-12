import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'Create a new WordPress category. Use wp_list_categories first to check if it already exists.';

export const schema = z.object({
  name: z.string(),
  slug: z.string().optional(),
  description: z.string().optional(),
  parent: z.coerce.number().optional(),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.createCategory(args.name, args.slug, args.description, args.parent);
  return JSON.stringify(result, null, 2);
}
