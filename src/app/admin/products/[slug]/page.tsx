import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { TBD } from "@/content/business";
import { productBySlug as codeProduct } from "@/content/products";
import { productBySlug } from "@/lib/siteProducts";
import { isAdmin } from "@/lib/admin";
import { getProductText } from "@/lib/adminProducts";
import { Skeleton } from "../../Skeleton";
import { linkDanger } from "../../ui";
import { restoreProductText } from "../actions";
import { ProductTextForm } from "./ProductTextForm";

export const metadata: Metadata = { title: "제품 글 수정", robots: { index: false, follow: false } };
export const instant = false;

export default function EditProductTextPage(props: PageProps<"/admin/products/[slug]">) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6">
      <div>
        <h1 className="text-[24px] font-extrabold">제품 글 수정</h1>
        <Suspense fallback={<Skeleton />}>
          <Content params={props.params} />
        </Suspense>
      </div>
    </div>
  );
}

async function Content({ params }: Pick<PageProps<"/admin/products/[slug]">, "params">) {
  if (!(await isAdmin())) redirect("/admin");
  const slug = (await params).slug;
  const p = codeProduct(slug);
  const shown = await productBySlug(slug);
  if (!p || !shown) notFound();
  const changed = await getProductText(slug);
  const t = changed ?? { summary: p.summary, features: p.features, sections: p.sections };
  // 비어 있는 항목은 입력칸도 비워 둔다
  const sections = t.sections.map((s) => ({ title: s.title, body: s.body.split(/(?<=\.)\s+/).filter((x) => !x.includes(TBD)).join(" "), raw: s.body === TBD ? "" : s.body }));
  return (
    <div className="mt-2 grid gap-4">
      <p className="text-[19px] font-bold text-navy">{p.name}</p>
      <ProductTextForm key={slug} slug={slug} product={shown} summary={t.summary} features={t.features} sections={sections} />
      {changed && (
        <form action={restoreProductText} className="text-center">
          <input type="hidden" name="slug" value={slug} />
          <button className={linkDanger}>원래 문구로 되돌리기</button>
        </form>
      )}
    </div>
  );
}
