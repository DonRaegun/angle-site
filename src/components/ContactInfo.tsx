import { business, mapUrl } from "@/content/business";

/** 영업시간·연락처·주소·지도 링크 (메인·업체 소개 공용) */
export function ContactInfo() {
  const map = mapUrl();
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[8rem_1fr]">
      <dt className="font-bold">전화</dt>
      <dd>
        {business.phone ? (
          <a href={`tel:${business.phone}`} className="font-bold text-navy underline">
            {business.phoneDisplay}
          </a>
        ) : (
          business.phoneDisplay
        )}
        {business.shopPhone && (
          <>
            {" · 가게 "}
            <a href={`tel:${business.shopPhone}`} className="text-navy underline">
              {business.shopPhoneDisplay}
            </a>
          </>
        )}
      </dd>
      <dt className="font-bold">영업시간</dt>
      <dd>
        <ul>
          {business.hours.map((h) => (
            <li key={h.label}>
              {h.label} {h.value}
            </li>
          ))}
        </ul>
      </dd>
      <dt className="font-bold">주소</dt>
      <dd>
        {business.address} {business.addressDetail}
        {map && (
          <a
            href={map}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 inline-flex min-h-11 items-center text-navy underline"
          >
            지도·길찾기
          </a>
        )}
      </dd>
      <dt className="font-bold">출장 가능 지역</dt>
      <dd>{business.serviceArea}</dd>
    </dl>
  );
}
