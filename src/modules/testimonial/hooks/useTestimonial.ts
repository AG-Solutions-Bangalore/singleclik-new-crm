import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiMessage, assertApiSuccess } from "@/lib/api-response";
import {
  createTestimonial,
  deleteTestimonial,
  fetchPageOneOptions,
  fetchTestimonialById,
  fetchTestimonialList,
  updateTestimonial,
  updateTestimonialStatus,
} from "../api/testimonial";
import type { TestimonialFormState } from "../types/testimonial";

export function useTestimonialList() {
  return useQuery({
    queryKey: ["testimonial", "list"],
    queryFn: fetchTestimonialList,
  });
}

export function useTestimonialDetail(id: string | undefined) {
  return useQuery({
    queryKey: ["testimonial", "detail", id],
    queryFn: () => fetchTestimonialById(String(id)),
    enabled: Boolean(id),
  });
}

export function usePageOneOptions() {
  return useQuery({
    queryKey: ["testimonial", "page-one"],
    queryFn: fetchPageOneOptions,
  });
}

function buildTestimonialFormData(
  form: TestimonialFormState,
  file: File | null,
  includeStatus: boolean,
) {
  const data = new FormData();
  data.append("testimonial_for", form.testimonial_for);
  data.append("testimonial_client_name", form.testimonial_client_name);
  data.append("testimonial_occupation", form.testimonial_occupation || "");
  data.append("testimonial_description", form.testimonial_description);
  data.append("testimonial_rating", form.testimonial_rating || "5");
  if (includeStatus) data.append("testimonial_status", form.testimonial_status);
  if (file) data.append("testimonial_client_image", file);
  return data;
}

export interface TestimonialMutationInput {
  form: TestimonialFormState;
  file: File | null;
}

export function useCreateTestimonial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: TestimonialMutationInput) => {
      const response = await createTestimonial(
        buildTestimonialFormData(input.form, input.file, false),
      );
      return assertApiSuccess(response, "Failed to create testimonial");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Testimonial created successfully"));
      void queryClient.invalidateQueries({ queryKey: ["testimonial"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create testimonial");
    },
  });
}

export interface TestimonialUpdateInput extends TestimonialMutationInput {
  id: string | number;
}

export function useUpdateTestimonial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: TestimonialUpdateInput) => {
      const response = await updateTestimonial(
        input.id,
        buildTestimonialFormData(input.form, input.file, true),
      );
      return assertApiSuccess(response, "Failed to update testimonial");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Testimonial updated successfully"));
      void queryClient.invalidateQueries({ queryKey: ["testimonial"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update testimonial");
    },
  });
}

export function useDeleteTestimonial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string | number) => {
      const response = await deleteTestimonial(id);
      return assertApiSuccess(response, "Failed to delete testimonial");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Testimonial deleted successfully"));
      void queryClient.invalidateQueries({ queryKey: ["testimonial"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete testimonial");
    },
  });
}

export function useUpdateTestimonialStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string | number; status: string }) => {
      const response = await updateTestimonialStatus(id, status);
      return assertApiSuccess(response, "Failed to update testimonial status");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Testimonial status updated"));
      void queryClient.invalidateQueries({ queryKey: ["testimonial"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update testimonial status");
    },
  });
}
