import axios from "axios";
import { BASE_URL } from "@/lib/constants";
import { getToken } from "@/lib/auth-storage";
import {
  entityFromPayload,
  listFromPayload,
  responseImageUrl,
} from "@/lib/api-response";
import { CATEGORIES_API } from "@/modules/categories/api/categories";
import type { BlogCategoryOption, BlogFormState, BlogRow } from "../types/blog";
import { blogToForm } from "../types/blog";

export const BLOG_API = {
  list: `${BASE_URL}/api/blog`,
  create: `${BASE_URL}/api/blog`,
  byId: (id: string | number) => `${BASE_URL}/api/blog/${id}`,
  update: (id: string | number) => `${BASE_URL}/api/blog/${id}?_method=PUT`,
  updateStatus: (id: string | number) => `${BASE_URL}/api/blogs/${id}/status`,
} as const;

export function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}

export interface BlogListResult {
  data: BlogRow[];
  image_url?: string;
}

export async function fetchBlogList(): Promise<BlogListResult> {
  const response = await axios.get(BLOG_API.list, { headers: authHeaders() });
  return {
    data: listFromPayload<BlogRow>(response.data, "blog", "blogs"),
    image_url: responseImageUrl(response.data, "Blog"),
  };
}

export interface BlogDetailResult {
  data: BlogFormState;
  row: BlogRow;
  image_url?: string;
}

export async function fetchBlogById(id: string | number): Promise<BlogDetailResult> {
  const response = await axios.get(BLOG_API.byId(id), { headers: authHeaders() });
  const row =
    entityFromPayload<BlogRow>(response.data, "blog", "blogs") ?? ({} as BlogRow);
  return {
    data: blogToForm(row),
    row,
    image_url: responseImageUrl(response.data, "Blog") ?? row.image_url ?? undefined,
  };
}

export async function fetchBlogCategories(): Promise<BlogCategoryOption[]> {
  const response = await axios.get(CATEGORIES_API.dropdown, { headers: authHeaders() });
  return listFromPayload<BlogCategoryOption>(response.data, "categories");
}

export function createBlog(data: FormData) {
  return axios.post(BLOG_API.create, data, { headers: authHeaders() });
}

export function updateBlog(id: string | number, data: FormData) {
  return axios.post(BLOG_API.update(id), data, { headers: authHeaders() });
}

export function updateBlogStatus(id: string | number, status: string) {
  return axios.patch(
    BLOG_API.updateStatus(id),
    { blog_status: status },
    { headers: authHeaders() },
  );
}
