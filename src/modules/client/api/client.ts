import axios from "axios";
import { BASE_URL } from "@/lib/constants";
import { getToken } from "@/lib/auth-storage";
import {
  entityFromPayload,
  listFromPayload,
  responseImageUrl,
} from "@/lib/api-response";
import type { ClientFormState, ClientRow } from "../types/client";
import { clientToForm } from "../types/client";

export const CLIENT_API = {
  list: `${BASE_URL}/api/client`,
  create: `${BASE_URL}/api/client`,
  byId: (id: string | number) => `${BASE_URL}/api/client/${id}`,
  update: (id: string | number) => `${BASE_URL}/api/client/${id}?_method=PUT`,
  updateStatus: (id: string | number) => `${BASE_URL}/api/clients/${id}/status`,
} as const;

export function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}

export interface ClientListResult {
  data: ClientRow[];
  image_url?: string;
}

export async function fetchClientList(): Promise<ClientListResult> {
  const response = await axios.get(CLIENT_API.list, { headers: authHeaders() });
  return {
    data: listFromPayload<ClientRow>(response.data, "client", "clients"),
    image_url: responseImageUrl(response.data, "Client"),
  };
}

export interface ClientDetailResult {
  data: ClientFormState;
  row: ClientRow;
  image_url?: string;
}

export async function fetchClientById(id: string | number): Promise<ClientDetailResult> {
  const response = await axios.get(CLIENT_API.byId(id), { headers: authHeaders() });
  const row =
    entityFromPayload<ClientRow>(response.data, "client", "clients") ?? ({} as ClientRow);
  return {
    data: clientToForm(row),
    row,
    image_url: responseImageUrl(response.data, "Client") ?? row.image_url ?? undefined,
  };
}

export function createClient(data: FormData) {
  return axios.post(CLIENT_API.create, data, { headers: authHeaders() });
}

export function updateClient(id: string | number, data: FormData) {
  return axios.post(CLIENT_API.update(id), data, { headers: authHeaders() });
}

export function updateClientStatus(id: string | number, status: string) {
  return axios.patch(
    CLIENT_API.updateStatus(id),
    { clients_status: status },
    { headers: authHeaders() },
  );
}
