// 공개 배포 전 검사: 미확정 자리표시자와 예시 데이터가 남아 있으면 실패한다.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const problems = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(name)) {
      readFileSync(p, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (line.includes("export const TBD")) return;
          if (/\[미확정\]|\bTBD\b|isSample: true/.test(line)) problems.push(`${p}:${i + 1}: ${line.trim()}`);
        });
    }
  }
}
walk("src/content");
if (problems.length) {
  console.error(`공개 배포 불가: 미확정/예시 데이터 ${problems.length}건\n` + problems.join("\n"));
  process.exit(1);
}
console.log("check:launch 통과");
