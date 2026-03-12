import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';
import { validateContentSafety } from '../lib/content-safety.js';

export const description =
  'Update metadata on an existing WordPress media item. Set alt_text for accessibility, caption for display, title for admin, or description for detail. All fields validated for content safety.';

export const schema = z.object({
  id: z.coerce.number(),
  title: z.string().optional(),
  alt_text: z.string().optional(),
  caption: z.string().optional(),
  description: z.string().optional(),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  if (args.title !== undefined) validateContentSafety(args.title);
  if (args.alt_text !== undefined) validateContentSafety(args.alt_text);
  if (args.caption !== undefined) validateContentSafety(args.caption);
  if (args.description !== undefined) validateContentSafety(args.description);

  const { id, ...rest } = args;
  const result = await client.updateMedia(id, rest);
  return JSON.stringify(result, null, 2);
}
