import type { MetadataRoute } from "next";
import {
  getBranches,
  getCourses,
  getEvents,
  getFacultyList,
  safeList,
} from "@/lib/public-api";
import { siteUrl } from "@/lib/site";

const STATIC_PATHS = [
  "/",
  "/about",
  "/kuchipudi",
  "/courses",
  "/branches",
  "/faculty",
  "/events",
  "/gallery",
  "/testimonials",
  "/achievements",
  "/admissions",
  "/demo",
  "/contact",
  "/privacy",
  "/terms",
  "/refund",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: siteUrl(path),
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));

  const [courses, branches, faculty, events] = await Promise.all([
    safeList(getCourses),
    safeList(getBranches),
    safeList(getFacultyList),
    safeList(getEvents),
  ]);

  const dynamicEntries: MetadataRoute.Sitemap = [
    ...courses.data.map((course) => ({
      url: siteUrl(`/courses/${course.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...branches.data.map((branch) => ({
      url: siteUrl(`/branches/${branch.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...faculty.data.map((member) => ({
      url: siteUrl(`/faculty/${member.id}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...events.data.map((event) => ({
      url: siteUrl(`/events/${event.slug}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];

  return [...staticEntries, ...dynamicEntries];
}
