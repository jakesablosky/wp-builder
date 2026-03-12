import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'Assign a media item to a folder (requires FileBird or similar folder plugin). REPLACES all existing folder assignments — not additive. Returns the updated media object.';

export const schema = z.object({
  media_id: z.coerce.number().describe('The media item ID.'),
  folder_id: z.coerce.number().describe('The folder ID to assign to. Use wp_list_media_folders to find IDs.'),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.assignMediaFolder(args.media_id, args.folder_id);
  return JSON.stringify(result, null, 2);
}
