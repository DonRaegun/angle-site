"use client";

import { linkDanger } from "../ui";

/** 실수로 지우지 않게 한 번 더 묻는다 */
export function DeleteButton() {
  return (
    <button className={linkDanger} onClick={(e) => { if (!confirm("이 사례를 사이트에서 지울까요? 되돌릴 수 없어요.")) e.preventDefault(); }}>
      이 시공사례 삭제
    </button>
  );
}
