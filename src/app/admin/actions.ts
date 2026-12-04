"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteQuote, logIn, logOut, setStatus } from "@/lib/admin";

export async function login(formData: FormData) {
  const ok = await logIn(String(formData.get("password") ?? ""));
  if (!ok) await new Promise((r) => setTimeout(r, 1000));
  redirect(ok ? "/admin" : "/admin?wrong=1");
}

export async function logout() {
  await logOut();
  redirect("/admin");
}

export async function changeStatus(formData: FormData) {
  await setStatus(String(formData.get("no")), String(formData.get("status")));
  revalidatePath("/admin");
}

/** 문의를 열면 "안 읽음" → "답변 전". 그 밖의 상태는 그대로 둔다 */
export async function markRead(no: string) {
  await setStatus(no, "read", "new");
  revalidatePath("/admin");
}

export async function removeQuote(formData: FormData) {
  await deleteQuote(String(formData.get("no")));
  revalidatePath("/admin");
  redirect("/admin");
}
