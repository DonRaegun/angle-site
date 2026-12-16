/** 관리 화면 문의 검색: 이름·업체명은 글자로, 전화번호는 -와 빈칸을 빼고 숫자로 찾는다 */
export function matchesQuote(r: { name: string; company: string; phone: string }, q: string) {
  const word = q.trim().toLowerCase();
  if (!word) return true;
  if (/^[\d\s-]+$/.test(word)) return r.phone.replace(/\D/g, "").includes(word.replace(/\D/g, "") || "-");
  return `${r.name} ${r.company}`.toLowerCase().includes(word);
}
