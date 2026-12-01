export interface TestimonialRow {
  id: number;
  testimonial_for?: string | null;
  testimonial_client_image?: string | null;
  testimonial_client_name?: string | null;
  testimonial_occupation?: string | null;
  testimonial_description?: string | null;
  testimonial_rating?: string | number | null;
  testimonial_status?: string | null;
  testimonial_created_date?: string | null;
  image_url?: string | null;
}

export interface TestimonialFormState {
  testimonial_for: string;
  testimonial_client_image: string;
  testimonial_client_name: string;
  testimonial_occupation: string;
  testimonial_description: string;
  testimonial_rating: string;
  testimonial_status: string;
}

export interface PageOneOption {
  page_url: string;
  page_name: string;
}

export const EMPTY_TESTIMONIAL_FORM: TestimonialFormState = {
  testimonial_for: "",
  testimonial_client_image: "",
  testimonial_client_name: "",
  testimonial_occupation: "",
  testimonial_description: "",
  testimonial_rating: "5",
  testimonial_status: "Active",
};

export function testimonialToForm(row: TestimonialRow): TestimonialFormState {
  return {
    testimonial_for: row.testimonial_for ?? "",
    testimonial_client_image: row.testimonial_client_image ?? "",
    testimonial_client_name: row.testimonial_client_name ?? "",
    testimonial_occupation: row.testimonial_occupation ?? "",
    testimonial_description: row.testimonial_description ?? "",
    testimonial_rating: String(row.testimonial_rating ?? "5"),
    testimonial_status: row.testimonial_status || "Active",
  };
}

export const TESTIMONIAL_RATINGS = ["5", "4", "3", "2", "1"] as const;
