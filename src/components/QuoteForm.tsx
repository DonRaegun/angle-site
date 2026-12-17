"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { submitQuote, type QuoteState } from "@/app/quote/actions";
import { business } from "@/content/business";
import { assemblyAngle, products, boards } from "@/content/products";
import { CART_KEY, quoteHref, type Design } from "@/lib/design";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import { bizPlaces, customerTypes, elevators, formatPhone, homePlaces, inquiryTypes, layouts, MAX_ITEMS, receiveModes } from "@/lib/quote";

const MAX_PHOTOS = 5;
const initial: QuoteState = { status: "idle" };

const noSubscribe = () => () => {};
function cartPrefill(raw: string) {
  try {
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list) || list.length === 0) return null;
    const q = new URLSearchParams(quoteHref((list as Design[]).slice(0, MAX_ITEMS)).split("?")[1]);
    return Object.fromEntries(q);
  } catch {
    return null;
  }
}

/** 주소의 ?type=, ?product=, 치수 값(설계 도구)으로 첫 번째 제품 줄을 미리 채운다 */
export function QuoteFormFromParams() {
  const params = useSearchParams();
  const prefill: Record<string, string> = { inquiryType: params.get("type") ?? "" };
  for (let i = 0; i < MAX_ITEMS; i++) {
    for (const k of ["product", "layout", "bays", "width", "depth", "height", "tiers", "quantity", "angleSize", "color", "board"]) {
      // 번호 없는 ?product= 는 첫 번째 줄
      const v = params.get(`${k}.${i}`) ?? (i === 0 ? params.get(k) : null);
      if (v) prefill[`${k}.${i}`] = v;
    }
  }
  // 상단·하단의 '견적 문의'로 들어와도 3D에서 담은 선반이 따라오게 한다 (주소에 제품 값이 없을 때만)
  const cart = useSyncExternalStore(noSubscribe, () => sessionStorage.getItem(CART_KEY) ?? "", () => "");
  const fromCart = !Object.keys(prefill).some((k) => k.includes(".")) && prefill.inquiryType !== "other" ? cartPrefill(cart) : null;
  if (fromCart) Object.assign(prefill, fromCart);
  return <QuoteForm key={`${params.toString()}|${fromCart ? cart : ""}`} prefill={prefill} />;
}

