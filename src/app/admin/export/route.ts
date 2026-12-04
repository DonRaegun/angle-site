import { allQuotes, isAdmin } from "@/lib/admin";
import { quotesCsv } from "@/lib/quoteCsv";

export async function GET() {
  if (!(await isAdmin())) return new Response("로그인이 필요합니다.", { status: 401 });
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  return new Response(quotesCsv(await allQuotes()), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="daehan-quotes-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
