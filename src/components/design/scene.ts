// 3D 그림의 도형 계산과 캔버스 그리기 (React 없음)
import { splitBays, drawingSize, project, ASSEMBLY_MAX } from "@/lib/design";

export type Dimensions = ReturnType<typeof drawingSize>;
type Point = [number, number, number];
type Axis = 0 | 1 | 2;
type RGB = readonly [number, number, number];

type Surface = {
  origin: Point;
  endU: Point;
  endV: Point;
  color: RGB;
  finish?: "slots" | "post" | "brace" | "ply" | "keyhole" | "holes" | "boltholes" | "earholes" | "grain" | "print";
  alongU?: boolean;
};

const steelPaint: Record<string, RGB> = {
  bluegray: [76, 107, 138],
  white: [245, 247, 249],
  zinc: [180, 186, 191],
};
const wood: RGB = [218, 190, 148];
const plywoodFace: RGB = [214, 182, 156];
// 선반판 그림색. 시트지는 사업주 쪽 실물 사진의 회갈색 오크(윗면은 1.12배로 밝게 그려진다). 고르지 않으면 합판색
export const boardPaint: Record<string, RGB> = { film: [166, 148, 135], black: [58, 60, 64] };
const rubber: RGB = [39, 46, 55];
const axes: Axis[] = [0, 1, 2];

function shade(color: RGB, factor: number): RGB {
  return [
    Math.min(255, Math.round(color[0] * factor)),
    Math.min(255, Math.round(color[1] * factor)),
    Math.min(255, Math.round(color[2] * factor)),
  ];
}

export function shelfLevels({ height, tiers }: Dimensions) {
  return Array.from({ length: tiers }, (_, i) =>
    tiers === 1 ? 0 : (height * 0.94 * i) / (tiers - 1),
  );
}

const boardTop = (board?: RGB) => (board === boardPaint.film ? "grain" : board === boardPaint.black ? "print" : undefined);

function addBox(
  faces: Surface[],
  low: Point,
  high: Point,
  material: RGB,
  perforation?: { normal: Axis; along: Axis; finish: "slots" | "post" | "keyhole" | "holes" | "boltholes" | "earholes" },
  plywood = false,
  top?: "grain" | "print", // 선반판 윗면: 시트지 나뭇결 / 코팅 합판 인쇄. 잘라낸 옆면은 일반 합판색
) {
  for (const normal of axes) {
    const [u, v] = axes.filter((axis) => axis !== normal);
    for (const positive of [false, true]) {
      const origin: Point = [...low];
      origin[normal] = positive ? high[normal] : low[normal];
      const endU: Point = [...origin];
      const endV: Point = [...origin];
      endU[u] = high[u];
      endV[v] = high[v];
      const factor = normal === 1 ? (positive ? 0.65 : 1.12) : normal === 0 ? 0.82 : 0.95;
      faces.push({
        origin, endU, endV,
        color: shade(top && normal !== 1 ? plywoodFace : material, factor),
        finish: perforation?.normal === normal ? perforation.finish : plywood && normal !== 1 ? "ply" : normal === 1 ? top : undefined,
        alongU: perforation?.along === u,
      });
    }
  }
}

