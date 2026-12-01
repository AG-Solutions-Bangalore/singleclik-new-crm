export interface ClientRow {
  id: number;
  clients_name?: string | null;
  clients_image?: string | null;
  clients_status?: string | null;
  clients_created_date?: string | null;
  image_url?: string | null;
}

export interface ClientFormState {
  clients_name: string;
  clients_image: string;
  clients_status: string;
}

export const EMPTY_CLIENT_FORM: ClientFormState = {
  clients_name: "",
  clients_image: "",
  clients_status: "Active",
};

export function clientToForm(row: ClientRow): ClientFormState {
  return {
    clients_name: row.clients_name ?? "",
    clients_image: row.clients_image ?? "",
    clients_status: row.clients_status || "Active",
  };
}
