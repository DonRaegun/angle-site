import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/business";
import { products } from "@/content/products";
import { cases } from "@/content/cases";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/products", "/materials", "/cases", "/about", "/quote", "/design", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}` })),
    ...products.map((p) => ({ url: `${siteUrl}/products/${p.slug}` })),
    // 예시 사례는 검색 노출 제외
    ...cases.filter((c) => !c.isSample).map((c) => ({ url: `${siteUrl}/cases/${c.slug}`, lastModified: c.date })),
  ];
}
