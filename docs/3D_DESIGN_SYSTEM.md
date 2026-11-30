# 3D 맞춤 설계 시스템

> 현재 모든 제품 구조는 **임시 모델**이다. 실제 제품 사진·규격·조립 방식을 받으면 `product_specs.rules`와 제품별 조립 함수만 교체한다.

## 1. 데이터 흐름 (단일 진실 원천)

```
DesignInput(고객 입력, JSON)
   │  validate(design, rules)  → ValidationResult (오류/경고 목록)
   ▼
assemble(design, rules)        → Part[]  (부품 종류·치수·위치·자재키)
   ├─> three/Renderer(Part[])  → 3D 화면
   └─> bom(Part[], rules)      → BomLine[] (자재·규격·수량)
```

- `validate`, `assemble`, `bom`은 모두 `src/domain/`의 **순수 함수** → Vitest로 검증
- 렌더러는 계산을 하지 않고 `Part[]`를 그리기만 한다 → 3D와 자재 목록이 어긋날 수 없음
- 저장 단위는 `DesignInput` + 사용한 `spec_version_id` (규칙이 바뀌어도 과거 설계 재현 가능)

## 2. 설계 데이터 (초안)

```ts
type DesignInput = {
  productType: 'perforated' | 'boltless' | 'light_rack' | 'heavy_rack';
  specVersionId: string;
  widthMm: number; depthMm: number; heightMm: number;
  levels: { yMm: number; enabled: boolean }[];   // 바닥 기준 선반 높이, enabled=false 는 '선반 제거'
  frameColor: string; shelfMaterial: string;
  quantity: number;
  layout: { mode: 'single' | 'connected'; bays: number; side: 'left' | 'right' };
  braces: { back: boolean; side: boolean };      // 규칙이 허용할 때만 의미
  accessories: { key: string; qty: number }[];
};
```
하단/상단 공간 확보, 중간 선반 제거(세탁기·냉장고 수납 등)는 별도 옵션이 아니라 `levels`의 위치와 `enabled`로 표현 → 모델 단순화.

## 3. 부품 모델

```ts
type Part = {
  kind: 'post' | 'beam' | 'shelf' | 'brace' | 'connector' | 'foot' | 'fastener';
  materialKey: string;          // materials.part_kind 와 연결
  lengthMm?: number; sizeMm?: [number, number, number];
  position: [number, number, number]; rotationY?: number;
  bay: number;
};
```

## 4. 제품별 규칙 스키마 (`product_specs.rules`)

```jsonc
{
  "dims": { "width": {"min":0,"max":0,"step":0,"presets":[]}, "depth": {...}, "height": {...} },
  "levels": { "min":0, "max":0, "pitchMm":0, "minGapMm":0, "firstMinMm":0, "allowDisable": false },
  "colors": [], "shelfMaterials": [],
  "layout": { "connected": false, "maxBays": 1 },
  "braces": { "allowed": false, "requiredAboveHeightMm": null },
  "accessories": [],
  "partsMap": { "post": "<materialKey>", "beam": "...", "shelf": "..." },
  "fasteners": null      // 체결 규칙 미제공 시 null → BOM에 '규칙 미제공' 표시
}
```
값이 `0`/`null`인 항목은 **미확정**. 미확정 규칙으로는 설계 화면에 "임시 규격" 배너를 띄운다.

## 5. 제품별 구조 구분 (임시, 실제 확인 필요)

| 요소 | 조립식앵글 | 무볼트앵글 | 경량랙 | 중량랙 |
|---|---|---|---|---|
| 기둥 단면 | ㄱ자 앵글 | ㄱ자(끼움 홈) | 사각/ㄷ자 기둥 프레임 | 대형 ㄷ자 기둥 프레임 |
| 타공 | 원형/장공 연속 타공 | 끼움용 홈 | 빔 걸이 홈 | 빔 걸이 홈 |
| 가로 지지 | 앵글을 볼트로 체결 | 선반 프레임을 끼워 고정 | 빔 끼움 | 빔 끼움 + 안전핀 |
| 체결 | 볼트·너트 | 무볼트 끼움 | 끼움 | 끼움 + 핀 |
| 선반 지지 | 가로 앵글 위 선반 | 선반 프레임 위 판 | 빔 위 선반/합판 | 빔 위 합판·철판 |
| 연결형 | 앵글 공유 | 기둥 공유 | 연결형 = 프레임 1개 추가 | 동일 |
| 보강 | X 보강대 | 제품에 따라 | 후면 보강 | 수평·대각 보강 |

표의 각 칸은 일반적인 형태를 기준으로 한 **가정**이며 OWNER_QUESTIONS.md Q-S 항목으로 확인한다. 확인 전에는 고객 화면에 구조 설명으로 쓰지 않는다.

## 6. 검증 규칙 (`validate`)
모두 제품 규칙 데이터에서 읽음:
- 치수 범위·조절 단위(step), 지원 조합(presets 지정 시 그 값만)
- 선반 수 min/max, 선반 위치 중복, 최소 간격, 피치 정렬, 첫 단 최소 높이
- 선반 제거 허용 여부, 연결형 허용·최대 연결 수
- 보강 필수 조건(예: 일정 높이 이상), 필수 부품 누락(assemble 결과 검사)
- 결과는 `error`(견적 요청 불가 아님 — "업체 확인 필요"로 접수 가능) / `warning`
- 화면 고정 문구: "이 설계는 상담을 위한 참고 자료입니다. 제작 가능 여부와 적재 하중은 업체 확인 후 안내드립니다."

> [제안] 검증 오류가 있어도 견적 문의는 "업체 확인 필요" 표시와 함께 접수 허용. 고객이 원하는 형태를 막는 것보다 상담으로 넘기는 편이 영업에 유리. (원문 "위험한 구성을 허용하지 않는다"는 **제작 확정을 허용하지 않는 것**으로 해석 — 승인 필요)

## 7. 렌더링·성능 (모바일 우선)
- `/design` 페이지에서만 `next/dynamic`으로 three 로딩, 일반 페이지 번들에 포함 금지(빌드 검사)
- `frameloop="demand"`(변경 시에만 렌더), `dpr={[1, 1.5]}`, 그림자 없음, 조명 2개
- 같은 부품은 `InstancedMesh`, 타공은 지오메트리 대신 반복 텍스처(alpha)로 표현
- 카메라: OrbitControls(한 손가락 회전, 두 손가락 확대·이동), 프리셋 정면/측면/상단/사시도, 초기화
- 치수선·선반 높이 라벨: 토글 가능, 라벨은 HTML 오버레이
- 이미지 저장: 캔버스 PNG + 사양 요약 텍스트를 합성해 다운로드
- WebGL 미지원/실패: `ErrorBoundary`로 2D 정면 도식(SVG, 같은 Part[] 사용) + 입력·문의는 그대로

## 8. 구현 순서
1. 무볼트앵글 임시 규칙 + assemble/validate/bom + 단위 테스트 (Phase 3)
2. 뷰어·카메라·치수·모바일 조작 (Phase 3)
3. 설계 저장(버전) → 견적 문의 첨부 (Phase 3~4)
4. 조립식앵글 → 경량랙 → 중량랙, 연결형·보강 (Phase 4)
