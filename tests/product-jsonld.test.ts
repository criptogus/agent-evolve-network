import assert from "node:assert";
import { test } from "node:test";
import { buildProductJsonLd } from "../src/lib/seo/product-jsonld.ts";

const base = {
  name: "Retail Shelf Auditor",
  description: "Audits shelves.",
  url: "https://superagentskill.com/marketplace/retail-shelf-auditor",
  author: "@gus",
};

test("free package gets a zero-price offer and no invented rating", () => {
  const ld = buildProductJsonLd({ ...base, priceCredits: 0, rating: 0, reviewCount: 0 });
  assert.deepStrictEqual(ld.offers, {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    url: base.url,
  });
  assert.strictEqual(ld.aggregateRating, undefined);
});

test("real reviews produce aggregateRating", () => {
  const ld = buildProductJsonLd({ ...base, priceCredits: 0, rating: 4.5, reviewCount: 3 });
  assert.deepStrictEqual(ld.aggregateRating, {
    "@type": "AggregateRating",
    ratingValue: 4.5,
    reviewCount: 3,
    bestRating: 5,
    worstRating: 1,
  });
});

test("credit-priced package gets no money price", () => {
  const ld = buildProductJsonLd({ ...base, priceCredits: 250, rating: 0, reviewCount: 0 });
  assert.strictEqual(ld.offers, undefined);
});

test("image is emitted as an array when given and omitted otherwise", () => {
  const img = "https://superagentskill.com/og-2026-07-31.jpg";
  const withImg = buildProductJsonLd({
    ...base,
    image: img,
    priceCredits: 0,
    rating: 0,
    reviewCount: 0,
  });
  assert.deepStrictEqual(withImg.image, [img]);
  const without = buildProductJsonLd({ ...base, priceCredits: 0, rating: 0, reviewCount: 0 });
  assert.strictEqual(without.image, undefined);
});