// 무볼트앵글 (가게 제품 사진 기준): 백색 ㄱ자 타공 기둥, 선반마다 네 면을 두르는 백색 받침대, 그 안에 합판.
// 연결형은 중간 기둥을 함께 쓰고 연결대를 건다 (사업주 확인 2026-12-03). 부재 치수(38·55mm)는 사진을 보고 잡은 그림용 값
export function boltlessScene(size: Dimensions, board?: RGB) {
  const { width, depth, height, tiers, bays } = size;
  const spans = splitBays(width, bays, "boltless-angle");
  const xs = spans.reduce((all, span) => [...all, all[all.length - 1] + span], [0]);
  const bayWidth = Math.min(...spans); // 부재 크기는 가장 좁은 칸에 맞춘다
  const spacing = tiers === 1 ? height : shelfLevels(size)[1];
  const flange = Math.min(38, bayWidth * 0.2, depth * 0.2);
  const gauge = Math.min(2, flange / 4);
  const rim = Math.min(55, spacing * 0.4);
  const ply = Math.min(18, spacing * 0.2);
  const gap = Math.min(80, height * 0.05);
  const levels = Array.from({ length: tiers }, (_, i) => (tiers === 1 ? 0 : ((height - gap - rim - ply) * i) / (tiers - 1)));
  const steel: RGB = [247, 249, 251]; // 백색. 밝은 배경에서도 윤곽이 보이도록 순백은 피한다
  const faces: Surface[] = [];
  const box = addBox.bind(null, faces);

  for (let bay = 0; bay < bays; bay++) {
    const left = xs[bay];
    const right = xs[bay + 1];
    const last = bay === bays - 1; // 오른쪽 기둥과 깊이 받침대는 마지막 칸만 (나머지는 다음 칸 것을 함께 쓴다)

    for (const y of levels) {
      // 합판은 받침대 위에 얹혀 옆면(두께)이 보인다
      box([left, y, 0], [right, y + ply, depth], board ?? plywoodFace, undefined, true, boardTop(board));
      const under = y + ply;
      // 받침대가 기둥 바깥에서 걸리므로 결합 부위는 받침대가 기둥을 덮는다
      for (const z of [0, depth - gauge]) box([left, under, z], [right, under + rim, z + gauge], steel);
      for (const x of last ? [left, right - gauge] : [left]) box([x, under, gauge], [x + gauge, under + rim, depth - gauge], steel);
    }

    // 기둥은 받침대 바로 안쪽
    for (const [x, dx] of last ? [[left + gauge, 1], [right - gauge, -1]] : [[left + gauge, 1]]) {
      for (const [z, dz] of [[gauge, 1], [depth - gauge, -1]]) {
        box(
          [Math.min(x, x + dx * flange), 0, Math.min(z, z + dz * gauge)],
          [Math.max(x, x + dx * flange), height, Math.max(z, z + dz * gauge)],
          steel, { normal: 2, along: 1, finish: "keyhole" },
        );
        box(
          [Math.min(x, x + dx * gauge), 0, Math.min(z + dz * gauge, z + dz * flange)],
          [Math.max(x, x + dx * gauge), height, Math.max(z + dz * gauge, z + dz * flange)],
          steel, { normal: 0, along: 1, finish: "keyhole" },
        );
      }
    }
  }

  // joints: 받침대가 걸린 높이. 부품이 끼워져 있어 이 구간의 구멍은 보이지 않는다
  return { faces, spacing, tiers, ply, rim: ply + rim, joints: levels };
}

