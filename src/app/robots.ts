import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://newlife-matrimony.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/about",
          "/how-it-works",
          "/plans",
          "/contact",
          "/privacy-policy",
          "/terms",
        ],
        disallow: [
          "/dashboard",
          "/browse",
          "/matches",
          "/interests",
          "/shortlists",
          "/messages",
          "/my-profile",
          "/profiles/",
          "/payments/",
          "/admin",
          "/api/",
          "/login",
          "/register",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
