import { filterCases } from "@/content/cases";
import { allCases } from "@/lib/siteCases";
import { ButtonLink, Container, SectionHead, TextLink } from "@/components/ui";
import { ProcessSection, ProductCatalog, UseFinder } from "@/components/sections";
import { HeroBanner } from "@/components/HeroBanner";
import { CaseList } from "@/components/CaseList";

const HOME_CASES = 2;

export default async function Home() {
  // 실제 시공사례가 생기기 전까지는 예시 사례 대신 활용 공간을 보여 준다 (실제 사례로 오인 방지)
  const realCases = filterCases(await allCases()).filter((c) => !c.isSample);

  return (
    <>
      <HeroBanner />

      <section>
        <Container className="py-7 lg:py-20">
          <SectionHead
            eyebrow="용도별 찾기"
            title="어떤 곳에 쓰실 건가요?"
          />
          <UseFinder />
        </Container>
      </section>

      <section className="bg-paper">
        <Container className="py-7 lg:py-20">
          <SectionHead
            eyebrow="취급 제품"
            title="용도에 맞는 네 가지 제품"
            action={<TextLink href="/products">제품 전체 보기</TextLink>}
          />
          <ProductCatalog />
          <div className="mt-3 text-center sm:mt-8">
            <TextLink href="/products#joint-compare">조립 방식 비교하기</TextLink>
          </div>
        </Container>
      </section>

      {realCases.length > 0 && (
        <section>
          <Container className="py-7 lg:py-20">
            <SectionHead
              eyebrow="시공사례"
              title="최근 시공 현장"
              action={<TextLink href="/cases">시공사례 전체 보기</TextLink>}
            />
            {/* 첫 화면은 2건만 — 나머지는 시공사례 페이지로 유도 */}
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

      {/* 메인은 제품 → 실제 현장 → 진행 순서만. 연락처·길찾기는 푸터에, 서비스 소개는 업체 소개에 있다 */}
      <ProcessSection />

    </>
  );
}
