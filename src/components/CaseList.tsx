import Link from "next/link";
import type { InstallationCase } from "@/content/cases";
import { productBySlug } from "@/content/products";
import { PhotoPlaceholder, SampleBadge } from "./ui";

export function CaseList({ items }: { items: InstallationCase[] }) {
  if (items.length === 0) return <p className="py-8 text-muted">등록된 시공사례가 없습니다.</p>;
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((c) => (
        <li key={c.slug}>
          <Link href={`/cases/${c.slug}`} className="group block">
            {c.images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element -- 업로드 시 WebP 변환(D-08), Next 이미지 최적화 미사용
              <img src={c.images[0].src} alt={c.images[0].alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            ) : (
              <PhotoPlaceholder />
            )}
            <p className="mt-2 font-bold group-hover:text-navy">
              {c.title}
              {c.isSample && <SampleBadge />}
            </p>
            <p className="text-sm text-muted">
              {productBySlug(c.product)?.name} · {c.purpose} · {c.region}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
