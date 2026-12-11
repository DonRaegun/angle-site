import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { productBySlug } from "@/content/products";
import { isAdmin } from "@/lib/admin";
import { getProductCards } from "@/lib/adminProducts";
import { cardKey, ZONE_KEYS } from "@/lib/productCards";
import { photoUrl } from "@/lib/siteCases";
import { Skeleton } from "../../../Skeleton";
import { linkDanger } from "../../../ui";
import { restoreCards } from "../../actions";
import { CardsForm } from "./CardsForm";

export const metadata: Metadata = { title: "제품 카드 수정", robots: { index: false, follow: false } };
export const instant = false;

export default function EditProductCardsPage(props: PageProps<"/admin/products/[slug]/cards">) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6">
      <div className="max-w-[900px]">
        <h1 className="text-[24px] font-extrabold">규격·색상·부품 카드 수정</h1>
        <Suspense fallback={<Skeleton />}>
          <Content params={props.params} />
        </Suspense>
      </div>
    </div>
  );
}

async function Content({ params }: Pick<PageProps<"/admin/products/[slug]/cards">, "params">) {
  if (!(await isAdmin())) redirect("/admin");
  const slug = (await params).slug;
  const p = productBySlug(slug);
  const cards = await getProductCards(slug);
  if (!p || !cards) notFound();
  // 기존 사진의 key → 화면에 보일 주소
  const srcOf: Record<string, string> = {};
  for (const k of ZONE_KEYS) for (const g of cards.zones[k].groups) for (const c of g.items) if (cardKey(c)) srcOf[cardKey(c)] = c.src ?? photoUrl(c.path!);
  return (
    <div className="mt-2 grid gap-4">
      <p className="text-[19px] font-bold text-navy">{p.name}</p>
      <p className="text-muted">제품 페이지의 “규격 및 색상”, “부품 구성” 구역에 나오는 사진 카드입니다. 카드를 만들지 않은 구역은 손님에게 보이지 않아요.</p>
      <CardsForm key={slug} slug={slug} initial={cards.zones} srcOf={srcOf} />
      {cards.changed && (
        <form action={restoreCards} className="text-center">
          <input type="hidden" name="slug" value={slug} />
          <button className={linkDanger}>원래 카드로 되돌리기</button>
        </form>
      )}
    </div>
  );
}
