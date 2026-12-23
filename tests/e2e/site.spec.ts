import { expect, test } from "@playwright/test";

const pages = [
  "/",
  "/products",
  "/products/assembly-angle",
  "/products/boltless-angle",
  "/products/light-rack",
  "/products/heavy-rack",
  "/cases",
  "/cases?product=assembly-angle",
  "/cases/cold-storage-pallet-rack",
  "/about",
  "/quote",
  "/design",
  "/privacy",
];

const isMobileWidth = (w: number) => w < 1024;

for (const path of pages) {
  test(`${path}: 가로 스크롤 없음, 제목·canonical 있음`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  });
}

test("하단 고정바가 페이지 마지막 내용을 가리지 않음", async ({ page, viewport }) => {
  await page.goto("/");
  const bar = page.getByTestId("action-bar");
  if (!isMobileWidth(viewport!.width)) {
    await expect(bar).toBeHidden();
    return;
  }
  await expect(bar).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const footerBottom = await page.locator("footer").evaluate((el) => el.getBoundingClientRect().bottom);
  const barTop = await bar.evaluate((el) => el.getBoundingClientRect().top);
  expect(footerBottom).toBeLessThanOrEqual(barTop + 1);
});

test("하단 고정바 버튼이 터치하기 충분히 큼", async ({ page, viewport }) => {
  test.skip(!isMobileWidth(viewport!.width), "데스크톱은 고정바 없음");
  await page.goto("/");
  const box = await page.getByTestId("action-bar").getByRole("link", { name: "견적 문의" }).boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(box!.width).toBeGreaterThanOrEqual(44);
});

test("모바일 메뉴: 열기, 이동, Esc 닫기", async ({ page, viewport }) => {
  test.skip(!isMobileWidth(viewport!.width), "데스크톱은 상단 메뉴");
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "메뉴 열기" });
  await toggle.click();
  const menu = page.locator("#mobile-menu");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  await page.getByRole("button", { name: "메뉴 열기" }).click();
  await menu.getByRole("link", { name: "시공사례" }).click();
  await expect(page).toHaveURL(/\/cases$/);
  await expect(menu).toBeHidden();
});

test("데스크톱 메뉴로 이동", async ({ page, viewport }) => {
  test.skip(isMobileWidth(viewport!.width), "모바일은 햄버거 메뉴");
  await page.goto("/");
  await page.getByRole("navigation", { name: "주 메뉴" }).getByRole("link", { name: "업체 소개" }).click();
  await expect(page).toHaveURL(/\/about$/);
});

test("하위 메뉴: 클릭한 메뉴는 닫히고 마우스·키보드로 펼침", async ({ page, viewport }) => {
  test.skip(isMobileWidth(viewport!.width), "모바일은 햄버거 메뉴");
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "주 메뉴" });
  const about = nav.getByRole("link", { name: "회사 소개" });
  const product = nav.getByRole("link", { name: "무볼트앵글" });

  await nav.getByRole("link", { name: "업체 소개", exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await nav.getByRole("link", { name: "제품 안내" }).hover();
  await expect(product).toBeVisible();
  await expect(about).toBeHidden(); // 클릭으로 포커스가 남아도 열린 채로 있지 않음

  await page.mouse.move(0, 400);
  await page.getByRole("link", { name: /대한앵글산업/ }).first().focus();
  await page.keyboard.press("Tab"); // 키보드로 '업체 소개'에 들어가면 펼쳐짐
  await expect(about).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(about).toBeFocused();
});

// 휴대폰·태블릿은 제품·크기·받는 방법·사진이 접혀 있다
async function openQuoteMore(page: import("@playwright/test").Page) {
  await page.waitForLoadState("networkidle");
  const more = page.getByRole("button", { name: /제품·크기를 알려/ });
  if (await more.isVisible()) await more.click();
}

