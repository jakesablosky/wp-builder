import {
  CreatePageInput,
  CreatePostInput,
  ListMediaParams,
  ListPagesParams,
  ListPostsParams,
  UpdateMediaInput,
  UpdatePageInput,
  UpdatePostInput,
  WPCategory,
  WPListResponse,
  WPMedia,
  WPMediaFolder,
  WPPage,
  WPPost,
  WPTag,
} from './types.js';

export class WordPressClient {
  private readonly siteUrl: string;
  private readonly authHeader: string;

  constructor(siteUrl: string, username: string, appPassword: string) {
    this.siteUrl = siteUrl.replace(/\/$/, '');
    this.authHeader = Buffer.from(`${username}:${appPassword}`).toString('base64');
  }

  private async request<T>(
    method: 'GET' | 'POST' | 'DELETE',
    path: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const requestHeaders: Record<string, string> = {
      Authorization: `Basic ${this.authHeader}`,
      ...(headers ?? {}),
    };

    if (body !== undefined && !(body instanceof Buffer) && requestHeaders['Content-Type'] === undefined) {
      requestHeaders['Content-Type'] = 'application/json';
    }

    try {
      const response = await fetch(`${this.siteUrl}${path}`, {
        method,
        headers: requestHeaders,
        body: body === undefined ? undefined : body instanceof Buffer ? new Uint8Array(body) : JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(await this.buildErrorMessage(response));
      }

      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('WordPress request timed out after 30 seconds');
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  private async requestWithHeaders<T>(
    method: 'GET' | 'POST',
    path: string,
    body?: unknown
  ): Promise<{ data: T; headers: Headers }> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const requestHeaders: Record<string, string> = {
      Authorization: `Basic ${this.authHeader}`,
    };

    if (body !== undefined && !(body instanceof Buffer)) {
      requestHeaders['Content-Type'] = 'application/json';
    }

    try {
      const response = await fetch(`${this.siteUrl}${path}`, {
        method,
        headers: requestHeaders,
        body: body === undefined ? undefined : body instanceof Buffer ? new Uint8Array(body) : JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(await this.buildErrorMessage(response));
      }

      const data = (await response.json()) as T;
      return { data, headers: response.headers };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('WordPress request timed out after 30 seconds');
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  private async buildErrorMessage(response: Response): Promise<string> {
    const status = response.status;
    let prefix: string;
    if (status === 401) {
      prefix = 'WordPress authentication failed (401)';
    } else if (status === 403) {
      prefix = 'WordPress permission denied (403)';
    } else if (status === 404) {
      prefix = 'WordPress resource not found (404)';
    } else if (status === 429) {
      prefix = 'WordPress rate limited the request (429)';
    } else if (status >= 500) {
      prefix = `WordPress server error (${status})`;
    } else {
      prefix = `WordPress request failed with status ${status}`;
    }

    try {
      const body = await response.json();
      if (body?.message) {
        return `${prefix}: ${body.message}`;
      }
    } catch {
      // Response body not JSON or already consumed
    }
    return prefix;
  }

  async createPost(data: CreatePostInput): Promise<WPPost> {
    return this.request<WPPost>('POST', '/wp-json/wp/v2/posts', data);
  }

  async updatePost(id: number, data: UpdatePostInput): Promise<WPPost> {
    return this.request<WPPost>('POST', `/wp-json/wp/v2/posts/${id}`, data);
  }

  async getPost(id: number): Promise<WPPost> {
    return this.request<WPPost>('GET', `/wp-json/wp/v2/posts/${id}?context=edit`);
  }

  async listPosts(params: ListPostsParams): Promise<WPListResponse<WPPost>> {
    const query = new URLSearchParams();
    query.set('context', 'edit');

    if (params.status) {
      query.set('status', params.status);
    }
    if (params.categories && params.categories.length > 0) {
      query.set('categories', params.categories.join(','));
    }
    if (params.per_page !== undefined) {
      query.set('per_page', String(params.per_page));
    }
    if (params.page !== undefined) {
      query.set('page', String(params.page));
    }
    if (params.search) {
      query.set('search', params.search);
    }
    if (params.orderby) {
      query.set('orderby', params.orderby);
    }
    if (params.order) {
      query.set('order', params.order);
    }

    const { data, headers } = await this.requestWithHeaders<WPPost[]>(
      'GET',
      `/wp-json/wp/v2/posts?${query.toString()}`
    );

    return {
      data,
      total: Number(headers.get('X-WP-Total') ?? 0),
      totalPages: Number(headers.get('X-WP-TotalPages') ?? 0),
    };
  }

  async uploadMedia(filename: string, buffer: Buffer, mimeType: string): Promise<WPMedia> {
    const safeFilename = filename.replace(/["\r\n\\]/g, '_');
    return this.request<WPMedia>('POST', '/wp-json/wp/v2/media', buffer, {
      'Content-Type': mimeType,
      'Content-Disposition': `attachment; filename="${safeFilename}"`,
    });
  }

  async updateMedia(id: number, data: UpdateMediaInput): Promise<WPMedia> {
    return this.request<WPMedia>('POST', `/wp-json/wp/v2/media/${id}`, data);
  }

  async getMedia(id: number): Promise<WPMedia> {
    return this.request<WPMedia>('GET', `/wp-json/wp/v2/media/${id}?context=edit`);
  }

  async listMedia(params: ListMediaParams): Promise<WPListResponse<WPMedia>> {
    const query = new URLSearchParams();
    query.set('context', 'edit');

    if (params.per_page !== undefined) {
      query.set('per_page', String(params.per_page));
    }
    if (params.page !== undefined) {
      query.set('page', String(params.page));
    }
    if (params.search) {
      query.set('search', params.search);
    }
    if (params.media_type) {
      query.set('media_type', params.media_type);
    }
    if (params.mime_type) {
      query.set('mime_type', params.mime_type);
    }
    if (params.media_folder !== undefined) {
      query.set('media_folder', String(params.media_folder));
    }
    if (params.orderby) {
      query.set('orderby', params.orderby);
    }
    if (params.order) {
      query.set('order', params.order);
    }

    const { data, headers } = await this.requestWithHeaders<WPMedia[]>(
      'GET',
      `/wp-json/wp/v2/media?${query.toString()}`
    );

    return {
      data,
      total: Number(headers.get('X-WP-Total') ?? 0),
      totalPages: Number(headers.get('X-WP-TotalPages') ?? 0),
    };
  }

  async deleteMedia(id: number): Promise<{ deleted: boolean; previous: WPMedia }> {
    return this.request<{ deleted: boolean; previous: WPMedia }>('DELETE', `/wp-json/wp/v2/media/${id}?force=true`);
  }

  async listCategories(perPage: number = 100): Promise<WPCategory[]> {
    return this.request<WPCategory[]>('GET', `/wp-json/wp/v2/categories?per_page=${perPage}`);
  }

  async listTags(perPage: number = 100, search?: string): Promise<WPTag[]> {
    const query = new URLSearchParams();
    query.set('per_page', String(perPage));
    if (search) {
      query.set('search', search);
    }
    return this.request<WPTag[]>('GET', `/wp-json/wp/v2/tags?${query.toString()}`);
  }

  async createCategory(
    name: string,
    slug?: string,
    description?: string,
    parent?: number
  ): Promise<WPCategory> {
    return this.request<WPCategory>('POST', '/wp-json/wp/v2/categories', {
      name,
      slug,
      description,
      parent,
    });
  }

  async checkMediaFolderSupport(): Promise<boolean> {
    try {
      await this.request<WPMediaFolder[]>('GET', '/wp-json/wp/v2/media_folder?per_page=1');
      return true;
    } catch {
      return false;
    }
  }

  async listMediaFolders(): Promise<WPMediaFolder[]> {
    return this.request<WPMediaFolder[]>('GET', '/wp-json/wp/v2/media_folder?per_page=100');
  }

  async createMediaFolder(name: string, parent?: number): Promise<WPMediaFolder> {
    return this.request<WPMediaFolder>('POST', '/wp-json/wp/v2/media_folder', {
      name,
      parent: parent ?? 0,
    });
  }

  async assignMediaFolder(mediaId: number, folderId: number): Promise<WPMedia> {
    return this.request<WPMedia>('POST', `/wp-json/wp/v2/media/${mediaId}`, {
      media_folder: [folderId],
    });
  }

  async createTag(name: string, slug?: string, description?: string): Promise<WPTag> {
    return this.request<WPTag>('POST', '/wp-json/wp/v2/tags', {
      name,
      slug,
      description,
    });
  }

  async createPage(data: CreatePageInput): Promise<WPPage> {
    return this.request<WPPage>('POST', '/wp-json/wp/v2/pages', data);
  }

  async updatePage(id: number, data: UpdatePageInput): Promise<WPPage> {
    return this.request<WPPage>('POST', `/wp-json/wp/v2/pages/${id}`, data);
  }

  async getPage(id: number): Promise<WPPage> {
    return this.request<WPPage>('GET', `/wp-json/wp/v2/pages/${id}?context=edit`);
  }

  async listPages(params: ListPagesParams): Promise<WPListResponse<WPPage>> {
    const query = new URLSearchParams();
    query.set('context', 'edit');

    if (params.status) {
      query.set('status', params.status);
    }
    if (params.parent !== undefined) {
      query.set('parent', String(params.parent));
    }
    if (params.per_page !== undefined) {
      query.set('per_page', String(params.per_page));
    }
    if (params.page !== undefined) {
      query.set('page', String(params.page));
    }
    if (params.search) {
      query.set('search', params.search);
    }
    if (params.orderby) {
      query.set('orderby', params.orderby);
    }
    if (params.order) {
      query.set('order', params.order);
    }

    const { data, headers } = await this.requestWithHeaders<WPPage[]>(
      'GET',
      `/wp-json/wp/v2/pages?${query.toString()}`
    );

    return {
      data,
      total: Number(headers.get('X-WP-Total') ?? 0),
      totalPages: Number(headers.get('X-WP-TotalPages') ?? 0),
    };
  }
}
