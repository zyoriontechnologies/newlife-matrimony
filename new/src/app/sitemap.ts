import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://newlife-matrimony-demo.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicRoutes = [
    "",
    "/about",
    "/how-it-works",
    "/plans",
    "/contact",
    "/privacy-policy",
    "/terms",
  ];

  return publicRoutes.map((route) => ({
    url: `${SITE_URL}/index${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : 0.7,
  }));
}
