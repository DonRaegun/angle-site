import type { ProductSlug } from "@/content/products";

// 제품별 구조 설명 그림 — 실제 사진이 없을 때 자리표시자 대신 쓴다 (사진이 아니라 선 그림이므로 가짜 사진 금지 원칙과 맞음).
// viewBox 240×180 = 4:3. 앞 기둥은 진하게, 뒤 기둥·깊이선은 옅게.
const NAVY = "var(--color-navy)";
const DEPTH = { x: 22, y: -14 };

type Shape = { posts: number[]; shelves: number[]; top: number; bottom: number };
const shapes: Record<ProductSlug, Shape> = {
  "assembly-angle": { posts: [70, 170], shelves: [38, 78, 118, 154], top: 30, bottom: 160 },
  "boltless-angle": { posts: [70, 170], shelves: [40, 80, 120, 156], top: 34, bottom: 160 },
  "light-rack": { posts: [40, 120, 200], shelves: [40, 80, 120, 156], top: 30, bottom: 160 },
  "heavy-rack": { posts: [50, 190], shelves: [62, 110, 156], top: 30, bottom: 160 },
};

function range(from: number, to: number, step: number) {
  const out: number[] = [];
  for (let v = from; v <= to; v += step) out.push(v);
  return out;
}

export function ProductDrawing({ slug, className = "" }: { slug: ProductSlug; className?: string }) {
  const { posts, shelves, top, bottom } = shapes[slug];
  const first = posts[0];
  const last = posts[posts.length - 1];
  const heavy = slug === "heavy-rack";
  const rack = slug === "light-rack" || heavy;
  const beam = heavy ? 4 : 2.2;

  return (
    <figure className={`@container relative aspect-[4/3] w-full bg-steel-100 bg-blueprint ${className}`}>
      <svg viewBox="0 0 240 180" className="h-full w-full text-steel-600" fill="none" stroke="currentColor" aria-hidden="true">
        {/* 뒤쪽 기둥·선반과 깊이 연결선 */}
        <g strokeOpacity=".35" strokeWidth=".8">
          {posts.map((x) => (
            <line key={x} x1={x + DEPTH.x} y1={top + DEPTH.y} x2={x + DEPTH.x} y2={bottom + DEPTH.y} />
          ))}
          {shelves.map((y) => (
            <line key={y} x1={first + DEPTH.x} y1={y + DEPTH.y} x2={last + DEPTH.x} y2={y + DEPTH.y} />
          ))}
          {shelves.map((y) => (
            <line key={y} x1={last} y1={y} x2={last + DEPTH.x} y2={y + DEPTH.y} />
          ))}
          <line x1={first} y1={top} x2={first + DEPTH.x} y2={top + DEPTH.y} />
        </g>

        {/* 랙: 옆면 프레임 지그재그 보강 */}
        {rack && (
          <path
            d={range(top + 8, bottom - 8, 16)
              .map((y, i) => `${i ? "L" : "M"}${i % 2 ? last + DEPTH.x : last} ${i % 2 ? y + DEPTH.y : y}`)
              .join("")}
            strokeOpacity=".5"
            strokeWidth=".8"
          />
        )}

        {/* 중량랙: 선반 위 적재물 */}
        {heavy && (
          <g strokeOpacity=".55" strokeWidth=".8">
            {shelves.slice(0, 2).map((y) => (
              <g key={y}>
                <rect x={first + 12} y={y - 26} width={44} height={24} />
                <rect x={first + 62} y={y - 20} width={36} height={18} />
                <rect x={first + 104} y={y - 26} width={30} height={24} />
              </g>
            ))}
          </g>
        )}

        {/* 앞쪽 기둥과 선반(빔) */}
        <g stroke={NAVY}>
          {posts.map((x) => (
            <line key={x} x1={x} y1={top} x2={x} y2={bottom} strokeWidth={heavy ? 3.5 : 2.4} />
          ))}
          {shelves.map((y) => (
            <line key={y} x1={first} y1={y} x2={last} y2={y} strokeWidth={beam} />
          ))}
        </g>

        {/* 조립식앵글: 기둥의 타공 구멍 + 결합부 볼트 + 모서리 보강판 */}
        {slug === "assembly-angle" && (
          <g>
            {posts.map((x) =>
              range(top + 4, bottom - 2, 6).map((y) => (
                <circle key={`${x}-${y}`} cx={x + 4} cy={y} r=".9" strokeWidth=".5" />
              )),
            )}
            {posts.flatMap((x) =>
              shelves.map((y) => <circle key={`b${x}-${y}`} cx={x} cy={y} r="2" fill={NAVY} stroke="none" />),
            )}
            <path
              d={`M${first} ${shelves[0] + 10}L${first} ${shelves[0]}L${first + 10} ${shelves[0]}ZM${last} ${shelves[0] + 10}L${last} ${shelves[0]}L${last - 10} ${shelves[0]}Z`}
              fill={NAVY}
              fillOpacity=".25"
              stroke={NAVY}
              strokeWidth=".8"
            />
          </g>
        )}

        {/* 무볼트앵글: 기둥의 끼움 홈 + 선반판 두께 */}
        {slug === "boltless-angle" && (
          <g>
            {posts.map((x) =>
              range(top + 4, bottom - 6, 7).map((y) => (
                <rect key={`${x}-${y}`} x={x + 3} y={y} width="1.4" height="3.4" rx=".7" strokeWidth=".5" />
              )),
            )}
            {shelves.map((y) => (
              <rect key={y} x={first} y={y - 3} width={last - first} height="3" fill={NAVY} fillOpacity=".12" stroke="none" />
            ))}
          </g>
        )}

        {/* 랙: 기둥 받침 */}
        {rack && (
          <g stroke={NAVY} strokeWidth="1.6">
            {posts.map((x) => (
              <line key={x} x1={x - 4} y1={bottom} x2={x + 4} y2={bottom} />
            ))}
          </g>
        )}
      </svg>
      {/* 모바일 목록의 작은 썸네일에서는 그림을 가리므로 숨김 */}
      <figcaption className="absolute right-2 bottom-1.5 hidden text-[14px] text-steel-600 @[12rem]:block">설명용 그림</figcaption>
    </figure>
  );
}
