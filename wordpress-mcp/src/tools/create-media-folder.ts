import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'Create a media folder in WordPress (requires FileBird or similar folder plugin). Uses the media_folder taxonomy. Check wp_list_media_folders first to avoid duplicates. Returns the created folder with ID.';

export const schema = z.object({
  name: z.string().min(1),
  parent: z.coerce.number().optional().describe('Parent folder ID for nesting. Omit for top-level.'),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.createMediaFolder(args.name, args.parent);
  return JSON.stringify(result, null, 2);
}
