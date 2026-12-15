import { products } from "@/content/products";

type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };

// 국내 업체 사이트의 일반적인 순서: 회사 → 제품 → 사례 → 문의
/** 상단·하단 "견적 문의" 링크. 제품 상세에서는 그 제품이 선택된 견적서로 보낸다 */
export const quoteLink = (pathname: string) => {
  const slug = products.find((p) => pathname === `/products/${p.slug}`)?.slug;
  return slug ? `/quote?type=custom&product=${slug}` : "/quote";
};

export const navItems: NavItem[] = [
  {
    href: "/about",
    label: "업체 소개",
    children: [
      { href: "/about", label: "회사 소개" },
      { href: "/about#location", label: "오시는 길" },
    ],
  },
  {
    href: "/products",
    label: "제품 안내",
    children: products.map((p) => ({ href: `/products/${p.slug}`, label: p.name })),
  },
  // 문의는 "견적 문의" 하나로 — 하위 메뉴 없이 설계 도구로 바로 간다
  { href: "/design", label: "3D 치수 보기" },
  {
    href: "/cases",
    label: "시공사례",
    children: [
      { href: "/cases", label: "전체 사례" },
      ...products.map((p) => ({ href: `/cases?product=${p.slug}`, label: p.name })),
    ],
  },
  { href: "/quote", label: "견적 문의" },
];
