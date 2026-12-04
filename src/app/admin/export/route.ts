import { allQuotes, isAdmin } from "@/lib/admin";
import { quotesWorkbook } from "@/lib/quoteXlsx";

export async function GET() {
  if (!(await isAdmin())) return new Response("로그인이 필요합니다.", { status: 401 });
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  return new Response(await quotesWorkbook(await allQuotes()).xlsx.writeBuffer(), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="daehan-quotes-${today}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
