import type { MetadataRoute } from "next";
import { site } from "@/config/site";

// Single-page site: only the home page is listed. Sections (#tools, #plans, ...)
// are anchors on that page, not separate URLs.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }];
}
