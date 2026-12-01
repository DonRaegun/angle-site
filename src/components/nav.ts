// 국내 업체 사이트의 일반적인 순서: 회사 → 제품 → 사례 → 문의
export const navItems = [
  { href: "/about", label: "업체 소개" },
  { href: "/products", label: "제품 안내" },
  { href: "/design", label: "맞춤 제작" }, // 3D 설계 완성 전까지는 상담 안내 페이지
  { href: "/cases", label: "시공사례" },
  { href: "/quote", label: "견적 문의" },
] as const;