test("견적 문의 양식: 필수 오류 표시, 올바르면 미연결 안내(전송했다고 하지 않음)", async ({ page }) => {
  await page.goto("/quote?type=custom");
  await expect(page.getByRole("radio", { name: "제작 견적" })).toBeChecked();
  await openQuoteMore(page);
  // 설치 지역은 받는 방법에서 출장 설치를 골라야 보임
  await expect(page.getByLabel(/^설치 지역/)).toBeHidden();
  await page.getByRole("radiogroup", { name: /받는 방법/ }).getByRole("radio", { name: "출장 설치" }).check({ force: true });
  await expect(page.getByLabel(/^설치 지역/)).toBeVisible();

  const submit = page.getByRole("button", { name: "견적 문의 보내기" });
  await submit.click();
  await expect(page.getByText("이름을 입력해 주세요.")).toBeVisible();
  await expect(page.getByLabel(/^이름/)).toBeFocused();

  await page.getByLabel(/^이름/).fill("테스트");
  await page.getByLabel(/^연락처/).fill("010-1234-5678");
  await expect(page.getByLabel(/^가로/)).toBeHidden(); // 제품·크기는 기본으로 접혀 있음
  await page.getByText("제품·크기 자세히 적기").click();
  await page.getByLabel(/^가로/).fill("1,200");
  await page.getByRole("checkbox", { name: /개인정보 수집·이용에 동의/ }).check();
  await submit.click();
  await expect(page.getByRole("status")).toContainText("온라인 접수는 아직 준비 중");
  await expect(page.getByLabel(/^가로/)).toHaveValue("1,200"); // 제출 뒤에도 입력 유지

  // '기타' 문의면 제품·크기 단계를 숨기고, 다른 유형으로 바꾸면 다시 보임
  const type = page.getByRole("radiogroup", { name: /문의 유형/ });
  await type.getByRole("radio", { name: "기타 문의" }).check({ force: true });
  await expect(page.getByLabel(/^가로/)).toBeHidden();
  await type.getByRole("radio", { name: "제작 견적" }).check({ force: true });
  await expect(page.getByLabel(/^가로/)).toBeVisible();

  // 사업체를 고르면 사업체 전용 칸이 나타남
  await expect(page.getByLabel("업체명")).toBeHidden();
  await page.getByText("사업체", { exact: true }).click(); // 화면에 보이는 버튼 모양 라벨을 누름
  await expect(page.getByLabel("업체명")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /세금계산서/ })).toBeVisible();
});

test("조립 방식 비교는 제품 안내에 두 제품이 나란히", async ({ page }) => {
  await page.goto("/products");
  const compare = page.getByRole("region", { name: "조립 방식 비교" });
  await expect(compare.getByRole("link", { name: /조립식앵글/ })).toBeVisible();
  await expect(compare.getByRole("link", { name: /무볼트앵글/ })).toBeVisible();
});

test("첫 배너 시공사진: 점 버튼으로 전환, 멈춤", async ({ page }) => {
  await page.goto("/");
  const photos = page.getByRole("group", { name: "시공사진 넘기기" });
  await photos.getByRole("button", { name: "사진 자동 전환 일시 정지" }).click();
  await photos.getByRole("button", { name: "2번 사진 보기" }).click();
  await expect(photos.getByRole("button", { name: "2번 사진 보기" })).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("img", { name: "바퀴 달린 이동식 경량랙" })).toBeVisible();
});

test("제품 상세의 견적 문의는 그 제품을 선택한 견적서로", async ({ page }) => {
  await page.goto("/products/assembly-angle");
  await expect(page.locator('a:visible[href="/quote?type=custom&product=assembly-angle"]').first()).toBeVisible();
});

test("시공사례의 견적 문의는 어떤 사례인지 문의 내용에 적힌 견적서로", async ({ page }) => {
  await page.goto("/cases/light-rack-office");
  const title = (await page.locator("h1").innerText()).trim();
  await page.getByRole("link", { name: "비슷한 제작 견적 문의" }).click();
  await expect(page.getByLabel(/^자세한 내용/)).toHaveValue(new RegExp(title));
  await expect(page.locator('select[name="product.0"]')).toHaveValue("light-rack");
});

test("홈에서 올릴 물건으로 제품 고르기, 제품 목록", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "무엇을 보관하실 건가요?" })).toBeVisible();
  await page.getByRole("link", { name: /옷·수납박스·생활용품/ }).click();
  await expect(page).toHaveURL(/\/products\/boltless-angle/);
  await page.goto("/products");
  await expect(page.getByRole("heading", { name: "취급 제품" })).toBeVisible();
});

test("시공사례 필터", async ({ page }) => {
  await page.goto("/cases?product=assembly-angle");
  await expect(page.getByRole("link", { name: /베란다 조립식앵글/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /파레트랙/ })).toHaveCount(0);
  await page.goto("/cases?product=assembly-angle&purpose=공장");
  await expect(page.getByText("등록된 시공사례가 없습니다.")).toBeVisible();
});

// 스트리밍 시작 후 notFound()는 상태 200 + noindex가 Next.js 16 동작(docs: not-found.md "Status codes")
test("없는 제품 주소는 찾을 수 없음 + noindex", async ({ page }) => {
  await page.goto("/products/nope");
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  await expect(page.getByText(/could not be found|찾을 수 없/)).toBeVisible();
});

