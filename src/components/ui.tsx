import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-[1200px] px-4 ${className}`}>{children}</div>;
}

export function PageTitle({ children, lead }: { children: ReactNode; lead?: ReactNode }) {
  return (
    <div className="border-b border-line py-6 lg:py-8">
      <h1 className="text-2xl font-bold lg:text-[28px]">{children}</h1>
      {lead && <p className="mt-2 text-muted">{lead}</p>}
    </div>
  );
}

const btn = {
  primary: "bg-navy text-white hover:bg-navy-dark",
  secondary: "border border-navy text-navy hover:bg-paper",
};

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: keyof typeof btn }) {
  return (
    <Link
      {...props}
      className={`inline-flex min-h-12 items-center justify-center rounded px-5 font-bold ${btn[variant]} ${className}`}
    />
  );
}

/** 화면 확인용 예시 데이터 표시 */
export function SampleBadge() {
  return <span className="ml-2 inline-block rounded-sm bg-warn px-1.5 text-xs font-bold text-white align-middle">예시</span>;
}

/** 실제 사진이 오기 전 자리표시자 (가짜 사진 금지) */
export function PhotoPlaceholder({ label = "사진 준비 중", className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`flex aspect-[4/3] items-center justify-center bg-paper text-sm text-muted ${className}`}>{label}</div>
  );
}
