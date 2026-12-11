import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { products } from "@/content/products";
import { isAdmin } from "@/lib/admin";
import { listProductPhotos, listProductTextSlugs } from "@/lib/adminProducts";
import { photoUrl } from "@/lib/siteCases";
import Link from "next/link";
import { Skeleton } from "../Skeleton";
import { btnGhost, card, linkDanger } from "../ui";
import { restoreProductPhoto } from "./actions";
import { ProductPhotoForm } from "./ProductPhotoForm";

export const metadata: Metadata = { title: "제품 사진 관리", robots: { index: false, follow: false } };

export default function AdminProductsPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6">
      <h1 className="text-[24px] font-extrabold">제품 사진·소개 글</h1>
      <p className="mt-1 text-muted">제품 소개 화면과 메인에 나오는 대표 사진과 소개 글입니다.</p>
      <Suspense fallback={<Skeleton />}>
        <Content />
      </Suspense>
    </div>
  );
}

async function Content() {
  if (!(await isAdmin())) redirect("/admin");
  const changed = new Map((await listProductPhotos()).map((r) => [r.slug, r.path]));
  const edited = new Set(await listProductTextSlugs());
  return (
    <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((p) => {
        const path = changed.get(p.slug);
        const src = path ? photoUrl(path) : p.image?.src;
        return (
          <li key={p.slug} className={`${card} grid content-start gap-3`}>
            <h2 className="text-[19px] font-extrabold">{p.name}</h2>
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt={`${p.name} 현재 대표 사진`} className="aspect-[4/3] w-full rounded-lg object-cover" />
            ) : (
              <p className="grid aspect-[4/3] place-items-center rounded-lg bg-steel-100 text-muted">사진 없음 (그림으로 표시 중)</p>
            )}
            <ProductPhotoForm slug={p.slug} />
            <Link href={`/admin/products/${p.slug}`} className={`${btnGhost} min-h-12 text-base`}>소개 글 수정{edited.has(p.slug) ? " (고쳐 둠)" : ""}</Link>
            <Link href={`/admin/products/${p.slug}/cards`} className={`${btnGhost} min-h-12 text-base`}>규격·색상·부품 카드 수정</Link>
            {path && (
              <form action={restoreProductPhoto} className="text-center">
                <input type="hidden" name="slug" value={p.slug} />
                <button className={linkDanger}>원래 사진으로 되돌리기</button>
              </form>
            )}
          </li>
        );
      })}
    </ul>
  );
}