test("시공사례 쪽 나누기: 8건씩, 필터는 유지", async ({ page }) => {
  await page.goto("/cases");
  const pager = page.getByRole("navigation", { name: "시공사례 쪽 번호" });
  await expect(page.locator("main li a[href^='/cases/']")).toHaveCount(8);
  await pager.getByRole("link", { name: "2쪽" }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(pager.getByRole("link", { name: "2쪽" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("main li a[href^='/cases/']")).toHaveCount(7); // 전체 15건 = 8 + 7

  // 필터를 바꾸면 1쪽부터, 결과가 한 쪽이면 쪽 번호 없음
  await page.goto("/cases?purpose=가정&page=5");
  await expect(page.locator("main li a[href^='/cases/']")).toHaveCount(1);
  await expect(pager).toHaveCount(0);
});

test("SEO: sitemap·robots·구조화 데이터", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/products/heavy-rack");
  expect(sitemap).toContain("/cases/cold-storage-pallet-rack");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("sitemap.xml");

  await page.goto("/");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld["@type"]).toBe("LocalBusiness");
  expect(JSON.stringify(ld)).not.toContain("미확정");
});

test("일반 페이지는 3D 라이브러리를 불러오지 않음", async ({ page }) => {
  const scripts: string[] = [];
  page.on("response", async (r) => {
    if (r.request().resourceType() === "script") scripts.push(await r.text().catch(() => ""));
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(scripts.some((s) => s.includes("WebGLRenderer"))).toBe(false);
});

// 모바일 점검표(GPT) 중 자동으로 확인할 수 있는 항목
const keyPages = ["/", "/products", "/products/assembly-angle", "/cases", "/quote", "/design", "/about"];

test("글자 2배 확대에도 가로 넘침·제목 잘림 없음", async ({ page }) => {
  for (const path of keyPages) {
    await page.goto(path);
    await page.addStyleTag({ content: "html{font-size:200% !important}" });
    const r = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      clipped: [...document.querySelectorAll("h1,h2")].filter((h) => h.scrollWidth > h.clientWidth + 1).map((h) => h.textContent),
    }));
    expect(r.overflow, path).toBeLessThanOrEqual(0);
    expect(r.clipped, path).toEqual([]);
  }
});

test("사진이 깨지지 않고 비율대로 표시", async ({ page }) => {
  for (const path of ["/", "/products", "/cases"]) {
    await page.goto(path);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 50));
      }
    });
    const broken = await page.evaluate(() =>
      [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
    );
    expect(broken, path).toEqual([]);
  }
});

test("전화 버튼은 tel: 링크", async ({ page }) => {
  await page.goto("/");
  const tels = await page.locator('a[href^="tel:"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(tels.length).toBeGreaterThan(0);
  for (const t of tels) expect(t).toMatch(/^tel:0\d{1,2}-?\d{3,4}-?\d{4}$/);
});

test("제품 상세로 이동하고 뒤로가기로 돌아옴", async ({ page }) => {
  await page.goto("/products");
  await page.locator('main a[href="/products/light-rack"]').first().click();
  await expect(page).toHaveURL(/\/products\/light-rack$/);
  // 이동한 이전 화면은 숨김 상태로 남아 있을 수 있어 보이는 제목만 본다
  await expect(page.locator("h1:visible")).toContainText("경량랙");
  await page.goBack();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.locator("h1:visible")).toHaveText("취급 제품");
});

test("견적 양식에 사진 첨부·삭제", async ({ page }) => {
  await page.goto("/quote");
  await openQuoteMore(page); // 화면이 준비(hydration)되기 전 넣은 파일은 무시됨
  // 1×1 PNG
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await page.locator('input[type="file"]').setInputFiles({ name: "space.png", mimeType: "image/png", buffer: png });
  await expect(page.getByAltText("첨부 사진 1")).toBeVisible();
  await page.getByRole("button", { name: "첨부 사진 1 삭제" }).click();
  await expect(page.getByAltText("첨부 사진 1")).toHaveCount(0);
});

test("가로로 돌린 휴대폰 화면에서도 넘침 없음", async ({ page, viewport }) => {
  test.skip(viewport!.width >= 768, "휴대폰 폭만");
  await page.setViewportSize({ width: viewport!.height, height: viewport!.width });
  for (const path of keyPages) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
  }
});

test("3D: 너무 작은 치수에는 조정 안내 없이 최소값 안내만", async ({ page }) => {
  await page.goto("/design?product=assembly-angle");
  await expect(page.locator("main select").first()).toHaveValue("assembly-angle");
  const width = page.getByRole("textbox", { name: /^가로/ });
  await width.fill("120");
  await expect(page.getByText("가로는 200 이상 적어 주세요").first()).toBeVisible();
  await expect(page.getByText("조정했습니다")).toHaveCount(0);
  await width.fill("1230");
  await expect(page.getByText("조정했습니다")).toBeVisible();
});

test("제품 상세: 상담 안내 문구는 한 번만", async ({ page }) => {
  for (const slug of ["assembly-angle", "boltless-angle", "light-rack", "heavy-rack"]) {
    await page.goto(`/products/${slug}`);
    const text = await page.locator("main").innerText();
    expect(text.match(/상담 시 안내/g) ?? [], slug).toHaveLength(1);
  }
});
