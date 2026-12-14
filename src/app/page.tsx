import { business, mapUrl } from "@/content/business";
import { filterCases } from "@/content/cases";
import { allCases } from "@/lib/siteCases";
import { ButtonLink, Container, SectionHead, TextLink } from "@/components/ui";
import { ProcessSection, ProductCatalog, UseFinder } from "@/components/sections";
import { HeroBanner } from "@/components/HeroBanner";
import { CaseList } from "@/components/CaseList";

const HOME_CASES = 3;

export default async function Home() {
  const map = mapUrl();
  // 실제 시공사례가 생기기 전까지는 예시 사례 대신 활용 공간을 보여 준다 (실제 사례로 오인 방지)
  const realCases = filterCases(await allCases()).filter((c) => !c.isSample);

  return (
    <>
      <HeroBanner />

      <section>
        <Container className="py-9 lg:py-20">
          <SectionHead
            eyebrow="용도별 찾기"
            title="어떤 곳에 쓰실 건가요?"
            lead="쓰실 곳을 고르면 어울리는 제품을 안내해 드립니다."
            action={<TextLink href="/products">제품 비교 보기</TextLink>}
          />
          <UseFinder />
        </Container>
      </section>

      <section className="bg-paper">
        <Container className="py-9 lg:py-20">
          <SectionHead
            eyebrow="취급 제품"
            title="용도에 맞는 네 가지 제품"
            lead="가벼운 수납부터 무거운 물품 보관까지, 보관할 물건과 공간에 맞춰 고르세요."
            action={<TextLink href="/products">제품 전체 보기</TextLink>}
          />
          <ProductCatalog />
        </Container>
      </section>

      {realCases.length > 0 && (
        <section>
          <Container className="py-9 lg:py-20">
            <SectionHead
              eyebrow="시공사례"
              title="최근 시공 현장"
              action={<TextLink href="/cases">시공사례 전체 보기</TextLink>}
            />
            {/* 첫 화면은 3건만 — 나머지는 시공사례 페이지로 유도 */}
            <CaseList items={realCases.slice(0, HOME_CASES)} feature />
            <div className="mt-6 flex justify-center sm:mt-10">
              <ButtonLink href="/cases" variant="secondary" className="w-full sm:w-auto sm:min-w-72">
                시공사례 더보기{realCases.length > HOME_CASES && ` (전체 ${realCases.length}건)`}
                <span aria-hidden="true" className="ml-2">
                  →
                </span>
              </ButtonLink>
            </div>
          </Container>
        </section>
      )}

      {/* 메인은 제품 → 실제 현장 → 진행 순서 → 연락처만. 서비스 소개는 업체 소개에 있다 */}
      <ProcessSection />

      {/* 연락처는 한 줄 + 버튼만 — 자세한 연락처·영업 안내는 푸터와 업체 소개에 있다 */}
      <section className="bg-paper">
        <Container className="grid gap-6 py-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:py-12">
          <div>
            <h2 className="text-[24px] font-extrabold lg:text-[28px]">방문·제작 상담</h2>
            <p className="mt-2 text-muted">
              {business.address} · 방문 전에 전화로 확인해 주세요.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className="inline-flex min-h-12 items-center justify-center rounded bg-navy px-6 font-bold tabular-nums text-white hover:bg-navy-dark"
              >
                전화 {business.phoneDisplay}
              </a>
            )}
            <ButtonLink href="/quote" variant="accent">
              견적 문의
            </ButtonLink>
            {map && (
              <a
                href={map}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center rounded border border-navy px-6 font-bold text-navy hover:bg-white"
              >
                길찾기
              </a>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}
