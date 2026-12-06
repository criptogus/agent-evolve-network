/**
 * schema.org Product JSON-LD for a marketplace package page.
 *
 * Google's product snippets need at least one of `offers`, `review` or
 * `aggregateRating`. Only real data goes in:
 * - `offers` is emitted for free packages (price "0"). Paid packages are priced
 *   in platform credits, which are not an ISO 4217 currency, so no money price
 *   is invented for them.
 * - `aggregateRating` is emitted only when the package has real reviews.
 * - `image` is required by Google's merchant listings. Packages have no
 *   uploaded images, so pages pass the site's share image.
 */
export interface ProductJsonLdInput {
  name: string;
  description: string;
  url: string;
  image?: string | null;
  author?: string | null;
  priceCredits?: number | null;
  rating: number;
  reviewCount: number;
}

export function buildProductJsonLd(input: ProductJsonLdInput): Record<string, unknown> {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description,
    url: input.url,
    ...(input.image ? { image: [input.image] } : {}),
    brand: { "@type": "Brand", name: input.author ?? "Super Agent Skill" },
  };

  if (input.priceCredits === 0) {
    data.offers = {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: input.url,
    };
  }

  if (input.reviewCount > 0 && input.rating > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: input.rating,
      reviewCount: input.reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return data;
}
