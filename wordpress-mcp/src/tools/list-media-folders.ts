import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';

export const description =
  'List all media folders in WordPress (requires FileBird or similar folder plugin). Returns folder IDs, names, hierarchy (parent), and media item counts. Up to 100 folders.';

export const schema = z.object({});

export async function execute(
  client: WordPressClient,
  _args: z.infer<typeof schema>
): Promise<string> {
  const result = await client.listMediaFolders();
  return JSON.stringify(result, null, 2);
}
