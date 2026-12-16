import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { isAdmin } from "@/lib/admin";
import { getCase } from "@/lib/adminCases";
import { imageKey, imageSrc } from "@/lib/siteCases";
import { Skeleton } from "../../Skeleton";
import { deleteCase } from "../actions";
import { DeleteButton } from "../DeleteButton";
import { EditForm } from "./EditForm";

export const metadata: Metadata = { title: "시공사례 수정", robots: { index: false, follow: false } };
export const instant = false;

export default function EditCasePage(props: PageProps<"/admin/cases/[slug]">) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6"><div className="max-w-[720px]">
      <h1 className="text-[24px] font-extrabold">시공사례 수정</h1>
      <Suspense fallback={<Skeleton />}>
        <Content params={props.params} />
      </Suspense>
    </div></div>
  );
}

async function Content({ params }: Pick<PageProps<"/admin/cases/[slug]">, "params">) {
  if (!(await isAdmin())) redirect("/admin");
  const c = await getCase((await params).slug);
  if (!c) notFound();
  // 제품 목록에 없는 사례(product 없음)는 "그 밖의 제품"으로 열어 이름을 그대로 보여 준다
  const defaults = { product: c.product ?? "other", kind: c.kind, purpose: c.purpose, title: c.title, region: c.region, work: c.work };
  const photos = c.images.map((i) => ({ key: imageKey(i), url: imageSrc(i) }));
  return (
    <div className="mt-4">
      <EditForm slug={c.slug} defaults={defaults} photos={photos} />
      <form action={deleteCase} className="mt-8 text-center">
        <input type="hidden" name="slug" value={c.slug} />
        <input type="hidden" name="back" value="1" />
        <DeleteButton />
      </form>
    </div>
  );
}
