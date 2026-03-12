import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'Get a WordPress page by ID. Returns full page content (including raw Gutenberg block markup), metadata, parent, template, and Rank Math SEO fields.';

export const schema = z.object({
  id: z.coerce.number(),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.getPage(args.id);
  return JSON.stringify(result, null, 2);
}
