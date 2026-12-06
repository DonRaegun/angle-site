import Link from "next/link";
import type { InstallationCase } from "@/content/cases";
import { Photo, SampleBadge } from "./ui";

/** 시공사례 사진 갤러리. feature=true면 첫 사례를 크게, dense=true면 1280px 이상 4열·정사각 사진(목록 페이지용) */
export function CaseList({
  items,
  feature = false,
  dense = false,
}: {
  items: InstallationCase[];
  feature?: boolean;
  dense?: boolean;
}) {
  if (items.length === 0) return <p className="border-y border-line py-12 text-center text-muted">등록된 시공사례가 없습니다.</p>;
  return (
    <ul className={`grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 ${dense ? "xl:grid-cols-4" : ""}`}>
      {items.map((c, i) => {
        const big = feature && i === 0 && items.length > 2;
        return (
          <li key={c.slug} className={big ? "sm:col-span-2 lg:row-span-2" : ""}>
            <Link href={`/cases/${c.slug}`} className="group block">
              <div className="overflow-hidden">
                <Photo
                  img={c.images[0]}
                  label="시공 사진 준비 중"
                  ratio={big ? "aspect-[4/3] lg:aspect-[5/4]" : dense ? "aspect-square" : "aspect-[4/3]"}
                  className="transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <p className="mt-4 text-sm font-bold text-muted">
                {c.kind} · {c.purpose}
              </p>
              <p className="mt-1 text-lg font-extrabold group-hover:text-navy">
                {c.title}
                {c.isSample && <SampleBadge />}
              </p>
              {c.region && <p className="text-[15px] text-muted">{c.region}</p>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
