import { business, siteUrl, TBD } from "@/content/business";

const known = (v: string) => (v && !v.includes(TBD) ? v : undefined);

/** LocalBusiness 구조화 데이터. 확인되지 않은 값은 넣지 않는다. */
export function LocalBusinessJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: known(business.name),
    url: siteUrl,
    telephone: known(business.phone),
    email: known(business.email),
    address: known(business.address)
      ? { "@type": "PostalAddress", streetAddress: business.address, addressCountry: "KR" }
      : undefined,
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
