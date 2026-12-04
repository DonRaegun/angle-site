import { expect, test } from "vitest";
import { age, views } from "./adminStatus";

test("묶음: 처리할 문의는 완료·취소만 뺀다", () => {
  const keys = (status: string) => views.filter((v) => v.has(status)).map((v) => v.key);
  expect(keys("new")).toEqual(["open", "new", "all"]);
  expect(keys("canceled")).toEqual(["closed", "all"]);
});

test("지난 날짜는 한국 날짜로 센다", () => {
  const at = "2026-12-03T14:59:00Z"; // 한국 12/3 23:59
  expect(age(at, Date.parse("2026-12-03T14:59:30Z"))).toBe("오늘 접수");
  expect(age(at, Date.parse("2026-12-03T15:01:00Z"))).toBe("1일 지남");
});