export function QuoteForm({ prefill = {} }: { prefill?: Record<string, string> }) {
  const [state, action, pending] = useActionState(submitQuote, initial);
  const [photos, setPhotos] = useState<{ blob: Blob; url: string }[]>([]);
  const [photoNote, setPhotoNote] = useState("");
  // 제품 줄: 고유 번호 목록(지워도 다른 줄 입력값이 섞이지 않게 key로 사용). 칸 이름은 순서대로 width.0, width.1 …
  const [rows, setRows] = useState(() => {
    const last = Math.max(0, ...Object.keys(prefill).map((k) => Number(k.split(".")[1]) || 0));
    return Array.from({ length: last + 1 }, (_, i) => i);
  });
  const nextRow = useRef(rows.length);
  const formRef = useRef<HTMLFormElement>(null);
  const values: Record<string, string> = "values" in state ? state.values : prefill;
  const errors = state.status === "error" ? state.errors : {};
  const v = (k: string) => values[k] ?? "";
  const rowKey = /^(product|layout|bays|width|depth|height|tiers|quantity|angleSize|color|board)\.\d+$/;
  const itemsOpen =
    Object.keys(values).some((k) => rowKey.test(k) && values[k]) || Object.keys(errors).some((k) => rowKey.test(k));

  // 휴대폰에서는 '제품·크기·받는 방법·사진'을 한 줄로 접어 둔다(PC는 항상 펼침). 값이 있거나 오류가 있으면 펼친 채로
  const moreKeys = ["receiveMode", "region", "floor", "elevator"];
  const inMore = (k: string) => rowKey.test(k) || moreKeys.includes(k);
  const moreErrors = Object.keys(errors).some(inMore);
  const moreFilled = Object.keys(values).some((k) => inMore(k) && values[k]);
  const [moreChoice, setMoreChoice] = useState<boolean | null>(null);
  const moreOpen = moreErrors || (moreChoice ?? moreFilled);

  // 접수가 끝나면 설계 도구에 담아 둔 목록을 비운다
  useEffect(() => {
    if (state.status === "done") sessionStorage.removeItem(CART_KEY);
  }, [state]);

  // 오류가 나면 첫 번째 잘못된 칸으로 이동
  useEffect(() => {
    if (state.status !== "error") return;
    const el = formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]");
    // 라디오 묶음은 묶음에 표시되므로 안의 첫 칸으로
    (el?.matches("input, textarea") ? el : el?.querySelector<HTMLElement>("input"))?.focus();
  }, [state]);

  const addPhotos = async (files: File[]) => {
    const room = MAX_PHOTOS - photos.length;
    const picked = [...files].filter((f) => f.type.startsWith("image/")).slice(0, room);
    const shrunk = (await Promise.all(picked.map((f) => shrinkPhoto(f)))).filter((b): b is Blob => b !== null);
    setPhotoNote(shrunk.length < picked.length ? "일부 사진은 열 수 없는 형식이라 빠졌습니다. 다른 사진으로 올려 주세요." : "");
    setPhotos((p) => [...p, ...shrunk.map((blob) => ({ blob, url: URL.createObjectURL(blob) }))].slice(0, MAX_PHOTOS));
  };
  const removePhoto = (i: number) =>
    setPhotos((p) => {
      URL.revokeObjectURL(p[i].url);
      return p.filter((_, j) => j !== i);
    });

  const err = (f: string) =>
    errors[f] ? { "aria-invalid": true as const, "aria-describedby": `${f}-error` } : {};

  if (state.status === "done") return <QuoteDone requestNo={state.requestNo} />;

  // 사진은 입력칸이 아니라 화면 상태에 있으므로 보낼 때 덧붙인다
  const submit = (fd: FormData) => {
    photos.forEach((p, i) => fd.append("photos", p.blob, `photo-${i + 1}.webp`));
    action(fd);
  };

  return (
    <form ref={formRef} action={submit} noValidate className="group/form grid gap-8 lg:gap-10 [counter-reset:step]">
      {/* 스팸 봇용 숨김 칸 — 사람은 보지도 채우지도 않는다 */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          웹사이트 <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Fieldset title="연락처" note="견적 안내를 위해 연락드릴 번호를 알려 주세요.">
        <Choices name="customerType" legend="고객 구분" options={customerTypes} value={v("customerType") || "personal"} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={
              <>
                {/* 사업체를 고르면 '담당자 이름'으로 */}
                <span className="group-has-[input[name=customerType][value=business]:checked]/form:hidden">이름</span>
                <span className="hidden group-has-[input[name=customerType][value=business]:checked]/form:inline">담당자 이름</span>
              </>
            }
            required
            error={errors.name}
            id="name"
          >
            <input id="name" name="name" autoComplete="name" defaultValue={v("name")} className={input} {...err("name")} />
          </Field>
          <Field label="연락처" required error={errors.phone} id="phone">
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="010-0000-0000"
              defaultValue={formatPhone(v("phone"))}
              onInput={(e) => {
                const el = e.currentTarget;
                // 중간을 고칠 때는 커서가 끝으로 튀지 않게 그대로 둔다
                if (el.selectionStart === el.value.length) el.value = formatPhone(el.value);
              }}
              onBlur={(e) => (e.currentTarget.value = formatPhone(e.currentTarget.value))}
              className={input}
              {...err("phone")}
            />
          </Field>
        </div>
        {/* 사업체를 고른 경우에만 (CSS만으로) — 개인이면 서버도 이 값들을 무시 */}
        <div className="hidden gap-4 border-l-4 border-navy bg-paper p-4 group-has-[input[name=customerType][value=business]:checked]/form:grid sm:grid-cols-2">
          <Field label="업체명" hint="상호 또는 기관명" id="company">
            <input id="company" name="company" autoComplete="organization" defaultValue={v("company")} className={input} />
          </Field>
          <Field label="이메일" hint="견적서·세금계산서를 받을 주소" error={errors.email} id="email">
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              defaultValue={v("email")}
              className={input}
              {...err("email")}
            />
          </Field>
          <Field label="희망 납기" hint="예: 12월 20일까지, 이번 달 안" id="dueDate">
            <input id="dueDate" name="dueDate" defaultValue={v("dueDate")} className={input} />
          </Field>
          {/* 넓은 화면에서는 희망 납기 입력칸과 같은 줄 */}
          <label className="flex min-h-12 cursor-pointer items-center gap-3 font-bold sm:self-end">
            <input type="checkbox" name="taxInvoice" defaultChecked={v("taxInvoice") === "on"} className="size-5 accent-navy" />
            세금계산서 발행이 필요합니다
          </label>
        </div>
      </Fieldset>

      <Fieldset title="문의 내용">
        <Choices
          name="inquiryType"
          legend="문의 유형"
          required
          options={inquiryTypes}
          value={v("inquiryType")}
          error={errors.inquiryType}
        />
        {/* 설치 장소: 개인은 집 안 공간, 사업체는 사업장 종류 */}
        <div className="group-has-[input[name=customerType][value=business]:checked]/form:hidden">
          <Choices name="place" groupId="place-home" legend="설치 장소" options={homePlaces} value={v("place")} />
        </div>
        <div className="hidden group-has-[input[name=customerType][value=business]:checked]/form:block">
          <Choices name="place" groupId="place-biz" legend="설치 장소" options={bizPlaces} value={v("place")} />
        </div>
        <Field label="자세한 내용 (선택)" hint="보관할 물건, 원하는 단 간격 등 자유롭게 적어 주세요" id="message">
          <textarea
            id="message"
            name="message"
            rows={4}
            maxLength={2000}
            defaultValue={v("message")}
            placeholder={"예) 베란다에 백색 조립식앵글 선반\n가로 1200 × 깊이 450 × 높이 1800mm, 4단, 2세트\n아래 칸은 높게, 위는 낮게 해 주세요"}
            className={`${input} py-3 placeholder:leading-relaxed`}
          />
        </Field>
      </Fieldset>

      <div className="lg:hidden">
        <button
          type="button"
          aria-expanded={moreOpen}
          aria-controls="quote-more"
          onClick={() => setMoreChoice(!moreOpen)}
          className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 border border-navy px-4 text-left font-bold text-navy"
        >
          <span>
            제품·크기를 알려 주시면 견적이 빨라요 <span className="font-normal text-muted">(선택)</span>
          </span>
          <span aria-hidden="true" className={`transition-transform ${moreOpen ? "rotate-180" : ""}`}>
            ▾
          </span>
        </button>
        {!moreOpen && <p className="mt-2 text-base text-muted">제품·크기, 받는 방법, 사진은 비워 두셔도 전화로 상담해 드립니다.</p>}
      </div>

      <div id="quote-more" className={`grid gap-8 lg:gap-10 ${moreOpen ? "" : "max-lg:hidden"}`}>
      {/* 문의 유형이 '기타'면 제품·크기 단계를 숨긴다 (서버도 이때 크기를 무시) */}
      <Fieldset
        title="제품·크기"
        className="group-has-[input[name=inquiryType][value=other]:checked]/form:hidden"
        note="제품을 정하지 못하셨으면 비워 두셔도 됩니다. 치수를 알려 주시면 바로 견적을 안내해 드립니다."
      >
        {/* 칸이 많아 보이면 부담되므로 기본은 접어 둔다. 값·오류가 있거나 제품 페이지에서 왔으면 펼친 채로 */}
        <details open={itemsOpen} className="group/details">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between border border-navy px-4 font-bold text-navy [&::-webkit-details-marker]:hidden">
            제품·크기 자세히 적기
            <span aria-hidden="true" className="transition-transform group-open/details:rotate-180">
              ▾
            </span>
          </summary>
          <div className="mt-4 grid gap-4">
            <details className="bg-paper px-4 py-3 text-base">
              <summary className="flex min-h-11 cursor-pointer items-center font-bold text-navy">치수 재는 법 보기</summary>
              <dl className="mt-3 grid grid-cols-[3rem_1fr] gap-x-3 gap-y-1.5">
                <dt className="font-bold">가로</dt>
                <dd className="text-muted">설치할 공간의 너비</dd>
                <dt className="font-bold">깊이</dt>
                <dd className="text-muted">물건을 올리는 데 필요한 폭 (벽에서 앞쪽까지)</dd>
                <dt className="font-bold">높이</dt>
                <dd className="text-muted">원하는 선반 전체 높이</dd>
                <dt className="font-bold">단수</dt>
                <dd className="text-muted">필요한 선반 개수</dd>
                <dt className="font-bold">칸</dt>
                <dd className="text-muted">선반과 선반 사이 공간. 4단이면 3칸입니다 (단수와 다름)</dd>
              </dl>
              <p className="mt-2 text-muted">단위는 mm로 적어 주세요. 대략적인 크기도 괜찮습니다.</p>
            </details>
        <ol className="grid gap-4">
          {rows.map((id, i) => (
            <li key={id} className="group/row grid gap-4 border border-line bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="font-extrabold">{rows.length > 1 ? `${i + 1}번 제품` : "원하는 제품"}</p>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setRows((r) => r.filter((x) => x !== id))}
                    className="min-h-11 px-2 text-base font-bold text-muted underline hover:text-accent"
                  >
                    {i + 1}번 삭제
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="제품 종류" hint="정하지 못하셨으면 그대로 두세요" id={`product.${i}`}>
                  <select id={`product.${i}`} name={`product.${i}`} defaultValue={v(`product.${i}`)} className={input}>
                    <option value="">미정</option>
                    {products.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Choices name={`layout.${i}`} legend="구성" hint="여러 개를 옆으로 이어 붙이면 연결형" options={layouts} value={v(`layout.${i}`)} />
              </div>
              {/* 조립식앵글을 고른 줄에만 보임 (CSS만으로) */}
              <div className="hidden gap-4 border-l-4 border-navy bg-paper p-3 group-has-[option[value=assembly-angle]:checked]/row:grid sm:grid-cols-2">
                <Choices
                  name={`angleSize.${i}`}
                  legend="앵글 규격"
                  hint="길이가 아니라 앵글 크기 규격"
                  options={[...assemblyAngle.sizes.map((x) => ({ value: x, label: x })), { value: "", label: "미정" }]}
                  value={v(`angleSize.${i}`)}
                />
                <Choices
                  name={`color.${i}`}
                  legend="색상"
                  hint="아연은 620 규격만 있습니다"
                  options={[...assemblyAngle.colors.map((c) => ({ value: c.value, label: c.label })), { value: "", label: "미정" }]}
                  value={v(`color.${i}`)}
                  error={errors[`color.${i}`]}
                />
              </div>
              {/* 무볼트·조립식을 고른 줄에만: 선반에 까는 판 */}
              <div className="hidden border-l-4 border-navy bg-paper p-3 group-has-[option[value=assembly-angle]:checked]/row:block group-has-[option[value=boltless-angle]:checked]/row:block">
                <Choices
                  name={`board.${i}`}
                  legend="선반판"
                  options={[...boards, { value: "", label: "미정" }]}
                  value={v(`board.${i}`)}
                />
              </div>
              {/* 무볼트앵글을 고른 줄에만: 가로·깊이는 정해진 규격이라는 안내 */}
              <p className="hidden border-l-4 border-navy bg-paper p-3 text-[15px] group-has-[option[value=boltless-angle]:checked]/row:block">
                무볼트앵글은 가로·깊이를 100mm 단위 규격에서 고르고, 높이는 단별로 조절합니다. 적어 주신 크기에 맞는 규격으로 안내해
                드립니다.
              </p>
              <p className="hidden border-l-4 border-navy bg-paper p-3 text-[15px] group-has-[option[value=light-rack]:checked]/row:block group-has-[option[value=heavy-rack]:checked]/row:block">
                경량랙·중량랙은 가로·깊이·높이를 규격에서 고릅니다. 적어 주신 크기에 맞는 규격으로 안내해 드립니다.
              </p>
              {/* 연결형을 고른 줄에만 보임 (CSS만으로) */}
              <div className="hidden group-has-[input[value=connected]:checked]/row:grid gap-2 border-l-4 border-navy bg-paper p-3 sm:grid-cols-[10rem_1fr] sm:items-end sm:gap-4">
                <Field label="연결 개수" unit="개" error={errors[`bays.${i}`]} id={`bays.${i}`}>
                  <input id={`bays.${i}`} name={`bays.${i}`} inputMode="numeric" defaultValue={v(`bays.${i}`)} className={input} {...err(`bays.${i}`)} />
                </Field>
                <p className="text-[15px] text-muted sm:pb-3">연결형은 가로에 이어 붙인 전체 길이를 적어 주세요.</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(
                  [
                    ["width", "가로", "mm"],
                    ["depth", "깊이", "mm"],
                    ["height", "높이", "mm"],
                    ["tiers", "단수", "단"],
                    ["quantity", "수량", "개"],
                  ] as const
                ).map(([k, label, unit]) => (
                  <Field key={k} label={label} unit={unit} error={errors[`${k}.${i}`]} id={`${k}.${i}`}>
                    <input
                      id={`${k}.${i}`}
                      name={`${k}.${i}`}
                      inputMode="numeric"
                      defaultValue={v(`${k}.${i}`)}
                      className={input}
                      {...err(`${k}.${i}`)}
                    />
                  </Field>
                ))}
              </div>
            </li>
          ))}
        </ol>
        {rows.length < MAX_ITEMS && (
          <button
            type="button"
            onClick={() => setRows((r) => [...r, nextRow.current++])}
            className="flex min-h-12 items-center justify-center gap-2 border-2 border-dashed border-steel-300 font-bold text-navy hover:border-navy"
          >
            <span aria-hidden="true">+</span> 다른 제품·크기 추가
          </button>
        )}
          </div>
        </details>
      </Fieldset>

      <Fieldset title="받는 방법" note="출장 설치비는 지역·층수·작업 조건에 맞춰 견적에 함께 안내해 드립니다.">
        <Choices name="receiveMode" legend="받는 방법" hideLegend options={receiveModes} value={v("receiveMode")} />
        {/* 출장 설치를 고른 경우에만: 설치 지역과 운반에 필요한 층수·엘리베이터 */}
        <div className="hidden gap-4 border-l-4 border-navy bg-paper p-4 group-has-[input[name=receiveMode][value=install]:checked]/form:grid sm:grid-cols-[10rem_1fr] sm:items-end">
          <div className="sm:col-span-2">
            <Field label="설치 지역" hint="동네까지만 적어 주세요 (예: 대덕구 오정동)" id="region">
              <input id="region" name="region" defaultValue={v("region")} className={input} />
            </Field>
          </div>
          <Field label="설치 층수" hint="예: 3층, 지하 1층" id="floor">
            <input id="floor" name="floor" defaultValue={v("floor")} className={input} />
          </Field>
          <Choices name="elevator" legend="엘리베이터" hideLegend options={elevators} value={v("elevator")} />
        </div>
      </Fieldset>

      <Fieldset title="사진" note="설치할 곳이나 원하는 모양 사진이 있으면 상담이 빠릅니다.">
        <div>
          <p className="mb-2 font-bold">
            사진 <span className="font-normal text-muted">(최대 {MAX_PHOTOS}장)</span>
          </p>
          <ul className="grid grid-cols-5 gap-2">
            {photos.map((p, i) => (
              <li key={p.url} className="relative aspect-square">
                {/* eslint-disable-next-line @next/next/no-img-element -- 업로드 전 미리보기(blob URL) */}
                <img src={p.url} alt={`첨부 사진 ${i + 1}`} className="h-full w-full border border-line object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  aria-label={`첨부 사진 ${i + 1} 삭제`}
                  className="absolute top-1 right-1 grid size-8 place-items-center rounded-full bg-ink/80 text-white"
                >
                  ✕
                </button>
              </li>
            ))}
            {photos.length < MAX_PHOTOS && (
              <li className="aspect-square">
                <label className="flex h-full cursor-pointer flex-col items-center justify-center gap-1 border-2 border-dashed border-line text-muted hover:border-navy hover:text-navy focus-within:border-navy">
                  <span aria-hidden="true" className="text-2xl leading-none">
                    +
                  </span>
                  <span className="text-[15px] font-bold">사진 추가</span>
                  {/* name 없음: 사진은 서버 저장소가 연결되면 따로 올린다 */}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      // 칸을 비우기 전에 파일 목록을 복사 (줄이는 작업이 비동기라서)
                      addPhotos([...(e.target.files ?? [])]);
                      e.target.value = "";
                    }}
                  />
                </label>
              </li>
            )}
          </ul>
          {photoNote && <p className="mt-2 text-[15px] font-bold text-accent">{photoNote}</p>}
        </div>
      </Fieldset>
      </div>

      <div className="grid gap-5 border-t-2 border-navy pt-8">
        <div className="bg-paper p-5 text-base">
          <p className="font-bold">개인정보 수집·이용 안내</p>
          <p className="mt-1 text-muted">
            견적 상담과 연락에만 쓰며, 보유 기간은{" "}
            <Link href="/privacy" className="text-navy underline">
              개인정보처리방침
            </Link>
            에 따릅니다.
          </p>
          <details className="mt-1">
            <summary className="flex min-h-11 cursor-pointer items-center font-bold text-navy">수집 항목·동의 안내 보기</summary>
            <dl className="grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-1.5 text-muted">
              <dt className="font-bold text-ink">수집 항목</dt>
              <dd>이름, 연락처, 업체명·이메일, 설치 장소·지역·층수, 제품·치수, 희망 납기, 문의 내용, 첨부 사진</dd>
              <dt className="font-bold text-ink">동의 안내</dt>
              <dd>동의하지 않으셔도 되지만, 이 경우 온라인 문의는 접수할 수 없습니다. 전화로 문의해 주세요.</dd>
            </dl>
          </details>
        </div>
        <div>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
            <input
              type="checkbox"
              name="consent"
              defaultChecked={v("consent") === "on"}
              className="size-5 accent-navy"
              {...err("consent")}
            />
            개인정보 수집·이용에 동의합니다 <span className="text-accent">(필수)</span>
          </label>
          <ErrorText id="consent" error={errors.consent} />
        </div>

        {state.status === "not_connected" && (
          <div role="status" className="border-l-4 border-warn bg-[#fff7ed] p-5">
            <p className="font-bold">입력 내용은 확인됐지만, 온라인 접수는 아직 준비 중입니다</p>
            <p className="mt-1 text-base text-muted">
              문의가 전송되지 않았습니다. 번거로우시겠지만 전화로 문의해 주세요.{" "}
              {business.phone && (
                <a href={`tel:${business.phone}`} className="font-bold whitespace-nowrap text-navy underline">
                  {business.phoneDisplay}
                </a>
              )}
            </p>
          </div>
        )}
        {state.status === "error" && (
          <p role="alert" className="font-bold text-accent">
            {state.message ?? "입력 내용을 확인해 주세요."}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="flex min-h-14 items-center justify-center rounded bg-accent text-lg font-bold text-white hover:bg-accent-dark disabled:opacity-60"
        >
          {pending ? "보내는 중…" : "견적 문의 보내기"}
        </button>
      </div>
    </form>
  );
}

