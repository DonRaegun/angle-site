// 자재 분류는 기획서 5.3의 초기 예시. 실제 품목·규격은 사업주 확인 후 입력 (Phase 2부터 관리자에서 편집).
export type MaterialItem = { id: string; name: string; spec: string; unit: string };
export type MaterialCategory = { id: string; name: string; items: MaterialItem[] };

const cat = (id: string, name: string): MaterialCategory => ({ id, name, items: [] });

export const materialCategories: MaterialCategory[] = [
  cat("post", "기둥"),
  cat("perforated", "조립식앵글 자재"),
  cat("crossbar", "가로 지지대"),
  cat("beam", "빔"),
  cat("shelf", "선반"),
  cat("plywood", "합판"),
  cat("steel-plate", "철판"),
  cat("bolt", "볼트 및 너트"),
  cat("brace", "보강대"),
  cat("connector", "연결 부품"),
  cat("foot", "받침 및 마감 부품"),
  cat("etc", "기타 부속품"),
];
