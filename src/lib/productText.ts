import { TBD } from "../content/business";

export type ProductText = { summary: string; features: string[]; sections: { title: string; body: string }[] };
export type ProductTextInput = { summary: string; features: string; titles: string[]; bodies: string[] };

export const MAX_FEATURES = 8;
export const MAX_SECTIONS = 12;

/** 관리 화면 입력을 제품 글 한 벌로. 내용을 비운 항목은 "[미확정]"으로 저장해, 사이트가 "상담 시 안내"로 보여 주게 한다 */
export function parseProductText(f: ProductTextInput): { ok: true; value: ProductText } | { ok: false; error: string } {
  const summary = f.summary.trim();
  if (!summary) return { ok: false, error: "한 줄 소개를 적어 주세요." };
  if (summary.length > 200) return { ok: false, error: "한 줄 소개는 200자까지 적을 수 있어요." };

  const features = f.features.split("\n").map((l) => l.trim()).filter(Boolean);
  if (features.length > MAX_FEATURES) return { ok: false, error: `특징은 ${MAX_FEATURES}줄까지 적을 수 있어요.` };
  if (features.some((l) => l.length > 80)) return { ok: false, error: "특징은 한 줄에 80자까지 적을 수 있어요." };

  const sections: ProductText["sections"] = [];
  for (const [i, raw] of f.titles.entries()) {
    const title = raw.trim();
    const body = (f.bodies[i] ?? "").trim();
    if (!title && !body) continue;
    if (!title) return { ok: false, error: "내용을 적은 항목에는 이름도 적어 주세요." };
    if (title.length > 30) return { ok: false, error: "항목 이름은 30자까지 적을 수 있어요." };
    if (body.length > 600) return { ok: false, error: `‘${title}’ 내용은 600자까지 적을 수 있어요.` };
    sections.push({ title, body: body || TBD });
  }
  if (sections.length > MAX_SECTIONS) return { ok: false, error: `항목은 ${MAX_SECTIONS}개까지 만들 수 있어요.` };
  return { ok: true, value: { summary, features, sections } };
}
