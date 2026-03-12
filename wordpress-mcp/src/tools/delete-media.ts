import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'Permanently delete a WordPress media item. IRREVERSIBLE — media bypasses trash and is immediately destroyed. Returns {deleted: true, previous: WPMedia}. Requires confirm=true.';

export const schema = z.object({
  id: z.coerce.number(),
  confirm: z.coerce.boolean()
    .describe('Must be true to confirm permanent deletion. Media items cannot be trashed — deletion is irreversible.'),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  if (!args.confirm) {
    throw new Error('Deletion not confirmed. Set confirm=true to permanently delete this media item. This action is irreversible.');
  }

  const result = await client.deleteMedia(args.id);
  return JSON.stringify(result, null, 2);
}
