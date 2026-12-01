import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiMessage, assertApiSuccess } from "@/lib/api-response";
import {
  buildFaqFormData,
  createFaq,
  deleteFaq,
  deleteFaqSub,
  fetchFaqById,
  fetchFaqList,
  fetchPageTwoOptions,
  updateFaq,
  updateFaqStatus,
} from "../api/faq";
import type { FaqFormState } from "../types/faq";

export function useFaqList() {
  return useQuery({
    queryKey: ["faq", "list"],
    queryFn: fetchFaqList,
  });
}

export function useFaqDetail(id: string | undefined) {
  return useQuery({
    queryKey: ["faq", "detail", id],
    queryFn: () => fetchFaqById(String(id)),
    enabled: Boolean(id),
  });
}

export function usePageTwoOptions() {
  return useQuery({
    queryKey: ["faq", "page-two"],
    queryFn: fetchPageTwoOptions,
  });
}

export function useCreateFaq() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (form: FaqFormState) => {
      const response = await createFaq(buildFaqFormData(form, false));
      return assertApiSuccess(response, "Failed to create FAQ");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "FAQ created successfully"));
      void queryClient.invalidateQueries({ queryKey: ["faq"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create FAQ");
    },
  });
}

export interface FaqUpdateInput {
  id: string | number;
  form: FaqFormState;
}

export function useUpdateFaq() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: FaqUpdateInput) => {
      const response = await updateFaq(
        input.id,
        buildFaqFormData(input.form, true),
      );
      return assertApiSuccess(response, "Failed to update FAQ");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "FAQ updated successfully"));
      void queryClient.invalidateQueries({ queryKey: ["faq"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update FAQ");
    },
  });
}

export function useDeleteFaq() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string | number) => {
      const response = await deleteFaq(id);
      return assertApiSuccess(response, "Failed to delete FAQ");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "FAQ deleted successfully"));
      void queryClient.invalidateQueries({ queryKey: ["faq"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete FAQ");
    },
  });
}

export function useDeleteFaqSub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string | number) => {
      const response = await deleteFaqSub(id);
      return assertApiSuccess(response, "Failed to delete FAQ question");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "FAQ question deleted"));
      void queryClient.invalidateQueries({ queryKey: ["faq"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete FAQ question");
    },
  });
}

export function useUpdateFaqStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string | number; status: string }) => {
      const response = await updateFaqStatus(id, status);
      return assertApiSuccess(response, "Failed to update FAQ status");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "FAQ status updated"));
      void queryClient.invalidateQueries({ queryKey: ["faq"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update FAQ status");
    },
  });
}