// 경량·중량랙 (사업주 제공 제품 사진 2026-12-07): 네 모서리에 백색 ㄱ자 기둥(면마다 구멍 2개씩), 기둥 밑에 받침판, 철판 선반.
// 경량랙 (사업주 확인): 앞에서 보면 口자 — 앞뒤 가로대는 맨 위·아래 단만, 기둥 사이에 앞면을 맞춰 들어가고
// 그 아래 안쪽으로 가로 빔이 있다. 옆에서 보면 目자 — 옆 받침대가 모든 단에 있어 가운데 단은 판만 끼운다. 기둥은 맨 위 판보다 조금 위로 나온다.
// 중량랙: 모든 단에 빔. 뒤 기둥은 아연(은색). 그림 코드는 사진 7장을 보고 GPT가 작성 (2026-12-07), 부재 치수는 그림용 값
export function rackScene(size: Dimensions, heavy: boolean) {
  const { width, depth, height, tiers, bays } = size;
  const spans = splitBays(width, bays, heavy ? "heavy-rack" : "light-rack");
  const edges = [0];
  for (const span of spans) edges.push(edges[edges.length - 1] + span);

  const nominalLevels = shelfLevels(size);
  const nominalSpacing = nominalLevels[1] ?? height;

  const flange = Math.min(heavy ? 60 : 44, Math.min(...spans) * 0.2, depth * 0.2); // 그림용 값: 기둥 날개 폭
  const gauge = Math.min(heavy ? 3 : 2, flange / 8); // 그림용 값: 기둥과 부재의 두께
  const ply = Math.min(heavy ? 3 : 2, nominalSpacing * 0.08); // 그림용 값: 철판 두께
  const rim = Math.min(heavy ? 100 : 60, nominalSpacing * 0.27); // 그림용 값: 맨 위·아래 단 앞뒤 가로(빔) 높이. 참고 사진상 중량랙이 더 높다
  const fold = Math.min(30, nominalSpacing * 0.1); // 그림용 값: 경량랙 중간 철판 접힘 높이 (참고 사진 기준 약 30mm)
  // 중간 단은 가로(빔) 없이 판 앞뒤 가장자리만 접는다 (사업주 확인 2026-12-07).
  // 중량랙 판 앞뒤 접힘은 측면·연결 참고 사진에서 기둥 폭(약 60mm)정도로 보인다
  const middleFold = heavy ? Math.min(60, nominalSpacing * 0.17) : fold;
  // 그림용 값: 중간 단 옆 받침 높이. 중량랙은 판 접힘보다 높아야 옆에서 받침대가 보인다
  const middleRail = heavy ? middleFold + Math.min(12, nominalSpacing * 0.03) : Math.min(26, nominalSpacing * 0.2);
  const bracketLeg = Math.min(20, flange * 0.6); // 그림용 값: 경량랙 받침대(ㄴ자)의 선반 쪽 날개 폭
  const middleInset = Math.min(6, flange / 4); // 그림용 값: 경량랙 중간 철판의 앞뒤 들여쓰기
  const foot = Math.min(heavy ? 22 : 18, height * 0.02); // 그림용 값: 바닥 고무 캡 높이 (참고 사진: 기둥보다 폭이 넓은 짙은 캡)
  const footOverhang = 4; // 그림용 값: 바닥 캡 돌출
  const floorGap = Math.min(heavy ? 12 : 16, height * 0.04); // 그림용 값: 하단 빔 밑 여유
  const topY = Math.min(heavy ? 12 : 19, height * 0.025); // 그림용 값: 상단 철판 위 기둥 돌출
  // 가로 연결대(빔) 끝의 걸이 귀: 몸통보다 아래로 더 길게 내려오고 구멍이 뚫린다 (참고 사진 2026-12-07). 크기는 그림용 값
  const earDrop = Math.min(rim * 0.35, floorGap * 0.8);
  const earWidth = Math.min(34, flange * 0.8);
  const addEars = (xa: number, xb: number, top: number, bottom: number, zOut: [number, number]) => {
    for (const [x, dir] of [[xa, 1], [xb - earWidth, -1]]) {
      box([x, top, zOut[0]], [x + earWidth, bottom, zOut[1]], white, { normal: 2, along: 1, finish: "earholes" });
      // 사진의 귀는 몸통과 이어지는 아래 모서리가 오목하게 파인다. 계단 모양 한 단으로 흐린다
      const stepX = dir === 1 ? x + earWidth : x - earWidth * 0.7;
      box([stepX, bottom - earDrop, zOut[0]], [stepX + earWidth * 0.7, bottom - earDrop * 0.45, zOut[1]], white);
    }
  };

  const bottomY = height - foot - floorGap - ply - rim;
  const spacing = tiers === 1 ? height : (bottomY - topY) / (tiers - 1);
  const levels = nominalLevels.map((_, i) => topY + i * spacing);

  // 실제 랙은 연한 회백색 도장이라 밝은 배경에서 흰색 그대로면 면이 구분되지 않는다 (참고 사진 2026-12-07)
  const white = shade(steelPaint.white, 0.92);
  const insetBeam = shade(white, 0.89);
  const footPaint = shade(rubber, 1.6);
  const faces: Surface[] = [];
  const box = addBox.bind(null, faces);
  const ends = [false, true];

  // 랙 기둥은 ㄷ자 (사업주 확인 2026-12-07): 옆면(웹)이 바깥, 앞뒤 날개가 선반 쪽으로 열린다.
  // 칸 경계는 양쪽 칸이 함께 쓰는 기둥 한 개로 그린다.
  const supports = edges.map((x, i) => {
    const first = i === 0;
    const last = i === bays;
    return {
      faceLo: first ? x : last ? x - flange : x - flange / 2,
      faceHi: first ? x + flange : last ? x : x + flange / 2,
    };
  });

  for (const { faceLo, faceHi } of supports) {
    for (const rear of ends) {
      const paint = heavy && rear ? steelPaint.zinc : white;
      const faceZ = rear ? depth - gauge : 0;
      const [sideZ0, sideZ1] = rear ? [depth - flange, depth - gauge] : [gauge, flange];

      box(
        [faceLo, 0, faceZ], [faceHi, height - foot, faceZ + gauge],
        // 랙 정면은 맨 위·아래 단을 고정하는 구멍만 있다 (사업주 확인 2026-12-07, 경량·중량 모두). 옆면은 전부 타공
        paint, { normal: 2, along: 1, finish: "boltholes" },
      );
      // ㄷ자: 정면이 등, 좌우 두 날개가 맞은편 기둥 쪽으로 열려 앞뒤 기둥의 열린 곳이 서로 마주 본다 (사업주 확인 2026-12-07)
      for (const [s0, s1] of [[faceLo, faceLo + gauge], [faceHi - gauge, faceHi]]) {
        box([s0, 0, sideZ0], [s1, height - foot, sideZ1], paint, { normal: 0, along: 1, finish: "holes" });
      }
      box(
        [Math.max(0, faceLo - footOverhang), height - foot, rear ? depth - flange - footOverhang : 0],
        [Math.min(width, faceHi + footOverhang), height, rear ? depth : flange + footOverhang],
        footPaint,
      );
    }
  }

  // 맨 위·아래 앞뒤 가로의 x 범위: 기둥 폭 가운데부터 (칸 안쪽 구멍에만 끼움).
  // 연결형: 가운데 기둥은 단독형에서 남은 바깥쪽 구멍에 옆 칸 가로를 끼운다 — 두 가로가 따로 보이게 틈을 둔다
  const mid = (s: (typeof supports)[number]) => (s.faceLo + s.faceHi) / 2;
  const lipSpan = (bay: number) => [
    mid(supports[bay]) + (bay > 0 ? gauge : 0),
    mid(supports[bay + 1]) - (bay < bays - 1 ? gauge : 0),
  ];

  for (const [i, y] of levels.entries()) {
    // 경량·중량랙 같은 구조 (참고 사진 2026-12-07): 맨 위·아래는 앞뒤 가로가 기둥 겉에 끼워져 앞에서 口자를 이루고,
    // 모든 단은 앞뒤 기둥을 잇는 ㄴ자 받침대 두 개 위에 접힌 판을 얹는다 (옆에서 目자). 중량랙은 받침대·판 테두리가 깊다
    const framed = i === 0 || i === levels.length - 1;
    const underside = y + ply;
    for (let bay = 0; bay < bays; bay++) {
      const x0 = supports[bay].faceHi;
      const x1 = supports[bay + 1].faceLo;
      // ㄴ자 받침대: 끝이 앞뒤 기둥의 열린 ㄷ자 안에 들어가고, 세운 면은 기둥 안쪽 날개 바로 안, 눕힌 날개 위에 판이 얹힌다
      const railHeight = framed ? rim : middleRail;
      // 중간 단 받침대는 세운 면이 판 위로 조금 더 올라온다 (참고 사진 2026-12-07). 높이는 그림용 값
      const railLift = framed ? 0 : Math.min(22, nominalSpacing * 0.07);
      for (const [a, dir] of [[x0, 1], [x1, -1]]) {
        const inside = a - dir * gauge; // 기둥 안쪽 날개의 안쪽 면
        const [v0, v1] = [Math.min(inside, inside - dir * gauge), Math.max(inside, inside - dir * gauge)];
        const [h0, h1] = [Math.min(inside - dir * gauge, a + dir * bracketLeg), Math.max(inside - dir * gauge, a + dir * bracketLeg)];
        box([v0, underside - railLift, gauge], [v1, underside + railHeight, depth - gauge], insetBeam);
        box([h0, underside, flange], [h1, underside + gauge, depth - flange], insetBeam);
      }
      if (framed) {
        // 앞뒤 테두리는 기둥 앞면 겉에 대어 끼운다. 기둥 정면 구멍은 좌우 2개씩인데 칸 안쪽 구멍에만 끼우므로
        // 테두리는 기둥 폭의 가운데에서 끝난다 (사업주 확인 2026-12-07)
        box([x0, y, 0], [x1, underside, depth], white);
        const [lip0, lip1] = lipSpan(bay);
        for (const [z0, z1] of [[-gauge, 0], [depth, depth + gauge]]) box([lip0, y, z0], [lip1, underside + rim, z1], white);
        addEars(lip0, lip1, y, underside + rim + earDrop, [-2 * gauge, -gauge]);
        addEars(lip0, lip1, y, underside + rim + earDrop, [depth + gauge, depth + 2 * gauge]);
        // 가로 아래쪽을 안으로 접은 날개 (ㄷ자 단면이라 앞에서 두툼해 보임). 기둥 사이에만
        for (const [z0, z1] of [[0, flange], [depth - flange, depth]]) box([x0, underside + rim - gauge, z0], [x1, underside + rim, z1], insetBeam);
      } else {
        box([x0, y - gauge, middleInset], [x1, underside - gauge, depth - middleInset], white);
        for (const z of [middleInset, depth - middleInset - gauge]) box([x0, underside - gauge, z], [x1, underside - gauge + middleFold, z + gauge], white);
      }
    }
  }

  // joints: 기둥 정면 구멍 줄의 높이. 맨 위·아래 단마다 경량랙은 위아래 2줄, 중량랙은 3줄 (사업주 확인 2026-12-07). 간격은 그림용 값
  const gapY = Math.min(heavy ? 14 : 11, (ply + rim) * (heavy ? 0.3 : 0.25)); // 구멍(반지름 4)끼리 붙지 않게
  const rows = heavy ? [-gapY, 0, gapY] : [-gapY, gapY];
  const joints = [levels[0], levels[levels.length - 1]].flatMap((y) => rows.map((d) => y + ply + rim / 2 + d));
  return { faces, spacing, tiers, ply, rim: ply + rim, joints };
}

