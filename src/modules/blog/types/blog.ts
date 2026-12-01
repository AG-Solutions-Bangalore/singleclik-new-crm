export interface BlogRow {
  id: number;
  blog_slug?: string | null;
  blog_title?: string | null;
  blog_short_description?: string | null;
  blog_description?: string | null;
  blog_banner_image?: string | null;
  blog_banner_image_alt?: string | null;
  blog_categories_ids?: string | number | null;
  blog_index?: string | number | null;
  blog_meta_keywords?: string | null;
  blog_front?: string | number | null;
  blog_featured?: string | number | null;
  blog_status?: string | null;
  blog_created_date?: string | null;
  categories?:
    | string
    | Array<{ id?: number; category?: string; category_name?: string }>
    | null;
  image_url?: string | null;
}

export interface BlogFormState {
  blog_slug: string;
  blog_title: string;
  blog_short_description: string;
  blog_description: string;
  blog_banner_image_alt: string;
  blog_categories_ids: string;
  blog_index: string;
  blog_meta_keywords: string;
  blog_front: string;
  blog_featured: string;
  blog_status: string;
}

export interface BlogCategoryOption {
  id: number;
  category: string;
}

export const EMPTY_BLOG_FORM: BlogFormState = {
  blog_slug: "",
  blog_title: "",
  blog_short_description: "",
  blog_description: "",
  blog_banner_image_alt: "",
  blog_categories_ids: "",
  blog_index: "1",
  blog_meta_keywords: "",
  blog_front: "0",
  blog_featured: "0",
  blog_status: "Active",
};

export function normalizeFlag(value: string | number | null | undefined): string {
  const raw = String(value ?? "").trim().toLowerCase();
  if (["1", "yes", "true", "active", "on"].includes(raw)) return "1";
  return "0";
}

export function flagLabel(value: string | number | null | undefined): string {
  return normalizeFlag(value) === "1" ? "Yes" : "No";
}

export function blogCategoryNames(row: BlogRow): string {
  if (typeof row.categories === "string" && row.categories.trim()) {
    return row.categories;
  }
  if (Array.isArray(row.categories) && row.categories.length > 0) {
    return row.categories
      .map((category) => category.category || category.category_name || String(category.id ?? ""))
      .filter(Boolean)
      .join(", ");
  }
  return row.blog_categories_ids ? String(row.blog_categories_ids) : "—";
}

export function blogToForm(row: BlogRow): BlogFormState {
  const categoryIds =
    row.blog_categories_ids ||
    (Array.isArray(row.categories)
      ? row.categories.map((category) => category.id).filter(Boolean).join(",")
      : "");

  return {
    blog_slug: row.blog_slug ?? "",
    blog_title: row.blog_title ?? "",
    blog_short_description: row.blog_short_description ?? "",
    blog_description: row.blog_description ?? "",
    blog_banner_image_alt: row.blog_banner_image_alt ?? "",
    blog_categories_ids: String(categoryIds || ""),
    blog_index: normalizeFlag(row.blog_index),
    blog_meta_keywords: row.blog_meta_keywords ?? "",
    blog_front: normalizeFlag(row.blog_front),
    blog_featured: normalizeFlag(row.blog_featured),
    blog_status: row.blog_status || "Active",
  };
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
