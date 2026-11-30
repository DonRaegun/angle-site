import type { Metadata } from "next";
import { business } from "@/content/business";
import { Container, PageTitle, TextLink } from "@/components/ui";
import { ShelfDrawing } from "@/components/sections";

const dimensions = [
  { title: "가로", body: "설치할 공간의 너비" },
  { title: "깊이", body: "물품을 올리는 데 필요한 폭" },
  { title: "높이", body: "원하는 선반 전체 높이" },
  { title: "단수", body: "필요한 선반 개수" },
];

export const metadata: Metadata = {
  title: "견적 문의",
  description: "맞춤 제작, 기성 제품, 자재 구매, 출장 설치 견적 문의.",
  alternates: { canonical: "/quote" },
};

const checklist = [
  { title: "제품 종류", body: "타공앵글, 무볼트앵글, 경량랙, 중량랙, 자재" },
  { title: "크기와 수량", body: "가로·깊이·높이(mm), 선반 단수, 필요한 대수" },
  { title: "보관할 물건과 장소", body: "무엇을 얼마나 올릴지, 어디에 설치할지" },
  { title: "배송·설치", body: "배송 또는 출장 설치 여부, 설치 지역, 희망 일정" },
  { title: "현장 사진", body: "설치할 곳 사진이 있으면 상담이 빠릅니다" },
];

// Phase 2에서 온라인 문의 양식(사진 첨부·DB 저장)으로 교체한다. 그 전까지는 동작하지 않는 양식을 두지 않는다.
export default function QuotePage() {
  return (
    <>
      <PageTitle eyebrow="견적 문의" lead="원하는 제품, 크기, 수량, 설치 지역을 알려 주시면 확인 후 견적을 드립니다.">
        견적 문의
      </PageTitle>
      <Container className="grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-16">
        <section aria-labelledby="call">
          <div className="on-dark bg-navy-deep p-6 text-white sm:p-8">
            <h2 id="call" className="font-bold text-steel-300">
              전화 문의
            </h2>
            {business.phone ? (
              <a
                href={`tel:${business.phone}`}
                className="mt-2 block text-[32px] font-extrabold tabular-nums leading-tight sm:text-[40px]"
              >
                {business.phoneDisplay}
              </a>
            ) : (
              <p className="mt-2 text-xl">{business.phoneDisplay}</p>
            )}
            <p className="mt-1 text-steel-300">대표번호</p>
            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className="mt-6 flex min-h-14 items-center justify-center rounded bg-white text-lg font-bold text-navy hover:bg-steel-100"
              >
                전화 걸기
              </a>
            )}
            {business.shopPhone && (
              <p className="mt-5 border-t border-white/15 pt-5 text-steel-300">
                가게{" "}
                <a href={`tel:${business.shopPhone}`} className="font-bold tabular-nums text-white underline-offset-4 hover:underline">
                  {business.shopPhoneDisplay}
                </a>
              </p>
            )}
          </div>
          <div className="mt-6 border-l-4 border-steel-200 bg-paper p-5">
            <p className="font-bold">온라인 문의 접수는 준비 중입니다</p>
            <p className="mt-1 text-[15px] text-muted">사진을 첨부해 온라인으로 문의하는 기능을 만들고 있습니다. 지금은 전화로 문의해 주세요.</p>
          </div>
          <TextLink href="/about" className="mt-4">
            영업시간·오시는 길
          </TextLink>
        </section>

        <section aria-labelledby="checklist">
          <h2 id="checklist" className="text-[24px] font-extrabold lg:text-[28px]">
            문의하실 때 알려 주시면 빠릅니다
          </h2>
          <ol className="mt-6 border-t-2 border-navy">
            {checklist.map((c, i) => (
              <li key={c.title} className="grid grid-cols-[2.5rem_1fr] border-b border-line py-5">
                <span className="font-extrabold tabular-nums text-steel-300">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-bold">{c.title}</p>
                  <p className="mt-1 text-muted">{c.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </Container>

      <section className="border-t border-line bg-paper">
        <Container className="grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:py-16">
          <div>
            <h2 className="text-[24px] font-extrabold lg:text-[28px]">맞춤 제작 문의 시 필요한 치수</h2>
            <p className="mt-2 text-muted">단위는 mm로 재 주세요. 정확하지 않아도 대략적인 크기면 상담할 수 있습니다.</p>
            <dl className="mt-6 border-t-2 border-navy">
              {dimensions.map((d) => (
                <div key={d.title} className="grid grid-cols-[5rem_1fr] border-b border-line py-4">
                  <dt className="font-bold">{d.title}</dt>
                  <dd className="text-muted">{d.body}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ShelfDrawing caption="치수 안내용 개념도 · 실제 제작 도면이 아닙니다" className="max-w-[360px]" />
        </Container>
      </section>
    </>
  );
}
