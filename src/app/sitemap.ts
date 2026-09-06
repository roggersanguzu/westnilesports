import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return [
    "",
    "/latest",
    "/local",
    "/competitions",
    "/tables",
    "/scores",
    "/sports",
    "/grassroots",
    "/fan-zone",
    "/contact",
    "/about",
  ].map((path, i) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: i === 0 ? "hourly" : "daily",
    priority: i === 0 ? 1 : 0.8,
  }));
}
