import axios from "axios";
import { BASE_URL } from "@/lib/constants";
import { getToken } from "@/lib/auth-storage";
import {
  entityFromPayload,
  listFromPayload,
  responseImageUrl,
} from "@/lib/api-response";
import type { GalleryFormState, GalleryRow } from "../types/gallery";
import { galleryToForm } from "../types/gallery";

export const GALLERY_API = {
  list: `${BASE_URL}/api/gallery`,
  activeList: `${BASE_URL}/api/activeGallerys`,
  create: `${BASE_URL}/api/gallery`,
  byId: (id: string | number) => `${BASE_URL}/api/gallery/${id}`,
  update: (id: string | number) => `${BASE_URL}/api/gallery/${id}?_method=PUT`,
  updateStatus: (id: string | number) => `${BASE_URL}/api/gallerys/${id}/status`,
} as const;

export function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}

export interface GalleryListResult {
  data: GalleryRow[];
  image_url?: string;
}

export async function fetchGalleryList(activeOnly = false): Promise<GalleryListResult> {
  const response = await axios.get(activeOnly ? GALLERY_API.activeList : GALLERY_API.list, {
    headers: authHeaders(),
  });
  return {
    data: listFromPayload<GalleryRow>(response.data, "gallery", "gallerys"),
    image_url: responseImageUrl(response.data, "Gallery"),
  };
}

export interface GalleryDetailResult {
  data: GalleryFormState;
  row: GalleryRow;
  image_url?: string;
}

export async function fetchGalleryById(id: string | number): Promise<GalleryDetailResult> {
  const response = await axios.get(GALLERY_API.byId(id), { headers: authHeaders() });
  const row =
    entityFromPayload<GalleryRow>(response.data, "gallery", "gallerys") ??
    ({} as GalleryRow);
  return {
    data: galleryToForm(row),
    row,
    image_url: responseImageUrl(response.data, "Gallery") ?? row.image_url ?? undefined,
  };
}

export function createGallery(data: FormData) {
  return axios.post(GALLERY_API.create, data, { headers: authHeaders() });
}

export function updateGallery(id: string | number, data: FormData) {
  return axios.post(GALLERY_API.update(id), data, { headers: authHeaders() });
}

export function updateGalleryStatus(id: string | number, status: string) {
  return axios.patch(
    GALLERY_API.updateStatus(id),
    { gallery_status: status },
    { headers: authHeaders() },
  );
}
