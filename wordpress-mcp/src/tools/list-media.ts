import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';
import type { WPMedia } from '../lib/types.js';

export const description =
  'List WordPress media items with filters. Returns media ordered by date (descending) by default, with pagination info. Filter by media_folder to list items in a specific folder. Use fetchAll=true to retrieve all items across pages (capped at 1000).';

export const schema = z.object({
  per_page: z.coerce.number().min(1).max(100).default(10),
  page: z.coerce.number().min(1).default(1),
  search: z.string().optional(),
  media_type: z.enum(['image', 'video', 'audio', 'application']).optional()
    .describe('Filter by media type (image, video, audio, application).'),
  mime_type: z.string().optional()
    .describe('Filter by MIME type (e.g., "image/jpeg", "image/png", "application/pdf").'),
  media_folder: z.coerce.number().optional()
    .describe('Filter by media folder ID. Use wp_list_media_folders to find IDs. Requires folder plugin (e.g. FileBird).'),
  orderby: z.enum(['date', 'title', 'id']).default('date'),
  order: z.enum(['asc', 'desc']).default('desc'),
  fetchAll: z.boolean().default(false)
    .describe('When true, auto-paginate through all pages and return combined results (capped at 1000 items).'),
});

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  if (!args.fetchAll) {
    const result = await client.listMedia(args);
    return JSON.stringify(result, null, 2);
  }

  // Auto-pagination: fetch all pages (capped at 1000 items)
  const MAX_ITEMS = 1000;
  const allItems: WPMedia[] = [];
  let currentPage = 1;
  let totalPages = 1;
  let total = 0;
  let truncated = false;

  do {
    const result = await client.listMedia({
      ...args,
      page: currentPage,
      per_page: 100, // Max per page for efficiency
    });

    allItems.push(...result.data);
    totalPages = result.totalPages;
    total = result.total;
    currentPage++;

    if (allItems.length >= MAX_ITEMS) {
      truncated = true;
      break;
    }
  } while (currentPage <= totalPages);

  return JSON.stringify({
    data: truncated ? allItems.slice(0, MAX_ITEMS) : allItems,
    total,
    totalPages: totalPages,
    fetchedPages: currentPage - 1,
    ...(truncated ? { truncated: true, message: `Result capped at ${MAX_ITEMS} items. Use page/per_page filters for remaining.` } : {}),
  }, null, 2);
}
