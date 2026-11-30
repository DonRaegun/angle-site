import { business, isTBD, mapUrl, orElse } from "@/content/business";

/** 영업시간·연락처·주소·지도 링크 (메인·업체 소개 공용). showPhone=false: 옆에 전화 상자가 따로 있을 때 */
export function ContactInfo({ showPhone = true }: { showPhone?: boolean }) {
  const map = mapUrl();
  const hoursKnown = business.hours.some((h) => !isTBD(h.value));
  const row = "grid gap-1 border-b border-line py-5 sm:grid-cols-[9rem_1fr] sm:gap-6";
  return (
    <dl className="border-t-2 border-navy">
      {showPhone && (
        <div className={row}>
          <dt className="font-bold">전화</dt>
          <dd>
            {business.phone ? (
              <a href={`tel:${business.phone}`} className="font-extrabold tabular-nums text-navy underline-offset-4 hover:underline">
                {business.phoneDisplay}
              </a>
            ) : (
              business.phoneDisplay
            )}
            {business.shopPhone && (
              <>
                {" · 가게 "}
                <a href={`tel:${business.shopPhone}`} className="tabular-nums text-navy underline">
                  {business.shopPhoneDisplay}
                </a>
              </>
            )}
          </dd>
        </div>
      )}
      {!showPhone && business.shopPhone && (
        <div className={row}>
          <dt className="font-bold">가게 전화</dt>
          <dd>
            <a href={`tel:${business.shopPhone}`} className="tabular-nums text-navy underline">
              {business.shopPhoneDisplay}
            </a>
          </dd>
        </div>
      )}
      {hoursKnown ? (
        <div className={row}>
          <dt className="font-bold">영업시간</dt>
          <dd>
            <ul>
              {business.hours.map((h) => (
                <li key={h.label} className="grid grid-cols-[7.5rem_1fr]">
                  <span className="text-muted">{h.label}</span>
                  {orElse(h.value, "전화 문의")}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ) : (
        <div className={row}>
          <dt className="font-bold">방문 안내</dt>
          <dd>방문 전에 전화로 상담 가능 여부를 확인해 주세요.</dd>
        </div>
      )}
      <div className={row}>
        <dt className="font-bold">주소</dt>
        <dd>
          {business.address} <span className="text-muted">{business.addressDetail}</span>
          {map && (
            <a
              href={map}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-3 inline-flex min-h-11 items-center font-bold text-navy underline"
            >
              지도·길찾기
            </a>
          )}
        </dd>
      </div>
      <div className={row}>
        <dt className="font-bold">출장 설치</dt>
        <dd>{orElse(business.serviceArea, "설치 지역과 작업 조건에 따라 상담해 드립니다.")}</dd>
      </div>
    </dl>
  );
}
