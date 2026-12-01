export interface FaqSubRow {
  id?: number;
  faq_top_id?: number | null;
  faq_sort?: string | number | null;
  faq_heading?: string | null;
  faq_que?: string | null;
  faq_ans?: string | null;
  faq_status?: string | null;
}

export interface FaqRow {
  id: number;
  faq_for?: string | null;
  faq_status?: string | null;
  faq_created_date?: string | null;
  subs?: FaqSubRow[];
}

export interface FaqSubFormState {
  id?: number;
  faq_sort: string;
  faq_heading: string;
  faq_que: string;
  faq_ans: string;
  faq_status: string;
}

export interface FaqFormState {
  faq_for: string;
  faq_status: string;
  subs: FaqSubFormState[];
}

export interface PageTwoOption {
  page_two_url?: string;
  page_two_name?: string;
  page_url?: string;
  page_name?: string;
}

export function pageTwoUrl(option: PageTwoOption): string {
  return option.page_two_url ?? option.page_url ?? "";
}

export function pageTwoName(option: PageTwoOption): string {
  return option.page_two_name ?? option.page_name ?? option.page_two_url ?? option.page_url ?? "";
}

export const EMPTY_FAQ_SUB: FaqSubFormState = {
  faq_sort: "1",
  faq_heading: "",
  faq_que: "",
  faq_ans: "",
  faq_status: "Active",
};

export const EMPTY_FAQ_FORM: FaqFormState = {
  faq_for: "",
  faq_status: "Active",
  subs: [{ ...EMPTY_FAQ_SUB }],
};

export function normalizeFaqStatusLabel(value: string | number | null | undefined): string {
  const raw = String(value ?? "").trim().toLowerCase();
  if (raw === "0" || raw === "inactive") return "Inactive";
  return "Active";
}

export function faqSubToForm(row: FaqSubRow): FaqSubFormState {
  return {
    id: row.id,
    faq_sort: String(row.faq_sort ?? "1"),
    faq_heading: row.faq_heading ?? "",
    faq_que: row.faq_que ?? "",
    faq_ans: row.faq_ans ?? "",
    faq_status: normalizeFaqStatusLabel(row.faq_status),
  };
}

export function faqToForm(row: FaqRow, subs?: FaqSubRow[]): FaqFormState {
  const source = subs ?? row.subs ?? [];
  return {
    faq_for: row.faq_for ?? "",
    faq_status: row.faq_status || "Active",
    subs: source.length > 0 ? source.map(faqSubToForm) : [{ ...EMPTY_FAQ_SUB }],
  };
}
