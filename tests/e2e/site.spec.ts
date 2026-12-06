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
  await page.getByRole("link", { name: /대한앵글/ }).first().focus();
  await page.keyboard.press("Tab"); // 키보드로 '업체 소개'에 들어가면 펼쳐짐
  await expect(about).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(about).toBeFocused();
});

test("견적 문의 양식: 필수 오류 표시, 올바르면 미연결 안내(전송했다고 하지 않음)", async ({ page }) => {
  await page.goto("/quote?type=install");
  await expect(page.getByRole("radio", { name: "출장 설치" }).first()).toBeChecked();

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
  await type.getByRole("radio", { name: "기타" }).check({ force: true });
  await expect(page.getByLabel(/^가로/)).toBeHidden();
  await type.getByRole("radio", { name: "맞춤 제작" }).check({ force: true });
  await expect(page.getByLabel(/^가로/)).toBeVisible();

  // 사업체를 고르면 사업체 전용 칸이 나타남
  await expect(page.getByLabel("업체명")).toBeHidden();
  await page.getByText("사업체", { exact: true }).click(); // 화면에 보이는 버튼 모양 라벨을 누름
  await expect(page.getByLabel("업체명")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /세금계산서/ })).toBeVisible();
});

test("메인 배너 슬라이드: 멈춤, 점 버튼으로 전환", async ({ page }) => {
  await page.goto("/");
  const carousel = page.getByRole("region", { name: "앵글 결합 방식 비교" });
  const current = (name: string) => carousel.getByRole("button", { name: `${name} 보기` });
  await carousel.getByRole("button", { name: "자동 전환 일시 정지" }).click();
  await expect(carousel.getByRole("button", { name: "자동 전환 재생" })).toBeVisible();
  await expect(current("무볼트앵글")).toHaveAttribute("aria-current", "true");

  await expect(carousel.getByRole("button", { name: /제품$/ })).toHaveCount(0); // 화살표 없음
  await current("조립식앵글").click();
  await expect(current("조립식앵글")).toHaveAttribute("aria-current", "true");
  await expect(carousel.getByRole("group", { name: /조립식앵글/ }).getByRole("link")).toBeVisible();

  await current("무볼트앵글").click();
  await expect(current("무볼트앵글")).toHaveAttribute("aria-current", "true");
  await expect(carousel.getByRole("group", { name: /무볼트앵글/ }).getByRole("link")).toBeVisible();
});

test("홈 용도별 찾기와 제품 비교표", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "어떤 곳에 쓰실 건가요?" })).toBeVisible();
  await page.goto("/products");
  await expect(page.getByRole("table", { name: "제품 4종 비교" })).toBeVisible();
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
