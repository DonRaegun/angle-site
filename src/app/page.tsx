import Link from "next/link";
import { business } from "@/content/business";
import { products } from "@/content/products";
import { cases, filterCases } from "@/content/cases";
import { ButtonLink, Container, PhotoPlaceholder } from "@/components/ui";
import { CaseList } from "@/components/CaseList";
import { ContactInfo } from "@/components/ContactInfo";

const services = [
  { title: "기성 제품 판매", body: "타공앵글, 무볼트앵글, 경량랙, 중량랙 기성 제품을 판매합니다." },
  { title: "맞춤 제작", body: "공간과 용도에 맞춰 규격을 정해 제작합니다." },
  { title: "자재 판매·절단 가공", body: "앵글과 관련 자재를 판매하고 필요한 길이로 절단·가공합니다." },
  { title: "출장 조립·설치", body: "현장에 방문해 조립하고 설치합니다." },
];

export default function Home() {
  return (
    <>
      <section className="border-b border-line">
        <Container className="grid gap-6 py-8 lg:grid-cols-2 lg:items-center lg:py-12">
          <div>
            <h1 className="text-[26px] font-bold leading-snug lg:text-[32px]">
              {business.name}
              <span className="mt-1 block text-lg font-normal text-muted lg:text-xl">{business.tagline}</span>
            </h1>
            <p className="mt-4">개인 고객과 기업 고객 모두 상담합니다. 원하는 크기를 알려 주시면 견적을 드립니다.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/design">맞춤 설계 시작</ButtonLink>
              <ButtonLink href="/quote" variant="secondary">
                견적 문의
              </ButtonLink>
            </div>
          </div>
          <PhotoPlaceholder label="대표 시공 사진 준비 중" />
        </Container>
      </section>

      <section>
        <Container className="py-8">
          <h2 className="text-xl font-bold">취급 제품</h2>
          <ul className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {products.map((p) => (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className="group block">
                  <PhotoPlaceholder label="제품 사진 준비 중" />
                  <p className="mt-2 font-bold group-hover:text-navy">{p.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-paper">
        <Container className="py-8">
          <h2 className="text-xl font-bold">서비스</h2>
          <dl className="mt-4 divide-y divide-line border-y border-line">
            {services.map((s) => (
              <div key={s.title} className="py-4 sm:grid sm:grid-cols-[12rem_1fr]">
                <dt className="font-bold">{s.title}</dt>
                <dd className="text-muted">{s.body}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4">
            <Link href="/materials" className="text-navy underline">
              자재 판매 안내 보기
            </Link>
          </p>
        </Container>
      </section>

      <section>
        <Container className="py-8">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold">시공사례</h2>
            <Link href="/cases" className="inline-flex min-h-11 items-center text-navy underline">
              전체 보기
            </Link>
          </div>
          <div className="mt-4">
            <CaseList items={filterCases(cases).slice(0, 3)} />
          </div>
        </Container>
      </section>

      <section className="border-t border-line">
        <Container className="py-8">
          <h2 className="mb-4 text-xl font-bold">영업시간·오시는 길</h2>
          <ContactInfo />
        </Container>
      </section>
    </>
  );
}
