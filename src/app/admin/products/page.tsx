import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { products } from "@/content/products";
import { isAdmin } from "@/lib/admin";
import { listProductPhotos, listProductTextSlugs } from "@/lib/adminProducts";
import { photoUrl } from "@/lib/siteCases";
import Link from "next/link";
import { Skeleton } from "../Skeleton";
import { card, linkDanger } from "../ui";
import { restoreProductPhoto } from "./actions";
import { ProductPhotoForm } from "./ProductPhotoForm";

export const metadata: Metadata = { title: "제품 관리", robots: { index: false, follow: false } };

export default function AdminProductsPage(props: PageProps<"/admin/products">) {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-5 sm:px-6">
      <h1 className="text-[24px] font-extrabold">어떤 제품을 고칠까요?</h1>
      <Suspense fallback={<Skeleton />}>
        <Content searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/admin/products">, "searchParams">) {
  if (!(await isAdmin())) redirect("/admin");
  const picked = (await searchParams).p;
  const p = products.find((x) => x.slug === picked) ?? products[0];
  const changed = new Map((await listProductPhotos()).map((r) => [r.slug, r.path]));
  const edited = new Set(await listProductTextSlugs());
  const src = (slug: string, fallback?: string) => (changed.has(slug) ? photoUrl(changed.get(slug)!) : fallback);
  const main = src(p.slug, p.image?.src);
  const row = "mt-3 flex min-h-[66px] items-center justify-between rounded-xl border border-line bg-white px-4 py-2 hover:border-navy";
  return (
    <>
      <nav aria-label="제품 고르기" className="mt-4 grid grid-cols-4 gap-2">
        {products.map((x) => {
          const thumb = src(x.slug, x.image?.src);
          const on = x.slug === p.slug;
          return (
            <Link key={x.slug} href={`/admin/products?p=${x.slug}`} replace scroll={false} aria-current={on ? "page" : undefined} className="text-center">
              {thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb} alt="" className={`aspect-square w-full rounded-xl object-cover ${on ? "outline-3 outline-navy" : ""}`} />
              ) : (
                <span className={`block aspect-square rounded-xl bg-steel-100 ${on ? "outline-3 outline-navy" : ""}`} />
              )}
              <span className={`mt-1.5 block text-sm font-bold ${on ? "text-navy" : ""}`}>{x.name}</span>
            </Link>
          );
        })}
      </nav>
      <section className={`${card} mt-4 grid gap-3`}>
        <h2 className="text-[19px] font-extrabold">{p.name} 대표 사진</h2>
        {main ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={main} alt={`${p.name} 현재 대표 사진`} className="aspect-[16/10] w-full rounded-lg object-cover" />
        ) : (
          <p className="grid aspect-[16/10] place-items-center rounded-lg bg-steel-100 text-muted">사진 없음 (그림으로 표시 중)</p>
        )}
        <ProductPhotoForm key={p.slug} slug={p.slug} />
        {changed.has(p.slug) && (
          <form action={restoreProductPhoto} className="text-center">
            <input type="hidden" name="slug" value={p.slug} />
            <button className={linkDanger}>원래 사진으로 되돌리기</button>
          </form>
        )}
      </section>
      <Link href={`/admin/products/${p.slug}`} className={row}>
        <span><b className="block text-lg">소개 글{edited.has(p.slug) ? " (고쳐 둠)" : ""}</b><span className="text-[15px] text-muted">한 줄 소개, 특징, 상세 항목</span></span>
        <span aria-hidden="true" className="text-2xl font-bold text-navy">›</span>
      </Link>
      <Link href={`/admin/products/${p.slug}/cards`} className={row}>
        <span><b className="block text-lg">규격·색상·부품</b><span className="text-[15px] text-muted">사진 카드와 소제목</span></span>
        <span aria-hidden="true" className="text-2xl font-bold text-navy">›</span>
      </Link>
    </>
  );
}