const input =
  "block min-h-12 w-full rounded-[2px] border border-steel-300 bg-white px-3 text-base text-ink placeholder:text-steel-300 focus:border-navy focus:outline-2 focus:outline-navy/30 aria-[invalid=true]:border-accent";

// 단계 번호는 CSS 카운터 — 숨긴 단계는 세지 않아 번호가 건너뛰지 않는다
function Fieldset({ title, note, className = "", children }: { title: string; note?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <fieldset className={`grid gap-5 [counter-increment:step] ${className}`}>
      <legend className="mb-1 flex items-baseline gap-3">
        <span
          aria-hidden="true"
          className="font-extrabold tabular-nums text-steel-300 before:content-[counter(step,decimal-leading-zero)]"
        />
        <span className="text-[22px] font-extrabold">{title}</span>
      </legend>
      {note && <p className="-mt-2 text-base text-muted">{note}</p>}
      {children}
    </fieldset>
  );
}

function Field({
  id,
  label,
  required,
  hint,
  unit,
  error,
  children,
}: {
  id: string;
  label: ReactNode;
  required?: boolean;
  hint?: string;
  unit?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-bold">
        {label}
        {required && <span className="ml-1 text-accent">(필수)</span>}
        {unit && <span className="ml-1 font-normal text-muted">({unit})</span>}
      </label>
      {hint && <p className="mb-1.5 text-[15px] text-muted">{hint}</p>}
      {children}
      <ErrorText id={id} error={error} />
    </div>
  );
}

