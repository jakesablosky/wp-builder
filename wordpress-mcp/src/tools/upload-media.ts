import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import { z } from 'zod';
import { WordPressClient } from '../lib/wordpress-client.js';
import { validateContentSafety } from '../lib/content-safety.js';

export const description =
  'Upload an image to the WordPress media library from a local file path. Supports JPEG, PNG, WebP, and GIF up to 25MB. Optionally set title, alt_text, caption metadata and assign to a media folder. Returns the created media object.';

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

// Magic byte signatures for supported image formats
const MAGIC_BYTES: Record<string, { bytes: number[]; offset?: number }[]> = {
  'image/jpeg': [{ bytes: [0xff, 0xd8, 0xff] }],
  'image/png': [{ bytes: [0x89, 0x50, 0x4e, 0x47] }],
  'image/webp': [{ bytes: [0x52, 0x49, 0x46, 0x46], offset: 0 }, { bytes: [0x57, 0x45, 0x42, 0x50], offset: 8 }],
  'image/gif': [{ bytes: [0x47, 0x49, 0x46, 0x38] }],
};

export const schema = z.object({
  file_path: z.string().describe('Absolute path to the image file on disk.'),
  title: z.string().optional().describe('Media title. Applied after upload.'),
  alt_text: z.string().optional().describe('Alt text for accessibility. Applied after upload.'),
  caption: z.string().optional().describe('Media caption. Applied after upload.'),
  folder_id: z.coerce.number().optional().describe('Media folder ID to assign to. Use wp_list_media_folders to find IDs. Requires folder plugin (e.g. FileBird).'),
});

function validateMagicBytes(buffer: Buffer, mimeType: string): void {
  const signatures = MAGIC_BYTES[mimeType];
  if (!signatures) return; // No signature to check

  for (const sig of signatures) {
    const offset = sig.offset ?? 0;
    if (buffer.length < offset + sig.bytes.length) {
      throw new Error(`File too small to be a valid ${mimeType}`);
    }
    const matches = sig.bytes.every((byte, i) => buffer[offset + i] === byte);
    if (!matches) {
      throw new Error(`File magic bytes do not match ${mimeType}. The file may be corrupted or have the wrong extension.`);
    }
  }
}

export async function execute(
  client: WordPressClient,
  args: z.infer<typeof schema>
): Promise<string> {
  const buffer = await readFile(args.file_path);

  // File size check
  if (buffer.length > MAX_FILE_SIZE) {
    throw new Error(`File size ${(buffer.length / 1024 / 1024).toFixed(1)}MB exceeds 25MB limit.`);
  }

  const filename = basename(args.file_path);
  const extension = extname(args.file_path).toLowerCase();

  let mimeType: string;
  if (extension === '.jpg' || extension === '.jpeg') {
    mimeType = 'image/jpeg';
  } else if (extension === '.png') {
    mimeType = 'image/png';
  } else if (extension === '.webp') {
    mimeType = 'image/webp';
  } else if (extension === '.gif') {
    mimeType = 'image/gif';
  } else {
    throw new Error(`Unsupported file extension: ${extension}`);
  }

  // Validate magic bytes match declared MIME type
  validateMagicBytes(buffer, mimeType);

  // Content safety on metadata
  if (args.title !== undefined) validateContentSafety(args.title);
  if (args.alt_text !== undefined) validateContentSafety(args.alt_text);
  if (args.caption !== undefined) validateContentSafety(args.caption);

  const media = await client.uploadMedia(filename, buffer, mimeType);

  let result = media;
  if (args.title !== undefined || args.alt_text !== undefined || args.caption !== undefined) {
    result = await client.updateMedia(media.id, {
      title: args.title,
      alt_text: args.alt_text,
      caption: args.caption,
    });
  }

  // Folder assignment with partial-success reporting
  let folderError: string | undefined;
  if (args.folder_id !== undefined) {
    try {
      result = await client.assignMediaFolder(media.id, args.folder_id);
    } catch (err) {
      folderError = err instanceof Error ? err.message : String(err);
    }
  }

  const output: Record<string, unknown> = { ...result };
  if (folderError) {
    output._folder_assignment_error = folderError;
    output._note = 'Media uploaded successfully but folder assignment failed. Use wp_assign_media_folder to retry.';
  }

  return JSON.stringify(output, null, 2);
}
