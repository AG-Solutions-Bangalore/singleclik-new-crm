import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiMessage, assertApiSuccess } from "@/lib/api-response";
import {
  createGallery,
  fetchGalleryById,
  fetchGalleryList,
  updateGallery,
  updateGalleryStatus,
} from "../api/gallery";
import type { GalleryFormState } from "../types/gallery";

export function useGalleryList(activeOnly = false) {
  return useQuery({
    queryKey: ["gallery", "list", activeOnly],
    queryFn: () => fetchGalleryList(activeOnly),
  });
}

export function useGalleryDetail(id: string | undefined) {
  return useQuery({
    queryKey: ["gallery", "detail", id],
    queryFn: () => fetchGalleryById(String(id)),
    enabled: Boolean(id),
  });
}

export interface GalleryCreateInput {
  file: File | null;
}

export function useCreateGallery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: GalleryCreateInput) => {
      if (!input.file) throw new Error("Please choose an image");
      const data = new FormData();
      data.append("gallery_image", input.file);
      const response = await createGallery(data);
      return assertApiSuccess(response, "Failed to create gallery image");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Gallery image uploaded successfully"));
      void queryClient.invalidateQueries({ queryKey: ["gallery"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create gallery image");
    },
  });
}

export interface GalleryUpdateInput {
  id: string | number;
  form: GalleryFormState;
  file: File | null;
}

export function useUpdateGallery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: GalleryUpdateInput) => {
      const data = new FormData();
      data.append("gallery_status", input.form.gallery_status);
      if (input.file) data.append("gallery_image", input.file);
      const response = await updateGallery(input.id, data);
      return assertApiSuccess(response, "Failed to update gallery image");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Gallery image updated successfully"));
      void queryClient.invalidateQueries({ queryKey: ["gallery"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update gallery image");
    },
  });
}

export function useUpdateGalleryStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string | number; status: string }) => {
      const response = await updateGalleryStatus(id, status);
      return assertApiSuccess(response, "Failed to update gallery status");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Gallery status updated"));
      void queryClient.invalidateQueries({ queryKey: ["gallery"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update gallery status");
    },
  });
}
