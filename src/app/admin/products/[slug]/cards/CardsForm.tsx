"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { LIMITS, ZONE_KEYS, ZONE_TITLES, type StoredZones, type ZoneKey } from "@/lib/productCards";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import { btnGhost, btnPrimary, card as box, field } from "../../../ui";
import { saveCards, type ProductPhotoState } from "../../actions";

// 카드 사진: 기존(keep, 서버가 알려 준 key와 주소) / 새로 고른 것(new) / 없음
type Photo = null | { kind: "keep"; key: string; url: string } | { kind: "new"; blob: Blob; url: string };
type Card = { id: number; label: string; note: string; photo: Photo };
type Group = { id: number; title: string; items: Card[] };
type ZoneState = { lead: string; groups: Group[] };

const CARD_SIDE = 900; // 카드는 작게 보이므로 줄여 올려 한 번에 여러 장도 저장되게
const MAX_BYTES = 3.5 * 1024 * 1024; // 서버 요청 한도(4MB) 안쪽
const small = "min-h-11 rounded-lg border px-3 font-bold disabled:opacity-40";

function move<T>(list: T[], i: number, d: -1 | 1) {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function CardsForm({ slug, initial, srcOf }: { slug: string; initial: StoredZones; srcOf: Record<string, string> }) {
  const [state, formAction, pending] = useActionState<ProductPhotoState, FormData>(saveCards.bind(null, slug), { status: "idle" });
  const [seq, setSeq] = useState(1000);
  const [error, setError] = useState("");
  const [zones, setZones] = useState<Record<ZoneKey, ZoneState>>(() => {
    let id = 0;
    const build = (k: ZoneKey): ZoneState => ({
      lead: initial[k].lead,
      groups: initial[k].groups.map((g) => ({
        id: id++,
        title: g.title,
        items: g.items.map((c) => {
          const key = c.path ?? c.src ?? "";
          return { id: id++, label: c.label, note: c.note, photo: key ? { kind: "keep" as const, key, url: srcOf[key] } : null };
        }),
      })),
    });
    return { spec: build("spec"), parts: build("parts") };
  });
  const newId = () => { setSeq(seq + 1); return seq; };
  const edit = (k: ZoneKey, fn: (z: ZoneState) => ZoneState) => setZones((all) => ({ ...all, [k]: fn(all[k]) }));
  const editGroup = (k: ZoneKey, gid: number, fn: (g: Group) => Group) => edit(k, (z) => ({ ...z, groups: z.groups.map((g) => (g.id === gid ? fn(g) : g)) }));
  const editCard = (k: ZoneKey, gid: number, cid: number, fn: (c: Card) => Card) => editGroup(k, gid, (g) => ({ ...g, items: g.items.map((c) => (c.id === cid ? fn(c) : c)) }));

  async function choose(k: ZoneKey, gid: number, cid: number, file: File | undefined) {
    if (!file) return;
    const blob = await shrinkPhoto(file, CARD_SIDE);
    if (!blob) return setError("읽지 못한 사진이에요. 사진 파일인지 확인해 주세요.");
    setError("");
    editCard(k, gid, cid, (c) => ({ ...c, photo: { kind: "new", blob, url: URL.createObjectURL(blob) } }));
  }

  function submit(fd: FormData) {
    const files: Blob[] = [];
    const data = Object.fromEntries(
      ZONE_KEYS.map((k) => [
        k,
        {
          lead: zones[k].lead,
          groups: zones[k].groups.map((g) => ({
            title: g.title,
            items: g.items.map((c) => ({ label: c.label, note: c.note, photo: c.photo?.kind === "keep" ? { keep: c.photo.key } : c.photo?.kind === "new" ? { new: files.push(c.photo.blob) - 1 } : null })),
          })),
        },
      ]),
    );
    if (files.length > LIMITS.newPhotos) return setError(`한 번에 저장할 수 있는 새 사진은 ${LIMITS.newPhotos}장까지예요. 저장한 뒤 이어서 추가해 주세요.`);
    if (files.reduce((n, b) => n + b.size, 0) > MAX_BYTES) return setError("새 사진이 너무 커요. 몇 장만 먼저 저장하고 나머지는 이어서 추가해 주세요.");
    setError("");
    fd.set("data", JSON.stringify(data));
    files.forEach((b, i) => fd.append("photos", b, `card-${i + 1}.webp`));
    formAction(fd);
  }

  return (
    <form action={submit} className="grid gap-5">
      {ZONE_KEYS.map((k) => (
        <section key={k} className={`${box} grid gap-4`} aria-label={ZONE_TITLES[k]}>
          <h2 className="text-[20px] font-extrabold">{ZONE_TITLES[k]}</h2>
          <label className="grid gap-1 font-bold">
            구역 설명 <span className="font-normal text-muted">(선택, 제목 아래에 한 줄로 나와요)</span>
            <input value={zones[k].lead} maxLength={200} onChange={(e) => edit(k, (z) => ({ ...z, lead: e.target.value }))} className={field} />
          </label>
          {zones[k].groups.length === 0 && <p className="text-muted">카드가 없으면 손님에게는 이 구역이 보이지 않아요.</p>}
          {zones[k].groups.map((g, gi) => (
            <div key={g.id} className="grid gap-3 rounded-lg border border-line p-3">
              <div className="flex flex-wrap items-center gap-2">
                <input value={g.title} maxLength={30} placeholder="소제목 (예: 620 규격)" aria-label="소제목" onChange={(e) => editGroup(k, g.id, (x) => ({ ...x, title: e.target.value }))} className={`${field} min-w-0 flex-1`} />
                <button type="button" disabled={gi === 0} onClick={() => edit(k, (z) => ({ ...z, groups: move(z.groups, gi, -1) }))} className={`${small} border-navy text-navy`} aria-label="소제목 위로">↑</button>
                <button type="button" disabled={gi === zones[k].groups.length - 1} onClick={() => edit(k, (z) => ({ ...z, groups: move(z.groups, gi, 1) }))} className={`${small} border-navy text-navy`} aria-label="소제목 아래로">↓</button>
                <button type="button" onClick={() => confirm("이 소제목과 안의 카드를 모두 지울까요?") && edit(k, (z) => ({ ...z, groups: z.groups.filter((x) => x.id !== g.id) }))} className={`${small} border-accent text-accent`}>소제목 지우기</button>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {g.items.map((c, ci) => (
                  <li key={c.id} className="grid gap-2 rounded-lg border border-line bg-white p-2">
                    {c.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.photo.url} alt={c.label || "카드 사진"} className="aspect-[4/3] w-full rounded object-cover" />
                    ) : (
                      <p className="grid aspect-[4/3] place-items-center rounded bg-steel-100 text-muted">사진 없음</p>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <label className={`${small} grid cursor-pointer place-items-center border-navy text-navy`}>
                        {c.photo ? "사진 바꾸기" : "사진 고르기"}
                        <input type="file" accept="image/*" className="sr-only" onChange={(e) => { void choose(k, g.id, c.id, e.target.files?.[0]); e.target.value = ""; }} />
                      </label>
                      <button type="button" disabled={!c.photo} onClick={() => editCard(k, g.id, c.id, (x) => ({ ...x, photo: null }))} className={`${small} border-accent text-accent`}>사진 빼기</button>
                    </div>
                    <input value={c.label} maxLength={30} placeholder="이름 (예: 청회색)" aria-label="카드 이름" onChange={(e) => editCard(k, g.id, c.id, (x) => ({ ...x, label: e.target.value }))} className={field} />
                    <input value={c.note} maxLength={60} placeholder="짧은 설명 (선택)" aria-label="카드 설명" onChange={(e) => editCard(k, g.id, c.id, (x) => ({ ...x, note: e.target.value }))} className={field} />
                    <div className="grid grid-cols-3 gap-2">
                      <button type="button" disabled={ci === 0} onClick={() => editGroup(k, g.id, (x) => ({ ...x, items: move(x.items, ci, -1) }))} className={`${small} border-navy text-navy`} aria-label="카드 앞으로">←</button>
                      <button type="button" disabled={ci === g.items.length - 1} onClick={() => editGroup(k, g.id, (x) => ({ ...x, items: move(x.items, ci, 1) }))} className={`${small} border-navy text-navy`} aria-label="카드 뒤로">→</button>
                      <button type="button" onClick={() => editGroup(k, g.id, (x) => ({ ...x, items: x.items.filter((y) => y.id !== c.id) }))} className={`${small} border-accent text-accent`}>카드 지우기</button>
                    </div>
                  </li>
                ))}
              </ul>
              {g.items.length < LIMITS.items && (
                <button type="button" onClick={() => { const id = newId(); editGroup(k, g.id, (x) => ({ ...x, items: [...x.items, { id, label: "", note: "", photo: null }] })); }} className={`${btnGhost} min-h-12 border-2 border-dashed bg-steel-50`}>＋ 카드 추가</button>
              )}
            </div>
          ))}
          {zones[k].groups.length < LIMITS.groups && (
            <button type="button" onClick={() => { const id = newId(); edit(k, (z) => ({ ...z, groups: [...z.groups, { id, title: "", items: [] }] })); }} className={`${btnGhost} border-2 border-dashed bg-steel-50`}>＋ 소제목 추가</button>
          )}
        </section>
      ))}
      <p className="text-muted">이름을 비운 카드는 저장할 때 빠집니다. 확인된 내용만 적어 주세요.</p>
      {(error || state.status === "error") && <p role="alert" className="font-bold text-accent">{error || (state.status === "error" ? state.message : "")}</p>}
      <button disabled={pending} className={btnPrimary}>{pending ? "저장 중…" : "저장하기"}</button>
      <Link href="/admin/products" className="inline-flex min-h-11 items-center justify-center text-muted underline">취소</Link>
    </form>
  );
}
