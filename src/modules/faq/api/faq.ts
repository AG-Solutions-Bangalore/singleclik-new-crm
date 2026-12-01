import axios from "axios";
import { BASE_URL } from "@/lib/constants";
import { getToken } from "@/lib/auth-storage";
import { entityFromPayload, listFromPayload } from "@/lib/api-response";
import type {
  FaqFormState,
  FaqRow,
  FaqSubRow,
  PageTwoOption,
} from "../types/faq";
import { faqToForm } from "../types/faq";

export const FAQ_API = {
  list: `${BASE_URL}/api/faq`,
  create: `${BASE_URL}/api/faq`,
  byId: (id: string | number) => `${BASE_URL}/api/faq/${id}`,
  update: (id: string | number) => `${BASE_URL}/api/faq/${id}?_method=PUT`,
  delete: (id: string | number) => `${BASE_URL}/api/faq/${id}`,
  deleteSub: (id: string | number) => `${BASE_URL}/api/faq-sub/${id}`,
  updateStatus: (id: string | number) => `${BASE_URL}/api/faqs/${id}/status`,
  pageTwo: `${BASE_URL}/api/pageTwo`,
} as const;

export function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}

export async function fetchFaqList(): Promise<FaqRow[]> {
  const response = await axios.get(FAQ_API.list, { headers: authHeaders() });
  return listFromPayload<FaqRow>(response.data, "faq", "faqs");
}

export interface FaqDetailResult {
  data: FaqFormState;
  row: FaqRow;
  subs: FaqSubRow[];
}

export async function fetchFaqById(id: string | number): Promise<FaqDetailResult> {
  const response = await axios.get(FAQ_API.byId(id), { headers: authHeaders() });
  const row =
    entityFromPayload<FaqRow>(response.data, "faq", "faqs") ?? ({} as FaqRow);
  const subs = Array.isArray(row.subs) ? row.subs : [];
  return {
    data: faqToForm(row, subs),
    row,
    subs,
  };
}

export async function fetchPageTwoOptions(): Promise<PageTwoOption[]> {
  const response = await axios.get(FAQ_API.pageTwo, { headers: authHeaders() });
  return listFromPayload<PageTwoOption>(response.data, "pageTwo", "pages");
}

export function buildFaqFormData(
  form: FaqFormState,
  includeStatus: boolean,
): FormData {
  const data = new FormData();
  data.append("faq_for", form.faq_for);
  if (includeStatus) data.append("faq_status", form.faq_status);

  form.subs.forEach((sub, index) => {
    if (includeStatus && sub.id) data.append(`subs[${index}][id]`, String(sub.id));
    data.append(`subs[${index}][faq_sort]`, sub.faq_sort || String(index + 1));
    data.append(`subs[${index}][faq_heading]`, sub.faq_heading);
    data.append(`subs[${index}][faq_que]`, sub.faq_que);
    data.append(`subs[${index}][faq_ans]`, sub.faq_ans);
  });

  return data;
}

export function createFaq(data: FormData) {
  return axios.post(FAQ_API.create, data, { headers: authHeaders() });
}

export function updateFaq(id: string | number, data: FormData) {
  return axios.post(FAQ_API.update(id), data, { headers: authHeaders() });
}

export function deleteFaq(id: string | number) {
  return axios.delete(FAQ_API.delete(id), { headers: authHeaders() });
}

export function deleteFaqSub(id: string | number) {
  return axios.delete(FAQ_API.deleteSub(id), { headers: authHeaders() });
}

export function updateFaqStatus(id: string | number, status: string) {
  return axios.patch(
    FAQ_API.updateStatus(id),
    { faq_status: status },
    { headers: authHeaders() },
  );
}
