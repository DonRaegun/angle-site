"use client";

import Script from "next/script";
import { useRef, useState } from "react";
import { business } from "@/content/business";

/** 주소를 좌표로 바꿔 상호 이름표를 단 카카오맵을 그린다. 키에 등록한 도메인에서만 뜬다 */
export function KakaoMap() {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ lat: number; lng: number } | null>(null);
  const [failed, setFailed] = useState(false);

  function draw() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 카카오 SDK는 타입 정의가 없다
    const { maps } = (window as any).kakao;
    maps.load(() => {
      new maps.services.Geocoder().addressSearch(business.address, (found: { x: string; y: string }[], status: string) => {
        const el = box.current;
        if (!el) return;
        if (status !== maps.services.Status.OK) return setFailed(true);
        const lat = Number(found[0].y);
        const lng = Number(found[0].x);
        const center = new maps.LatLng(lat, lng);
        el.replaceChildren();
        // 휠 확대는 끈다: 페이지를 내리다 지도에 걸리지 않게
        const map = new maps.Map(el, { center, level: 3, scrollwheel: false });
        map.addControl(new maps.ZoomControl(), maps.ControlPosition.RIGHT);
        new maps.Marker({ map, position: center });
        new maps.CustomOverlay({
          map,
          position: center,
          yAnchor: 2.3,
          content: `<div class="rounded bg-navy px-3 py-1.5 text-[15px] font-bold whitespace-nowrap text-white shadow">${business.name}</div>`,
        });
        setAt({ lat, lng });
      });
    });
  }

  return (
    <>
      <p className="absolute inset-0 grid place-items-center px-6 text-center text-[15px] text-muted">
        {failed ? "지도·길찾기 버튼을 누르면 위치를 볼 수 있습니다." : "지도를 불러오는 중입니다. 잠시만 기다려 주세요."}
      </p>
      <div ref={box} role="region" aria-label={`${business.name} 위치 지도`} className="absolute! inset-0" />
      {at && (
        <a
          href={`https://map.kakao.com/link/to/${encodeURIComponent(business.name)},${at.lat},${at.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-3 right-3 z-10 flex min-h-11 items-center rounded bg-[#fee500] px-4 text-[15px] font-bold text-[#191919] shadow"
        >
          카카오맵 길찾기
        </a>
      )}
      <Script
        src={`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${business.kakaoJsKey}&libraries=services&autoload=false`}
        onReady={draw}
        onError={() => setFailed(true)}
      />
    </>
  );
}
