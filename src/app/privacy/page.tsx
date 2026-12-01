import type { Metadata } from "next";
import { business } from "@/content/business";
import { Container, PageTitle } from "@/components/ui";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  alternates: { canonical: "/privacy" },
};

// 초안 — 법률 검토 전. 사업주 확인 후 확정한다 (docs/SECURITY.md 5·7장).
export default function PrivacyPage() {
  return (
    <>
      <PageTitle>개인정보처리방침</PageTitle>
      <Container className="grid max-w-[720px] gap-8 py-12 lg:py-16 [&_h2]:text-lg [&_h2]:font-extrabold [&_p]:mt-1">
        <section>
          <h2 className="font-bold">1. 수집 항목</h2>
          <p>필수: 이름, 연락처 / 선택: 업체명, 이메일(사업체), 설치 장소·지역·층수, 제품 종류·치수, 희망 납기, 세금계산서 발행 여부, 현장 사진, 문의 내용</p>
        </section>
        <section>
          <h2 className="font-bold">2. 이용 목적</h2>
          <p>견적 상담, 제작·배송·설치를 위한 연락</p>
        </section>
        <section>
          <h2 className="font-bold">3. 보유 기간</h2>
          <p>
            문의일로부터 {business.retentionMonths}개월. 거래가 이루어진 경우 관련 법령에서 정한 기간 동안 보관합니다. 기간이 지나면
            지체 없이 파기합니다.
          </p>
        </section>
        <section>
          <h2 className="font-bold">4. 제3자 제공</h2>
          <p>법령에 따른 경우를 제외하고 개인정보를 제3자에게 제공하지 않습니다.</p>
        </section>
        <section>
          <h2 className="font-bold">5. 동의 거부</h2>
          <p>개인정보 수집에 동의하지 않을 수 있으며, 이 경우 온라인 문의 접수가 제한됩니다. 전화 문의는 가능합니다.</p>
        </section>
        <section>
          <h2 className="font-bold">6. 열람·정정·삭제 요청</h2>
          <p>아래 연락처로 요청하시면 확인 후 처리합니다.</p>
        </section>
        <section>
          <h2 className="font-bold">7. 개인정보 보호책임자</h2>
          <p>
            {business.privacyOfficer} · 전화 {business.phoneDisplay}
          </p>
        </section>
        <section>
          <h2 className="font-bold">8. 외부 지도 서비스</h2>
          <p>
            업체 소개 페이지의 지도는 Google 지도로 표시됩니다. 지도를 불러올 때 Google이 접속 정보(IP 주소 등)를 수집할 수 있으며, 이는
            Google의 개인정보처리방침을 따릅니다. 이 사이트는 지도를 통해 개인정보를 받지 않습니다.
          </p>
        </section>
      </Container>
    </>
  );
}
