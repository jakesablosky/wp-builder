// Private shared base — DO NOT export
interface WPContentBase {
  id: number;
  date: string;
  date_gmt: string;
  modified: string;
  modified_gmt: string;
  slug: string;
  status: 'publish' | 'draft' | 'pending' | 'private' | 'future' | 'trash';
  link: string;
  title: { rendered: string; raw?: string };
  content: { rendered: string; raw?: string; protected: boolean };
  excerpt: { rendered: string; raw?: string; protected: boolean };
  author: number;
  featured_media: number;
  meta: Record<string, unknown>;
}

export interface WPPost extends WPContentBase {
  categories: number[];
  tags: number[];
}

export interface WPPage extends WPContentBase {
  parent: number;
  template: string;
  menu_order: number;
}

export interface WPMedia {
  id: number;
  date: string;
  slug: string;
  status: string;
  title: { rendered: string; raw?: string };
  alt_text: string;
  caption: { rendered: string; raw?: string };
  description: { rendered: string; raw?: string };
  media_type: string;
  mime_type: string;
  source_url: string;
  media_details: {
    width: number;
    height: number;
    file: string;
    sizes: Record<string, { source_url: string; width: number; height: number }>;
  };
}

export interface WPCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
  parent: number;
}

export interface WPTag {
  id: number;
  name: string;
  slug: string;
  count: number;
}

// Private shared input base — DO NOT export
interface ContentInputBase {
  title: string;
  content: string;
  status?: 'draft' | 'publish' | 'pending' | 'private';
  featured_media?: number;
  excerpt?: string;
  slug?: string;
  meta?: Record<string, string>;
}

interface UpdateInputBase {
  title?: string;
  content?: string;
  status?: 'draft' | 'publish' | 'pending' | 'private';
  featured_media?: number;
  excerpt?: string;
  slug?: string;
  meta?: Record<string, string>;
}

export interface CreatePostInput extends ContentInputBase {
  categories?: number[];
  tags?: number[];
}

export interface UpdatePostInput extends UpdateInputBase {
  categories?: number[];
  tags?: number[];
}

export interface CreatePageInput extends ContentInputBase {
  parent?: number;
  template?: string;
  menu_order?: number;
}

export interface UpdatePageInput extends UpdateInputBase {
  parent?: number;
  template?: string;
  menu_order?: number;
}

export interface ListPostsParams {
  status?: string;
  categories?: number[];
  per_page?: number;
  page?: number;
  search?: string;
  orderby?: string;
  order?: string;
}

export interface ListPagesParams {
  status?: string;
  parent?: number;
  per_page?: number;
  page?: number;
  search?: string;
  orderby?: string;
  order?: string;
}

export interface WPListResponse<T> {
  data: T[];
  total: number;
  totalPages: number;
}

export interface UpdateMediaInput {
  title?: string;
  alt_text?: string;
  caption?: string;
  description?: string;
}

export interface WPMediaFolder {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
  parent: number;
}

export interface ListMediaParams {
  per_page?: number;
  page?: number;
  search?: string;
  media_type?: string;
  mime_type?: string;
  media_folder?: number;
  orderby?: string;
  order?: string;
}
