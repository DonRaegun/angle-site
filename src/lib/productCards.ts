import type { Product } from "../content/products";

// 제품 페이지의 사진 카드. 구역 이름은 모든 제품이 같고(규격 및 색상 / 부품 구성), 안의 소제목·카드만 제품마다 다르다.
export const ZONE_KEYS = ["spec", "parts"] as const;
export type ZoneKey = (typeof ZONE_KEYS)[number];
export const ZONE_TITLES: Record<ZoneKey, string> = { spec: "규격 및 색상", parts: "부품 구성" };

export const LIMITS = { groups: 8, items: 12, newPhotos: 12 };

/** 저장된 카드. 저장소에 올린 사진은 path, 사이트 안에 있던 기존 사진은 src. 사진이 없으면 둘 다 없다 */
export type StoredCard = { label: string; note: string; path?: string; src?: string; alt: string };
export type Zone<C> = { lead: string; groups: { title: string; items: C[] }[] };
export type StoredZones = Record<ZoneKey, Zone<StoredCard>>;

export const cardKey = (c: { path?: string; src?: string }) => c.path ?? c.src ?? "";
const empty = (): Zone<never> => ({ lead: "", groups: [] });

/** 코드에 적힌 사진 묶음을 구역 구조로 바꾼다 (관리 화면에서 고치기 전의 기본값) */
export function zonesFromCode(p: Product): StoredZones {
  const zone: Zone<StoredCard> = {
    lead: p.variantsNote ?? "",
    groups: (p.variantGroups ?? []).map((g) => ({ title: g.title, items: g.items.map((i) => ({ label: i.label, note: i.note ?? "", src: i.img.src, alt: i.img.alt })) })),
  };
  return p.variantsTitle === ZONE_TITLES.parts ? { spec: empty(), parts: zone } : { spec: zone, parts: empty() };
}

/** 관리 화면이 보내는 카드. 사진은 없음 / 기존 사진 유지(keep) / 새로 올린 사진(new, 파일 번호) */
export type CardInput = { label: string; note: string; photo: null | { keep: string } | { new: number } };
export type ZonesInput = Record<ZoneKey, Zone<CardInput>>;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** 브라우저가 보낸 값을 믿지 않고 모양과 길이를 확인한다. 이름이 빈 카드는 버린다 */
export function parseCards(raw: unknown, fileCount: number): { ok: true; value: ZonesInput } | { ok: false; error: string } {
  if (!isObj(raw)) return { ok: false, error: "저장할 내용을 읽지 못했어요." };
  const used = new Set<number>();
  const value = {} as ZonesInput;
  for (const key of ZONE_KEYS) {
    const z = raw[key];
    if (!isObj(z) || !Array.isArray(z.groups)) return { ok: false, error: "저장할 내용을 읽지 못했어요." };
    if (z.groups.length > LIMITS.groups) return { ok: false, error: `소제목은 구역마다 ${LIMITS.groups}개까지 만들 수 있어요.` };
    const groups: ZonesInput[ZoneKey]["groups"] = [];
    for (const g of z.groups) {
      if (!isObj(g) || !Array.isArray(g.items)) return { ok: false, error: "저장할 내용을 읽지 못했어요." };
      if (g.items.length > LIMITS.items) return { ok: false, error: `카드는 소제목마다 ${LIMITS.items}개까지 만들 수 있어요.` };
      const items: CardInput[] = [];
      for (const c of g.items) {
        if (!isObj(c)) return { ok: false, error: "저장할 내용을 읽지 못했어요." };
        const label = text(c.label, 30);
        const p = c.photo;
        if (!label) {
          if (isObj(p) && typeof p.new === "number") used.add(p.new); // 버리는 카드의 새 사진도 파일 번호는 쓴 것으로 센다
          continue;
        }
        let photo: CardInput["photo"] = null;
        if (isObj(p) && typeof p.keep === "string") photo = { keep: p.keep };
        else if (isObj(p) && typeof p.new === "number") {
          if (!Number.isInteger(p.new) || p.new < 0 || p.new >= fileCount || used.has(p.new)) return { ok: false, error: "사진 파일을 확인해 주세요." };
          used.add(p.new);
          photo = { new: p.new };
        }
        items.push({ label, note: text(c.note, 60), photo });
      }
      const title = text(g.title, 30);
      if (!title && items.length === 0) continue;
      if (!title) return { ok: false, error: "카드를 만든 소제목에는 이름을 적어 주세요." };
      groups.push({ title, items });
    }
    value[key] = { lead: text(z.lead, 200), groups };
  }
  return { ok: true, value };
}
