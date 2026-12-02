import { defineConfig, devices } from "@playwright/test";

// 화면 구간 기준(docs/UI_UX.md 3장). shortcut: Chromium만 사용 — iOS Safari·삼성 인터넷은 Phase 6 실기기 테스트로 확인.
const sizes = [
  { name: "m320", width: 320, height: 568, mobile: true },
  { name: "m360", width: 360, height: 780, mobile: true },
  { name: "m375", width: 375, height: 667, mobile: true },
  { name: "m390", width: 390, height: 844, mobile: true },
  { name: "m412", width: 412, height: 915, mobile: true },
  { name: "t768", width: 768, height: 1024, mobile: true },
  { name: "d1024", width: 1024, height: 768, mobile: false },
  { name: "d1440", width: 1440, height: 900, mobile: false },
];

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `npx next start -p ${PORT}`,
    port: PORT,
    reuseExistingServer: true,
    // 테스트가 실제 Supabase·메일로 접수를 보내지 않게, .env.local에 키가 있어도 비워 둔다 (견적 양식은 "준비 중" 경로로 검사)
    env: { SUPABASE_URL: "", SUPABASE_SERVICE_ROLE_KEY: "", RESEND_API_KEY: "", QUOTE_NOTIFY_EMAIL: "" },
  },
  projects: sizes.map((s) => ({
    name: s.name,
    use: {
      ...devices["Desktop Chrome"],
      viewport: { width: s.width, height: s.height },
      isMobile: s.mobile,
      hasTouch: s.mobile,
    },
  })),
});
