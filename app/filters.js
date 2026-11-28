// Deal math, the deal check, and the list's search, filters and sorting.
// Pure functions on the deal data, so they run the same in the browser and
// in a test. No network, no DOM here.

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

// The deal check: an honest read of whether the cut is really a deal,
// from the discount alone. The per-deal note in data.js adds what the
// source said (a lowest price, a list-price was, a routine cut).
export function verdictFor(deal) {
  const pct = percentOff(deal);
  if (pct >= 60) return { label: "Best deal", tier: "best" };
  if (pct >= 45) return { label: "Strong deal", tier: "strong" };
  if (pct >= 30) return { label: "Good deal", tier: "good" };
  if (pct >= 15) return { label: "Fair deal", tier: "fair" };
  return { label: "Routine sale", tier: "routine" };
}

export function matchesQuery(deal, query) {
  const q = query.trim().toLowerCase();
  if (q === "") return true;
  return `${deal.title} ${deal.store} ${deal.category}`.toLowerCase().includes(q);
}

export function filterDeals(all, state) {
  return all.filter(
    (d) =>
      matchesQuery(d, state.q || "") &&
      (state.cat === "All" || !state.cat || d.category === state.cat) &&
      (state.store === "All" || !state.store || d.store === state.store) &&
      percentOff(d) >= (state.min || 0),
  );
}

const byDiscount = (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a);
const bySaving = (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a);
const byPrice = (a, b) => a.price - b.price || percentOff(b) - percentOff(a);
const byName = (a, b) => a.title.localeCompare(b.title);

export function sortDeals(list, sort) {
  const copy = [...list];
  if (sort === "saving") return copy.sort(bySaving);
  if (sort === "price") return copy.sort(byPrice);
  if (sort === "name") return copy.sort(byName);
  return copy.sort(byDiscount);
}

export function readState(hash) {
  const params = new URLSearchParams(hash.replace(/^#\/\?/, "").replace(/^#\//, ""));
  return {
    q: params.get("q") || "",
    cat: params.get("cat") || "All",
    store: params.get("store") || "All",
    min: Number(params.get("min") || 0),
    sort: params.get("sort") || "discount",
  };
}

export function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat && state.cat !== "All") params.set("cat", state.cat);
  if (state.store && state.store !== "All") params.set("store", state.store);
  if (state.min) params.set("min", String(state.min));
  if (state.sort && state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  return query ? `#/?${query}` : "#/";
}
