import axios from "axios";
import { BASE_URL } from "@/lib/constants";
import { getToken } from "@/lib/auth-storage";
import {
  entityFromPayload,
  listFromPayload,
  responseImageUrl,
} from "@/lib/api-response";
import type {
  PageOneOption,
  TestimonialFormState,
  TestimonialRow,
} from "../types/testimonial";
import { testimonialToForm } from "../types/testimonial";

export const TESTIMONIAL_API = {
  list: `${BASE_URL}/api/testimonial`,
  create: `${BASE_URL}/api/testimonial`,
  byId: (id: string | number) => `${BASE_URL}/api/testimonial/${id}`,
  update: (id: string | number) => `${BASE_URL}/api/testimonial/${id}?_method=PUT`,
  delete: (id: string | number) => `${BASE_URL}/api/testimonial/${id}`,
  updateStatus: (id: string | number) => `${BASE_URL}/api/testimonials/${id}/status`,
  pageOne: `${BASE_URL}/api/pageOne`,
} as const;

export function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}

export interface TestimonialListResult {
  data: TestimonialRow[];
  image_url?: string;
}

export async function fetchTestimonialList(): Promise<TestimonialListResult> {
  const response = await axios.get(TESTIMONIAL_API.list, { headers: authHeaders() });
  return {
    data: listFromPayload<TestimonialRow>(response.data, "testimonial", "testimonials"),
    image_url: responseImageUrl(response.data, "Testimonial"),
  };
}

export interface TestimonialDetailResult {
  data: TestimonialFormState;
  row: TestimonialRow;
  image_url?: string;
}

export async function fetchTestimonialById(
  id: string | number,
): Promise<TestimonialDetailResult> {
  const response = await axios.get(TESTIMONIAL_API.byId(id), { headers: authHeaders() });
  const row =
    entityFromPayload<TestimonialRow>(response.data, "testimonial", "testimonials") ??
    ({} as TestimonialRow);
  return {
    data: testimonialToForm(row),
    row,
    image_url: responseImageUrl(response.data, "Testimonial") ?? row.image_url ?? undefined,
  };
}

export async function fetchPageOneOptions(): Promise<PageOneOption[]> {
  const response = await axios.get(TESTIMONIAL_API.pageOne, { headers: authHeaders() });
  return listFromPayload<PageOneOption>(response.data, "pageOne", "pages");
}

export function createTestimonial(data: FormData) {
  return axios.post(TESTIMONIAL_API.create, data, { headers: authHeaders() });
}

export function updateTestimonial(id: string | number, data: FormData) {
  return axios.post(TESTIMONIAL_API.update(id), data, { headers: authHeaders() });
}

export function deleteTestimonial(id: string | number) {
  return axios.delete(TESTIMONIAL_API.delete(id), { headers: authHeaders() });
}

export function updateTestimonialStatus(id: string | number, status: string) {
  return axios.patch(
    TESTIMONIAL_API.updateStatus(id),
    { testimonial_status: status },
    { headers: authHeaders() },
  );
}
