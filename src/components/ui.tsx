import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { Img } from "@/content/images";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-[1200px] px-4 sm:px-6 ${className}`}>{children}</div>;
}

/** 하위 페이지 상단 제목 띠. 페이지마다 h1은 이것 하나. */
export function PageTitle({ children, lead, eyebrow }: { children: ReactNode; lead?: ReactNode; eyebrow?: string }) {
  return (
    <div className="relative overflow-hidden border-b border-line bg-paper">
      <div aria-hidden="true" className="bg-holes absolute inset-y-0 right-0 w-2/3 [mask-image:linear-gradient(to_left,black,transparent)]" />
      <Container className="relative py-8 lg:py-11">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="text-[28px] font-extrabold lg:text-[38px]">{children}</h1>
        {lead && <p className="mt-3 max-w-[640px] text-[17px] text-muted lg:text-lg">{lead}</p>}
      </Container>
    </div>
  );
}

/** 섹션 위 작은 분류 글자 (짧은 선 + 한글) */
export function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p className={`mb-3 flex items-center gap-3 text-[15px] font-bold ${dark ? "text-steel-300" : "text-muted"}`}>
      <span aria-hidden="true" className={`h-[2px] w-6 ${dark ? "bg-steel-300" : "bg-navy"}`} />
      {children}
    </p>
  );
}

/** 섹션 제목 + 설명 + 오른쪽 링크 */
export function SectionHead({
  eyebrow,
  title,
  lead,
  action,
  dark = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 lg:mb-12 lg:gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-[680px]">
        {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
        <h2 className={`text-[26px] font-extrabold lg:text-[34px] ${dark ? "text-white" : ""}`}>{title}</h2>
        {lead && <p className={`mt-3 text-[17px] ${dark ? "text-steel-300" : "text-muted"}`}>{lead}</p>}
      </div>
      {action}
    </div>
  );
}

const btn = {
  /** 견적 문의 전용 포인트 색 */
  accent: "bg-accent text-white hover:bg-accent-dark",
  primary: "bg-navy text-white hover:bg-navy-dark",
  secondary: "border border-navy text-navy hover:bg-paper",
  /** 어두운 배경 위 */
  light: "border border-white/60 text-white hover:bg-white/10",
};

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: keyof typeof btn }) {
  return (
    <Link
      {...props}
      className={`inline-flex min-h-12 items-center justify-center rounded px-6 text-[16px] font-bold ${btn[variant]} ${className}`}
    />
  );
}

/** 화살표가 붙은 글자 링크 */
export function TextLink({ className = "", children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props} className={`inline-flex min-h-11 items-center gap-2 font-bold text-navy hover:underline ${className}`}>
      {children}
      <span aria-hidden="true">→</span>
    </Link>
  );
}

/** 화면 확인용 예시 데이터 표시 */
export function SampleBadge() {
  return (
    <span className="ml-2 inline-block border border-steel-600 px-1.5 align-middle text-xs font-bold leading-5 text-steel-600">
      예시
    </span>
  );
}

/**
 * 사진 영역. 실제 사진(img)이 있으면 표시, 없으면 교체용 자리표시자(가짜 사진 금지).
 * 사진은 src/content/images.ts · products.ts · cases.ts 에서 경로만 넣으면 바뀐다.
 */
export function Photo({
  img,
  label = "사진 준비 중",
  ratio = "aspect-[4/3]",
  dark = false,
  className = "",
  eager = false,
}: {
  img?: Img | null;
  label?: string;
  ratio?: string;
  dark?: boolean;
  className?: string;
  eager?: boolean;
}) {
  if (img)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- 업로드 시 WebP 변환(D-08), Next 이미지 최적화 미사용
      <img
        src={img.src}
        alt={img.alt}
        loading={eager ? "eager" : "lazy"}
        className={`${ratio} w-full object-cover ${className}`}
      />
    );
  return (
    <div
      className={`${ratio} flex w-full items-center justify-center p-4 text-center text-[15px] ${
        dark ? "bg-white/[0.06] text-steel-300" : "bg-steel-100 text-muted"
      } ${className}`}
    >
      {label}
    </div>
  );
}
