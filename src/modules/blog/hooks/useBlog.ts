import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiMessage, assertApiSuccess } from "@/lib/api-response";
import {
  createBlog,
  fetchBlogById,
  fetchBlogCategories,
  fetchBlogList,
  updateBlog,
  updateBlogStatus,
} from "../api/blog";
import type { BlogFormState } from "../types/blog";

function buildBlogFormData(form: BlogFormState, file: File | null, includeStatus: boolean) {
  const data = new FormData();
  data.append("blog_slug", form.blog_slug);
  data.append("blog_title", form.blog_title);
  data.append("blog_short_description", form.blog_short_description);
  data.append("blog_description", form.blog_description);
  data.append("blog_banner_image_alt", form.blog_banner_image_alt);
  data.append("blog_categories_ids", form.blog_categories_ids || "");
  data.append("blog_index", form.blog_index);
  data.append("blog_meta_keywords", form.blog_meta_keywords || "");
  data.append("blog_front", form.blog_front);
  data.append("blog_featured", form.blog_featured);
  if (includeStatus) data.append("blog_status", form.blog_status);
  if (file) data.append("blog_banner_image", file);
  return data;
}

export function useBlogList() {
  return useQuery({
    queryKey: ["blog", "list"],
    queryFn: fetchBlogList,
  });
}

export function useBlogDetail(id: string | undefined) {
  return useQuery({
    queryKey: ["blog", "detail", id],
    queryFn: () => fetchBlogById(String(id)),
    enabled: Boolean(id),
  });
}

export function useBlogCategories() {
  return useQuery({
    queryKey: ["blog", "categories"],
    queryFn: fetchBlogCategories,
  });
}

export interface BlogMutationInput {
  form: BlogFormState;
  file: File | null;
}

export function useCreateBlog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: BlogMutationInput) => {
      const response = await createBlog(buildBlogFormData(input.form, input.file, false));
      return assertApiSuccess(response, "Failed to create blog");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Blog created successfully"));
      void queryClient.invalidateQueries({ queryKey: ["blog"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create blog");
    },
  });
}

export interface BlogUpdateInput extends BlogMutationInput {
  id: string | number;
}

export function useUpdateBlog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: BlogUpdateInput) => {
      const response = await updateBlog(
        input.id,
        buildBlogFormData(input.form, input.file, true),
      );
      return assertApiSuccess(response, "Failed to update blog");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Blog updated successfully"));
      void queryClient.invalidateQueries({ queryKey: ["blog"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update blog");
    },
  });
}

export function useUpdateBlogStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string | number; status: string }) => {
      const response = await updateBlogStatus(id, status);
      return assertApiSuccess(response, "Failed to update blog status");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Blog status updated"));
      void queryClient.invalidateQueries({ queryKey: ["blog"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update blog status");
    },
  });
}
