export interface OrderLinks {
  zomato: string;
  swiggy: string;
  googleMaps: string;
}

const collapseWhitespace = (s: string) => s.replace(/\s+/g, ' ').trim();

/**
 * Build a human-friendly search phrase for external platforms.
 * Prefers "<restaurant> <location>" (more specific → higher hit rate),
 * falls back to "<dish> <location>" when restaurant is unknown.
 */
export const buildSearchQuery = (
  restaurantName: string | null | undefined,
  dishName: string,
  location: string,
): string => {
  const loc = (location ?? '').trim();
  const restaurant = (restaurantName ?? '').trim();
  const dish = (dishName ?? '').trim();
  const primary = restaurant.length > 0 ? restaurant : dish;
  return collapseWhitespace([primary, loc].filter(Boolean).join(' '));
};

/**
 * Build search URLs for each supported platform. Nothing is persisted —
 * links are derived at response time from video metadata.
 */
export const buildOrderLinks = (searchQuery: string): OrderLinks => {
  const q = encodeURIComponent(searchQuery);
  return {
    zomato: `https://www.zomato.com/search?q=${q}`,
    swiggy: `https://www.swiggy.com/search?query=${q}`,
    googleMaps: `https://www.google.com/maps/search/?api=1&query=${q}`,
  };
};
