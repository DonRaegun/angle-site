import type { MetadataRoute } from "next";
import { indexable, siteUrl } from "@/content/business";

export default function robots(): MetadataRoute.Robots {
  // 공개 전(확인용)에는 전부 막는다
  if (!indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
