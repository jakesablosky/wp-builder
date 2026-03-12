import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'Get a WordPress post by ID. Returns full post content, metadata, categories, tags, and Rank Math SEO fields.';

export const schema = z.object({
  id: z.coerce.number(),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.getPost(args.id);
  return JSON.stringify(result, null, 2);
}