export function assemblyScene(size: Dimensions, spec: string, color: string, board?: RGB) {
  const { width, depth, height, tiers, bays } = size;
  const xs = splitBays(width, bays, "assembly-angle").reduce((all, span) => [...all, all[all.length - 1] + span], [0]);
  const bayWidth = Math.min(...splitBays(width, bays, "assembly-angle")); // 부재 크기는 가장 좁은 칸에 맞춘다
  const spacing = tiers === 1 ? height : shelfLevels(size)[1];
  const flange = Math.min(spec === "420" ? 40 : 60, bayWidth * 0.23, depth * 0.23);
  const gauge = Math.min(2, flange / 4);
  const rim = Math.min(flange, spacing * 0.42);
  const ply = Math.min(18, spacing * 0.23);
  const shoe = Math.min(9, height * 0.025);
  // 맨 아래 선반 밑은 약간 띄운다 (사업주 확인). 100mm는 그림용 값
  const gap = Math.min(100, height * 0.08);
  const levels = shelfLevels(size).map((_, i) => (tiers === 1 ? 0 : ((height - gap - ply - rim) * i) / (tiers - 1)));
  const brace = Math.min(220, bayWidth * 0.38, depth * 0.45, spacing * 0.6) * (spec === "420" ? 0.78 : 1); // 가로대·기둥 밖으로 보이는 그림용 크기. 420은 앵글이 가늘어 삼각대도 작게
  const steel = Object.hasOwn(steelPaint, color) ? steelPaint[color] : steelPaint.bluegray;
  const faces: Surface[] = [];

  const box = addBox.bind(null, faces);

  for (let bay = 0; bay < bays; bay++) {
    const left = xs[bay];
    const right = xs[bay + 1];

    for (const y of levels) {
      box([left + gauge, y, gauge], [right - gauge, y + ply, depth - gauge], board ?? wood, undefined, true, boardTop(board));
      const top = y + ply;
      const bottom = top + rim;

      // 총 가로 3000 이하면 맨 위 가로 앵글은 한 번에 길게 간다 (첫 칸에서 전체를 그림)
      const onePiece = y === levels[0] && width <= ASSEMBLY_MAX;
      const end = onePiece ? width : right;
      for (const front of onePiece && bay > 0 ? [] : [true, false]) {
        // 한 번에 가는 맨 위 앵글은 중간 기둥 바깥에 대어 기둥을 가린다
        const out = onePiece && bays > 1 ? -gauge : gauge;
        const z = front ? out : depth - out;
        const inward = front ? 1 : -1;
        const lip = Math.min(flange, depth / 4);
        const zEdge = z + inward * gauge;
        const zLip = z + inward * lip;
        box(
          [left + gauge, top, Math.min(z, zEdge)],
          [end - gauge, bottom, Math.max(z, zEdge)],
          steel, { normal: 2, along: 0, finish: "slots" },
        );
        box(
          [left + gauge, top, Math.min(zEdge, zLip)],
          [end - gauge, top + gauge, Math.max(zEdge, zLip)],
          steel,
        );
      }

      for (const onLeft of [true, false]) {
        const x = onLeft ? left + gauge : right - gauge;
        const inward = onLeft ? 1 : -1;
        const xEdge = x + inward * gauge;
        const xLip = x + inward * flange;
        box(
          [Math.min(x, xEdge), top, 2 * gauge],
          [Math.max(x, xEdge), bottom, depth - 2 * gauge],
          steel, { normal: 0, along: 2, finish: "slots" },
        );
        box(
          [Math.min(xEdge, xLip), top, 2 * gauge],
          [Math.max(xEdge, xLip), top + gauge, depth - 2 * gauge],
          steel,
        );
      }
    }

    for (const onLeft of [true, false]) {
      const x = onLeft ? left : right;
      const dx = onLeft ? 1 : -1;
      for (const front of [true, false]) {
        const z = front ? 0 : depth;
        const dz = front ? 1 : -1;
        const xEdge = x + dx * gauge;
        const xEnd = x + dx * flange;
        const zEdge = z + dz * gauge;
        const zEnd = z + dz * flange;
        const xMin = Math.min(x, xEnd);
        const xMax = Math.max(x, xEnd);
        const zMin = Math.min(z, zEnd);
        const zMax = Math.max(z, zEnd);

        // 연결형 가운데 기둥은 함께 쓴다 (폭대 2개가 겹쳐 달림)
        if (onLeft || bay === bays - 1) {
          const underTop = onLeft && bay > 0 && width <= ASSEMBLY_MAX;
          const postTop = underTop ? levels[0] + ply : 0;
          box(
            [xMin, postTop, Math.min(z, zEdge)],
            [xMax, height - shoe, Math.max(z, zEdge)],
            steel, { normal: 2, along: 1, finish: "post" },
          );
          box(
            [Math.min(x, xEdge), postTop, Math.min(zEdge, zEnd)],
            [Math.max(x, xEdge), height - shoe, Math.max(zEdge, zEnd)],
            steel, { normal: 0, along: 1, finish: "post" },
          );
          box([xMin, height - shoe, zMin], [xMax, height, zMax], rubber);

        }

        // 삼각대(보강판)는 맨 위 모서리의 바깥면에 네 면 모두 (사업주 확인)
        const plateY = levels[0] + ply;
        const plate = (corner: Point, along: Point) =>
          faces.push({ origin: corner, endU: along, endV: [corner[0], plateY + brace, corner[2]], color: shade(steel, 0.8), finish: "brace" });
        const plateZ = z - dz * 0.3;
        plate([x, plateY, plateZ], [x + dx * brace, plateY, plateZ]);
        // 옆면은 선반 바깥 끝에만
        if (onLeft ? bay === 0 : bay === bays - 1) {
          const plateX = x - dx * 0.3;
          plate([plateX, plateY, z], [plateX, plateY, z + dz * brace]);
        }
      }
    }
  }

  return { faces, spacing, tiers, ply, rim, joints: [] as number[] };
}

