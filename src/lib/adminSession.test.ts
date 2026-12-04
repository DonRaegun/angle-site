import { expect, it } from "vitest";
import { makeToken, samePassword, SESSION_DAYS, validToken } from "./adminSession";

it("비밀번호: 같아야 하고 12자 미만 설정은 거절", () => {
  expect(samePassword("abcdefghijkl", "abcdefghijkl")).toBe(true);
  expect(samePassword("abcdefghijkx", "abcdefghijkl")).toBe(false);
  expect(samePassword("short", "short")).toBe(false);
  expect(samePassword("", "")).toBe(false);
});

it("로그인 쿠키: 위조·만료·다른 비밀은 거절", () => {
  const token = makeToken("s1", 0);
  expect(validToken(token, "s1", 1)).toBe(true);
  expect(validToken(token, "s2", 1)).toBe(false);
  expect(validToken(token, "s1", (SESSION_DAYS + 1) * 86_400_000)).toBe(false);
  expect(validToken(`9999999999999.${token.split(".")[1]}`, "s1", 1)).toBe(false);
  expect(validToken("", "s1")).toBe(false);
});
