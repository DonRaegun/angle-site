import type { Metadata, Viewport } from "next";
// Pretendard 셀프 호스팅: 글자 범위별로 나눈 파일이라 페이지에 쓰인 글자 묶음만 내려받는다
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { business, indexable, siteUrl } from "@/content/business";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileActionBar } from "@/components/MobileActionBar";
import { LocalBusinessJsonLd } from "@/components/LocalBusinessJsonLd";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${business.name} | ${business.tagline}`, template: `%s | ${business.name}` },
  description: "조립식앵글, 무볼트앵글, 경량랙, 중량랙을 필요한 크기로 잘라 맞춤 제작하고 출장 설치합니다.",
  openGraph: { type: "website", locale: "ko_KR", siteName: business.name },
  alternates: { canonical: "/" },
  // 공개 전(확인용)에는 모든 페이지에 noindex
  robots: indexable ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // safe-area 대응
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
          본문 바로가기
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <MobileActionBar />
        <LocalBusinessJsonLd />
      </body>
    </html>
  );
}
