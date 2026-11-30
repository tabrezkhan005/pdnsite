import { unstable_cache } from "next/cache";
import apiClient from "@/lib/api";
import type { components } from "@/lib/api-types";

export const PUBLIC_REVALIDATE_SECONDS = 60;

export type Branch = components["schemas"]["Branch"];
export type Course = components["schemas"]["Course"];
export type Faculty = components["schemas"]["Faculty"];
export type FacultyDetail = components["schemas"]["FacultyDetail"];
export type Event = components["schemas"]["Event"];
export type GalleryItem = components["schemas"]["GalleryItem"];
export type GalleryCategory = components["schemas"]["GalleryCategory"];
export type Testimonial = components["schemas"]["Testimonial"];
export type Page = components["schemas"]["Page"];

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

async function getList<T>(path: string): Promise<T[]> {
  const { data } = await apiClient.get<Paginated<T> | T[]>(path);
  if (Array.isArray(data)) return data;
  return data.results ?? [];
}

async function getPaginated<T>(path: string): Promise<Paginated<T>> {
  const { data } = await apiClient.get<Paginated<T> | T[]>(path);
  if (Array.isArray(data)) {
    return { count: data.length, next: null, previous: null, results: data };
  }
  return {
    count: data.count ?? data.results?.length ?? 0,
    next: data.next ?? null,
    previous: data.previous ?? null,
    results: data.results ?? [],
  };
}

async function getOne<T>(path: string): Promise<T | null> {
  try {
    const { data } = await apiClient.get<T>(path);
    return data;
  } catch (err: unknown) {
    const status = (err as { response?: { status?: number } })?.response?.status;
    if (status === 404) return null;
    throw err;
  }
}

export function getBranches() {
  return unstable_cache(
    async () => getList<Branch>("/v1/academics/branches/"),
    ["public-branches"],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export function getBranch(slug: string) {
  return unstable_cache(
    async () => getOne<Branch>(`/v1/academics/branches/${slug}/`),
    ["public-branch", slug],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export function getCourses() {
  return unstable_cache(
    async () => getList<Course>("/v1/academics/courses/"),
    ["public-courses"],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export function getCourse(slug: string) {
  return unstable_cache(
    async () => getOne<Course>(`/v1/academics/courses/${slug}/`),
    ["public-course", slug],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export function getFacultyList() {
  return unstable_cache(
    async () => getList<Faculty>("/v1/academics/faculty/"),
    ["public-faculty"],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export function getFaculty(id: string) {
  return unstable_cache(
    async () => getOne<FacultyDetail>(`/v1/academics/faculty/${id}/`),
    ["public-faculty-one", id],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export function getEvents() {
  return unstable_cache(
    async () => getList<Event>("/v1/content/events/"),
    ["public-events"],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export function getEvent(slug: string) {
  return unstable_cache(
    async () => getOne<Event>(`/v1/content/events/${slug}/`),
    ["public-event", slug],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export function getGalleryCategories() {
  return unstable_cache(
    async () => getList<GalleryCategory>("/v1/content/gallery-categories/"),
    ["public-gallery-categories"],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export type GalleryQuery = {
  category?: string;
  event?: string;
  page?: number;
};

export function getGalleryPage(query: GalleryQuery = {}) {
  const category = query.category?.trim() || "";
  const event = query.event?.trim() || "";
  const page = query.page && query.page > 1 ? query.page : 1;
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (event) params.set("event", event);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  const path = `/v1/content/gallery/${qs ? `?${qs}` : ""}`;

  return unstable_cache(
    async () => getPaginated<GalleryItem>(path),
    ["public-gallery-page", category, event, String(page)],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export function getGallery() {
  return unstable_cache(
    async () => getList<GalleryItem>("/v1/content/gallery/"),
    ["public-gallery"],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export function getTestimonials() {
  return unstable_cache(
    async () => getList<Testimonial>("/v1/content/testimonials/"),
    ["public-testimonials"],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

export function getPage(slug: string) {
  return unstable_cache(
    async () => getOne<Page>(`/v1/content/pages/${slug}/`),
    ["public-page", slug],
    { revalidate: PUBLIC_REVALIDATE_SECONDS },
  )();
}

/** Safe wrapper: returns [] on network failure instead of throwing. */
export async function safeList<T>(fn: () => Promise<T[]>): Promise<{ data: T[]; error: boolean }> {
  try {
    return { data: await fn(), error: false };
  } catch {
    return { data: [], error: true };
  }
}

export async function safeOne<T>(
  fn: () => Promise<T | null>,
): Promise<{ data: T | null; error: boolean }> {
  try {
    return { data: await fn(), error: false };
  } catch {
    return { data: null, error: true };
  }
}

export async function safePaginated<T>(
  fn: () => Promise<Paginated<T>>,
): Promise<{ data: Paginated<T>; error: boolean }> {
  try {
    return { data: await fn(), error: false };
  } catch {
    return {
      data: { count: 0, next: null, previous: null, results: [] },
      error: true,
    };
  }
}
