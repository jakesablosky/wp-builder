import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'Get a single WordPress media item by ID. Returns title, alt_text, caption, source_url, mime_type, and media_details (width, height, available sizes). Use context=edit to get raw field values.';

export const schema = z.object({
  id: z.coerce.number(),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.getMedia(args.id);
  return JSON.stringify(result, null, 2);
}
