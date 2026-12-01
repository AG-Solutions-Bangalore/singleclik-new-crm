export interface GalleryRow {
  id: number;
  gallery_url?: string | null;
  gallery_image?: string | null;
  gallery_status?: string | null;
  gallery_created_date?: string | null;
  image_url?: string | null;
}

export interface GalleryFormState {
  gallery_image: string;
  gallery_status: string;
}

export const EMPTY_GALLERY_FORM: GalleryFormState = {
  gallery_image: "",
  gallery_status: "Active",
};

export function galleryToForm(row: GalleryRow): GalleryFormState {
  return {
    gallery_image: row.gallery_image ?? "",
    gallery_status: row.gallery_status || "Active",
  };
}
