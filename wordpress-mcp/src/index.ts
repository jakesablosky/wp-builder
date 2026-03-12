import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '..', '.env') });

import { FastMCP } from 'fastmcp';

import { WordPressClient } from './lib/wordpress-client.js';
import {
  description as createPostDescription,
  execute as createPostExecute,
  schema as createPostSchema,
} from './tools/create-post.js';
import {
  description as updatePostDescription,
  execute as updatePostExecute,
  schema as updatePostSchema,
} from './tools/update-post.js';
import {
  description as getPostDescription,
  execute as getPostExecute,
  schema as getPostSchema,
} from './tools/get-post.js';
import {
  description as listPostsDescription,
  execute as listPostsExecute,
  schema as listPostsSchema,
} from './tools/list-posts.js';
import {
  description as uploadMediaDescription,
  execute as uploadMediaExecute,
  schema as uploadMediaSchema,
} from './tools/upload-media.js';
import {
  description as listCategoriesDescription,
  execute as listCategoriesExecute,
  schema as listCategoriesSchema,
} from './tools/list-categories.js';
import {
  description as listTagsDescription,
  execute as listTagsExecute,
  schema as listTagsSchema,
} from './tools/list-tags.js';
import {
  description as createCategoryDescription,
  execute as createCategoryExecute,
  schema as createCategorySchema,
} from './tools/create-category.js';
import {
  description as createTagDescription,
  execute as createTagExecute,
  schema as createTagSchema,
} from './tools/create-tag.js';
import {
  description as createPageDescription,
  execute as createPageExecute,
  schema as createPageSchema,
} from './tools/create-page.js';
import {
  description as updatePageDescription,
  execute as updatePageExecute,
  schema as updatePageSchema,
} from './tools/update-page.js';
import {
  description as getPageDescription,
  execute as getPageExecute,
  schema as getPageSchema,
} from './tools/get-page.js';
import {
  description as listPagesDescription,
  execute as listPagesExecute,
  schema as listPagesSchema,
} from './tools/list-pages.js';
import {
  description as listMediaDescription,
  execute as listMediaExecute,
  schema as listMediaSchema,
} from './tools/list-media.js';
import {
  description as getMediaDescription,
  execute as getMediaExecute,
  schema as getMediaSchema,
} from './tools/get-media.js';
import {
  description as updateMediaDescription,
  execute as updateMediaExecute,
  schema as updateMediaSchema,
} from './tools/update-media.js';
import {
  description as deleteMediaDescription,
  execute as deleteMediaExecute,
  schema as deleteMediaSchema,
} from './tools/delete-media.js';
import {
  description as createMediaFolderDescription,
  execute as createMediaFolderExecute,
  schema as createMediaFolderSchema,
} from './tools/create-media-folder.js';
import {
  description as listMediaFoldersDescription,
  execute as listMediaFoldersExecute,
  schema as listMediaFoldersSchema,
} from './tools/list-media-folders.js';
import {
  description as assignMediaFolderDescription,
  execute as assignMediaFolderExecute,
  schema as assignMediaFolderSchema,
} from './tools/assign-media-folder.js';

const siteUrl = process.env.WP_SITE_URL;
const username = process.env.WP_USERNAME;
const appPassword = process.env.WP_APP_PASSWORD;

if (!siteUrl || !username || !appPassword) {
  console.error('Missing required env vars: WP_SITE_URL, WP_USERNAME, WP_APP_PASSWORD');
  process.exit(1);
}

const client = new WordPressClient(siteUrl, username, appPassword);

const server = new FastMCP({
  name: 'wordpress-mcp',
  version: '1.2.0',
});

server.addTool({
  name: 'wp_create_post',
  description: createPostDescription,
  parameters: createPostSchema,
  execute: (args) => createPostExecute(client, args),
});

server.addTool({
  name: 'wp_update_post',
  description: updatePostDescription,
  parameters: updatePostSchema,
  execute: (args) => updatePostExecute(client, args),
});

server.addTool({
  name: 'wp_get_post',
  description: getPostDescription,
  parameters: getPostSchema,
  execute: (args) => getPostExecute(client, args),
});

server.addTool({
  name: 'wp_list_posts',
  description: listPostsDescription,
  parameters: listPostsSchema,
  execute: (args) => listPostsExecute(client, args),
});

server.addTool({
  name: 'wp_upload_media',
  description: uploadMediaDescription,
  parameters: uploadMediaSchema,
  execute: (args) => uploadMediaExecute(client, args),
});

server.addTool({
  name: 'wp_list_categories',
  description: listCategoriesDescription,
  parameters: listCategoriesSchema,
  execute: (args) => listCategoriesExecute(client, args),
});

server.addTool({
  name: 'wp_list_tags',
  description: listTagsDescription,
  parameters: listTagsSchema,
  execute: (args) => listTagsExecute(client, args),
});

server.addTool({
  name: 'wp_create_category',
  description: createCategoryDescription,
  parameters: createCategorySchema,
  execute: (args) => createCategoryExecute(client, args),
});

server.addTool({
  name: 'wp_create_tag',
  description: createTagDescription,
  parameters: createTagSchema,
  execute: (args) => createTagExecute(client, args),
});

server.addTool({
  name: 'wp_create_page',
  description: createPageDescription,
  parameters: createPageSchema,
  execute: (args) => createPageExecute(client, args),
});

server.addTool({
  name: 'wp_update_page',
  description: updatePageDescription,
  parameters: updatePageSchema,
  execute: (args) => updatePageExecute(client, args),
});

server.addTool({
  name: 'wp_get_page',
  description: getPageDescription,
  parameters: getPageSchema,
  execute: (args) => getPageExecute(client, args),
});

server.addTool({
  name: 'wp_list_pages',
  description: listPagesDescription,
  parameters: listPagesSchema,
  execute: (args) => listPagesExecute(client, args),
});

server.addTool({
  name: 'wp_list_media',
  description: listMediaDescription,
  parameters: listMediaSchema,
  execute: (args) => listMediaExecute(client, args),
});

server.addTool({
  name: 'wp_get_media',
  description: getMediaDescription,
  parameters: getMediaSchema,
  execute: (args) => getMediaExecute(client, args),
});

server.addTool({
  name: 'wp_update_media',
  description: updateMediaDescription,
  parameters: updateMediaSchema,
  execute: (args) => updateMediaExecute(client, args),
});

server.addTool({
  name: 'wp_delete_media',
  description: deleteMediaDescription,
  parameters: deleteMediaSchema,
  execute: (args) => deleteMediaExecute(client, args),
});

// Validate-then-register: only expose folder tools if the site has a folder plugin (e.g. FileBird)
const hasFolderSupport = await client.checkMediaFolderSupport();

if (hasFolderSupport) {
  server.addTool({
    name: 'wp_create_media_folder',
    description: createMediaFolderDescription,
    parameters: createMediaFolderSchema,
    execute: (args) => createMediaFolderExecute(client, args),
  });

  server.addTool({
    name: 'wp_list_media_folders',
    description: listMediaFoldersDescription,
    parameters: listMediaFoldersSchema,
    execute: (args) => listMediaFoldersExecute(client, args),
  });

  server.addTool({
    name: 'wp_assign_media_folder',
    description: assignMediaFolderDescription,
    parameters: assignMediaFolderSchema,
    execute: (args) => assignMediaFolderExecute(client, args),
  });
} else {
  console.error('Media folder plugin not detected — folder tools disabled');
}

await server.start({ transportType: 'stdio' });
