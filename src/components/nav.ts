import { products } from "@/content/products";

type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };

// 국내 업체 사이트의 일반적인 순서: 회사 → 제품 → 사례 → 문의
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
  {
    href: "/design", // 3D 설계 완성 전까지는 상담 안내 페이지
    label: "맞춤 제작",
    children: [
      { href: "/design", label: "맞춤 제작 안내" },
      { href: "/quote?type=custom", label: "제작 문의" },
    ],
  },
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