export type PreviewBox = { x: number; y: number; width: number; height: number };

export function drawAssembly(
  canvas: HTMLCanvasElement,
  scene: ReturnType<typeof assemblyScene>,
  size: Dimensions,
  view: PreviewBox,
  yaw: number,
) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const cssWidth = canvas.clientWidth;
  const cssHeight = canvas.clientHeight;
  if (!cssWidth || !cssHeight) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5, 840 / cssWidth, 530 / cssHeight);
  const width = Math.max(1, Math.round(cssWidth * ratio));
  const height = Math.max(1, Math.round(cssHeight * ratio));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const image = context.createImageData(width, height);
  const rgba = image.data;
  const depth = new Float32Array(width * height);
  depth.fill(Infinity);

  const scale = Math.min(width / view.width, height / view.height);
  const offsetX = (width - view.width * scale) / 2 - view.x * scale;
  const offsetY = (height - view.height * scale) / 2 - view.y * scale;

  function screen([x, y, z]: Point) {
    const p = project(x - size.width / 2, y - size.height / 2, z - size.depth / 2, yaw);
    return { x: offsetX + scale * p.x, y: offsetY + scale * p.y, far: p.far };
  }

  for (const face of scene.faces) {
    const a = screen(face.origin);
    const b = screen(face.endU);
    const c = screen(face.endV);
    const ux = b.x - a.x;
    const uy = b.y - a.y;
    const vx = c.x - a.x;
    const vy = c.y - a.y;
    const determinant = ux * vy - uy * vx;
    if (Math.abs(determinant) < 0.001) continue;

    const d = { x: a.x + ux + vx, y: a.y + uy + vy };
    const edges = [[a, b], [b, d], [d, c], [c, a]];
    const startY = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y, d.y) - 0.5));
    const endY = Math.min(height - 1, Math.floor(Math.max(a.y, b.y, c.y, d.y) - 0.5));
    const du = vy / determinant;
    const dv = -uy / determinant;
    const farU = b.far - a.far;
    const farV = c.far - a.far;
    const stepFar = du * farU + dv * farV;
    const lengthU = Math.hypot(...face.endU.map((n, i) => n - face.origin[i]));
    const lengthV = Math.hypot(...face.endV.map((n, i) => n - face.origin[i]));
    const alongLength = face.alongU ? lengthU : lengthV;
    const acrossLength = face.alongU ? lengthV : lengthU;
    const slotRadius = Math.min(4.5, acrossLength * 0.22);
    const slotCount = Math.floor(alongLength / 50);
    const showSlots = (face.finish === "slots" || face.finish === "post") && slotRadius * scale >= 0.55;
    const showBolts = face.finish === "post" && scale * Math.min(6.5, acrossLength * 0.22) >= 0.65;
    const showKeyholes = face.finish === "keyhole" && 6.5 * scale >= 0.55;
    const showHoles = face.finish === "holes" && 5 * scale >= 0.55;
    const showBoltholes = (face.finish === "boltholes" || face.finish === "earholes") && 5 * scale >= 0.55;
    const hole = shade(face.color, 0.55);
    const boltRadius = Math.min(6.5, acrossLength * 0.22, scene.rim * 0.32);
    const edgeU = Math.min(0.09, 0.65 * Math.hypot(vx, vy) / Math.abs(determinant));
    const edgeV = Math.min(0.09, 0.65 * Math.hypot(ux, uy) / Math.abs(determinant));
    const outline = shade(face.color, 0.72);
    const layer = shade(face.color, 0.84);
    const bolt: RGB = [225, 232, 238];
    const boltRim: RGB = [88, 101, 113];
    const plyAlongU = face.endU[1] !== face.origin[1];

    for (let py = startY; py <= endY; py++) {
      const y = py + 0.5;
      let minX = Infinity;
      let maxX = -Infinity;
      for (const [p, q] of edges) {
        if (y < Math.min(p.y, q.y) || y >= Math.max(p.y, q.y)) continue;
        const x = p.x + ((y - p.y) * (q.x - p.x)) / (q.y - p.y);
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
      }

      const first = Math.max(0, Math.ceil(minX - 0.5));
      const last = Math.min(width - 1, Math.floor(maxX - 0.5));
      const x = first + 0.5 - a.x;
      const relY = y - a.y;
      let u = (x * vy - relY * vx) / determinant;
      let v = (ux * relY - uy * x) / determinant;
      let far = a.far + u * farU + v * farV;

      for (let px = first; px <= last; px++, u += du, v += dv, far += stepFar) {
        const pixel = py * width + px;
        if (far >= depth[pixel]) continue;

        let fill = face.color;
        if (face.finish === "brace") {
          const curve = Math.max(0, 1 - u) ** 1.15; // 빗변이 살짝 오목한 삼각형
          if (v > curve) continue;
          if (u < edgeU || v < edgeV || v > curve - edgeV) fill = outline;
        } else {
          if (u < edgeU || u > 1 - edgeU || v < edgeV || v > 1 - edgeV) fill = outline;
          // 결은 가로(u) 방향으로 흐르고 깊이(v) 방향으로 옅은 줄이 진다 (그림용 값)
          if (face.finish === "grain" && Math.sin(v * 41 + Math.sin(u * 7) * 0.9) + Math.sin(v * 97 + u * 3) > 1.25) fill = shade(face.color, 0.9);
          // 코팅 합판의 인쇄 글자를 흉내 낸 옅은 짧은 줄 (상표 글자는 그리지 않는다)
          if (face.finish === "print" && Math.floor(v * 14) % 3 === 1 && Math.sin(u * 190 + Math.floor(v * 14) * 2) > 0.3 && fill !== outline)
            fill = shade(face.color, 1.55);
          if (face.finish === "ply") {
            const through = plyAlongU ? u : v;
            if (Math.floor(through * 7) % 2 === 1) fill = layer;
          }
        }

        if (showKeyholes) {
          const along = (face.alongU ? u : v) * alongLength;
          const across = Math.abs((face.alongU ? v : u) - 0.5) * acrossLength;
          const step = along % 50; // 50mm 간격: 작은 원 구멍 아래에 큰 구멍
          const middle = Math.abs(step - 32);
          const big = middle <= 11 && across <= 6.5 - Math.max(0, middle - 5) * 0.4;
          const dot = (step - 12) * (step - 12) + across * across < 9;
          const holeTop = along - step + 9; // 이 칸의 구멍이 차지하는 구간: holeTop ~ holeTop + 34
          const joined = scene.joints.some((y) => holeTop < y + scene.rim && holeTop + 34 > y);
          if (!joined && along > 8 && along < alongLength - 8 && (big || dot)) fill = hole;
        }

        if (showBoltholes) {
          // 판 고정 구멍: 좌우 2열, joints 가 각 줄의 높이 (rackScene 참고. 크기는 그림용 값)
          const along = (face.alongU ? u : v) * alongLength;
          // 귀는 기둥 안쪽 구멍 열 위에 걸치므로 가운데 한 열 (기둥 구멍과 같은 높이)
          const offset = face.finish === "earholes" ? 0 : acrossLength * 0.25;
          const across = Math.abs((face.alongU ? v : u) - 0.5) * acrossLength - offset;
          // 정면 구멍은 옆면보다 크게 (사업주 요청 2026-12-07). 그림이 작아도 최소 1px
          const r = Math.max(Math.min(4, acrossLength * 0.14), 1 / scale);
          if (scene.joints.some((c) => (along - c) ** 2 + across ** 2 < r * r)) fill = hole;
        }

        if (showHoles) {
          // 랙 기둥 옆면: 가운데 한 줄로 내려오는 구멍 (사업주 확인 2026-12-07). 간격·크기는 그림용 값 (GPT 작성)
          const along = (face.alongU ? u : v) * alongLength;
          const across = (face.alongU ? v : u) * acrossLength;

          const pitch = 36; // 그림용 값: 세로 방향 구멍 간격 (측면 참고 사진 기준)
          const firstRow = 12; // 그림용 값: 기둥 위에서 첫 구멍 중심까지의 거리
          const radius = Math.min(4, acrossLength * 0.1); // 그림용 값: 구멍 가로 반폭 (실물 구멍은 웹 폭의 약 20%)
          const straightHalf = 2.5; // 그림용 값: 구멍 세로 직선부의 절반

          const row = firstRow + Math.round((along - firstRow) / pitch) * pitch;
          const dx = Math.abs(across - acrossLength / 2);
          const dy = Math.abs(along - row);

          // 실물은 네모(모서리만 둥근) 구멍
          if (row >= firstRow && row <= alongLength - 9 && dx <= radius && dy <= straightHalf + radius * 0.8) {
            fill = hole;
          }
        }

        if (showSlots || showBolts) {
          const along = (face.alongU ? u : v) * alongLength;
          const across = ((face.alongU ? v : u) - 0.5) * acrossLength;
          let head = false;

          if (showBolts) {
            const firstBolt = scene.ply + scene.rim * 0.5;
            const level = Math.round((along - firstBolt) / scene.spacing);
            const offset = along - firstBolt - level * scene.spacing;
            if (level >= 0 && level < scene.tiers) {
              const distance = offset * offset + across * across;
              if (distance < boltRadius * boltRadius) {
                head = true;
                fill = distance > boltRadius * boltRadius * 0.63 ? boltRim : bolt;
                far = far;
              }
            }
          }

          if (showSlots && !head) {
            const index = Math.floor(along / 50);
            if (index >= 0 && index < slotCount) {
              const end = Math.max(0, Math.abs(along - index * 50 - 25) - (15 - slotRadius));
              if (end * end + across * across < slotRadius * slotRadius) continue;
            }
          }
        }

        depth[pixel] = far;
        const channel = pixel * 4;
        rgba[channel] = fill[0];
        rgba[channel + 1] = fill[1];
        rgba[channel + 2] = fill[2];
        rgba[channel + 3] = 255;
      }
    }
  }
  context.putImageData(image, 0, 0);
}