function ErrorText({ id, error }: { id: string; error?: string }) {
  return error ? (
    <p id={`${id}-error`} className="mt-1.5 text-[15px] font-bold text-accent">
      {error}
    </p>
  ) : null;
}

/** 버튼처럼 보이는 라디오 묶음 */
function Choices({
  name,
  groupId = name,
  legend,
  options,
  value,
  required,
  hint,
  error,
  hideLegend,
}: {
  name: string;
  /** 같은 name을 두 묶음이 나눠 쓸 때 id가 겹치지 않게 */
  groupId?: string;
  legend: string;
  options: readonly { value: string; label: string }[];
  value: string;
  required?: boolean;
  hint?: string;
  error?: string;
  hideLegend?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={`${groupId}-label`}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${groupId}-error` : undefined}
    >
      <p id={`${groupId}-label`} className={hideLegend ? "sr-only" : "mb-1.5 font-bold"}>
        {legend}
        {required && <span className="ml-1 text-accent">(필수)</span>}
      </p>
      {hint && <p className="mb-1.5 text-[15px] text-muted">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value || "none"} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o.value}
              defaultChecked={value === o.value}
              className="peer sr-only"
            />
            <span className="flex min-h-11 items-center rounded-[2px] border border-steel-300 px-4 font-bold text-ink peer-checked:border-navy peer-checked:bg-navy peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy hover:border-navy">
              {o.label}
            </span>
          </label>
        ))}
      </div>
      <ErrorText id={groupId} error={error} />
    </div>
  );
}

/** 접수 완료 화면 */
function QuoteDone({ requestNo }: { requestNo: string }) {
  return (
    <div role="status" className="border-t-4 border-navy bg-paper p-6 sm:p-8">
      <p className="text-2xl font-extrabold">견적 문의가 접수되었습니다</p>
      {requestNo !== "-" && (
        <p className="mt-3 text-lg">
          접수번호 <span className="font-extrabold tabular-nums text-navy">{requestNo}</span>
        </p>
      )}
      <p className="mt-3 text-muted">
        확인 후 남겨 주신 연락처로 연락드리겠습니다. 급하시면 전화 주세요.{" "}
        {business.phone && (
          <a href={`tel:${business.phone}`} className="font-bold whitespace-nowrap text-navy underline">
            {business.phoneDisplay}
          </a>
        )}
      </p>
      {/* 새로 고침해서 빈 양식으로 */}
      <a href="/quote" className="mt-6 inline-flex min-h-12 items-center rounded border border-navy px-5 font-bold text-navy hover:bg-white">
        다른 문의 작성하기
      </a>
    </div>
  );
}
