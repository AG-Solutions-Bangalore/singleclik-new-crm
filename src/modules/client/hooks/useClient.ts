import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiMessage, assertApiSuccess } from "@/lib/api-response";
import {
  createClient,
  fetchClientById,
  fetchClientList,
  updateClient,
  updateClientStatus,
} from "../api/client";
import type { ClientFormState } from "../types/client";

export function useClientList() {
  return useQuery({
    queryKey: ["client", "list"],
    queryFn: fetchClientList,
  });
}

export function useClientDetail(id: string | undefined) {
  return useQuery({
    queryKey: ["client", "detail", id],
    queryFn: () => fetchClientById(String(id)),
    enabled: Boolean(id),
  });
}

function buildClientFormData(form: ClientFormState, file: File | null, includeStatus: boolean) {
  const data = new FormData();
  data.append("clients_name", form.clients_name);
  if (includeStatus) data.append("clients_status", form.clients_status);
  if (file) data.append("clients_image", file);
  return data;
}

export interface ClientMutationInput {
  form: ClientFormState;
  file: File | null;
}

export function useCreateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ClientMutationInput) => {
      const response = await createClient(
        buildClientFormData(input.form, input.file, false),
      );
      return assertApiSuccess(response, "Failed to create client");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Client created successfully"));
      void queryClient.invalidateQueries({ queryKey: ["client"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create client");
    },
  });
}

export interface ClientUpdateInput extends ClientMutationInput {
  id: string | number;
}

export function useUpdateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ClientUpdateInput) => {
      const response = await updateClient(
        input.id,
        buildClientFormData(input.form, input.file, true),
      );
      return assertApiSuccess(response, "Failed to update client");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Client updated successfully"));
      void queryClient.invalidateQueries({ queryKey: ["client"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update client");
    },
  });
}

export function useUpdateClientStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string | number; status: string }) => {
      const response = await updateClientStatus(id, status);
      return assertApiSuccess(response, "Failed to update client status");
    },
    onSuccess: (response) => {
      toast.success(apiMessage(response.data, "Client status updated"));
      void queryClient.invalidateQueries({ queryKey: ["client"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update client status");
    },
  });
}
