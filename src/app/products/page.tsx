import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/content/products";
import { Container, PageTitle, PhotoPlaceholder } from "@/components/ui";

export const metadata: Metadata = {
  title: "제품 안내",
  description: "타공앵글, 무볼트앵글, 경량랙, 중량랙 제품 안내.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <Container>
      <PageTitle lead="제품군을 선택하면 구조와 규격 안내를 볼 수 있습니다.">제품 안내</PageTitle>
      <ul className="grid grid-cols-1 gap-6 py-6 sm:grid-cols-2">
        {products.map((p) => (
          <li key={p.slug}>
            <Link href={`/products/${p.slug}`} className="group grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 sm:block">
              <PhotoPlaceholder label="사진 준비 중" />
              <div className="sm:mt-3">
                <h2 className="text-lg font-bold group-hover:text-navy">{p.name}</h2>
                <p className="mt-1 text-muted">{p.summary}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
