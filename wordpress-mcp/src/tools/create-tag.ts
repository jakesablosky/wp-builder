import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'Create a new WordPress tag. Use wp_list_tags first to check if it already exists.';

export const schema = z.object({
  name: z.string(),
  slug: z.string().optional(),
  description: z.string().optional(),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.createTag(args.name, args.slug, args.description);
  return JSON.stringify(result, null, 2);
}
