import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://newlife-matrimony-demo.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/index",
          "/index/about",
          "/index/how-it-works",
          "/index/plans",
          "/index/contact",
          "/index/privacy-policy",
          "/index/terms",
        ],
        disallow: [
          "/index/dashboard",
          "/index/browse",
          "/index/matches",
          "/index/interests",
          "/index/shortlists",
          "/index/messages",
          "/index/my-profile",
          "/index/profiles/",
          "/index/payments/",
          "/index/admin",
          "/index/api/",
          "/index/login",
          "/index/register",
        ],
      },
    ],
    sitemap: `${SITE_URL}/index/sitemap.xml`,
  };
}
