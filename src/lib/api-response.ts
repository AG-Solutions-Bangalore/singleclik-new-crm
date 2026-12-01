import type { AxiosResponse } from "axios";

type ApiRecord = Record<string, unknown>;

function asRecord(value: unknown): ApiRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as ApiRecord)
    : null;
}

export function responseData(payload: unknown): unknown {
  const record = asRecord(payload);
  return record?.data ?? payload;
}

function extractImageUrlValue(value: unknown, imageFor?: string): string | undefined {
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  if (Array.isArray(value)) {
    const entries = value.map(asRecord).filter((item): item is ApiRecord => item !== null);
    if (imageFor) {
      const target = imageFor.toLowerCase();
      const match = entries.find(
        (item) =>
          typeof item.image_for === "string" &&
          item.image_for.trim().toLowerCase() === target &&
          typeof item.image_url === "string" &&
          item.image_url.trim(),
      );
      if (match) return match.image_url as string;
    }
    const fallback = entries.find(
      (item) =>
        typeof item.image_url === "string" &&
        item.image_url.trim() &&
        String(item.image_for ?? "").trim().toLowerCase() !== "no image",
    );
    if (fallback) return fallback.image_url as string;
  }
  return undefined;
}

export function responseImageUrl(payload: unknown, imageFor?: string): string | undefined {
  const record = asRecord(payload);
  const topLevel = extractImageUrlValue(record?.image_url, imageFor);
  if (topLevel) return topLevel;

  const data = asRecord(record?.data);
  return extractImageUrlValue(data?.image_url, imageFor);
}

export function listFromPayload<T>(payload: unknown, ...keys: string[]): T[] {
  const record = asRecord(payload);
  const data = record?.data;

  if (Array.isArray(data)) return data as T[];

  const dataRecord = asRecord(data);
  if (dataRecord) {
    if (Array.isArray(dataRecord.data)) return dataRecord.data as T[];
    for (const key of keys) {
      const value = dataRecord[key];
      if (Array.isArray(value)) return value as T[];
    }
  }

  for (const key of keys) {
    const value = record?.[key];
    if (Array.isArray(value)) return value as T[];
  }

  return [];
}

export function entityFromPayload<T>(payload: unknown, ...keys: string[]): T | null {
  const record = asRecord(payload);
  const data = record?.data;

  const dataRecord = asRecord(data);
  if (dataRecord) {
    const nested = asRecord(dataRecord.data);
    if (nested) return nested as T;
    return dataRecord as T;
  }

  for (const key of keys) {
    const value = asRecord(record?.[key]);
    if (value) return value as T;
  }

  return asRecord(payload) as T | null;
}

export function apiMessage(payload: unknown, fallback: string): string {
  const record = asRecord(payload);
  const message = record?.msg ?? record?.message;
  return typeof message === "string" && message.trim() ? message : fallback;
}

export function isApiSuccess(response: AxiosResponse): boolean {
  const code = response.data?.code;
  if (code === undefined || code === null || code === "") {
    return response.status >= 200 && response.status < 300;
  }
  return [200, 201, "200", "201"].includes(code as number | string);
}

export function assertApiSuccess(
  response: AxiosResponse,
  fallback: string,
): AxiosResponse {
  if (!isApiSuccess(response)) {
    throw new Error(apiMessage(response.data, fallback));
  }
  return response;
}
