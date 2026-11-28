// HTML for each page, built from the deal data. Every value is escaped
// before it goes into the page, so a deal's own text can never break the
// markup. The list shows the filters and the cards; a card shows everything
// the brief asks for at a glance: product, store, sale price, usual price,
// discount, store link, when the price was checked, and the deal check.

import { percentOff, saved, verdictFor } from "./filters.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) +
  " UTC";

function verdictBadge(deal) {
  const v = verdictFor(deal);
  return `<span class="verdict verdict-${v.tier}">${v.label}</span>`;
}

function storeLink(deal) {
  return `<a class="go" href="${escape(deal.url)}" target="_blank" rel="noopener">View at ${escape(deal.store)} &rarr;</a>`;
}

export function dealCard(deal) {
  return `<article class="card">
  <h2><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h2>
  <p class="meta"><span class="store">${escape(deal.store)}</span> &middot; ${escape(deal.category)}</p>
  <p class="price"><strong>${usd(deal.price)}</strong> <s>${usd(deal.was)}</s> <span class="off">${percentOff(deal)}% off</span></p>
  <p class="save">You save ${usd(saved(deal))}</p>
  <p class="check">${verdictBadge(deal)}</p>
  <p class="note">${escape(deal.note)}</p>
  <p class="checked">Price checked ${day(deal.checked)}</p>
  <p>${storeLink(deal)}</p>
</article>`;
}

export function filterBar(state, categories, stores, total, shown) {
  const catChips = ["All", ...categories]
    .map(
      (c) =>
        `<button type="button" class="chip${state.cat === c ? " on" : ""}" data-cat="${escape(c)}">${escape(c)}</button>`,
    )
    .join("");
  const storeOptions = ["All", ...stores]
    .map((s) => `<option${state.store === s ? " selected" : ""}>${escape(s)}</option>`)
    .join("");
  const minOptions = [0, 25, 40, 50]
    .map(
      (m) =>
        `<option value="${m}"${state.min === m ? " selected" : ""}>${m === 0 ? "Any discount" : m + "% off or more"}</option>`,
    )
    .join("");
  const sortOptions = [
    ["discount", "Biggest discount"],
    ["saving", "Biggest saving ($)"],
    ["price", "Lowest price"],
    ["name", "Name A–Z"],
  ]
    .map(([v, l]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${l}</option>`)
    .join("");
  return `<section class="filters" aria-label="Search and filters">
  <p class="search"><label>Search deals <input id="q" type="search" value="${escape(state.q)}" placeholder="Try “TV”, “AirPods”, “Dyson”…"></label></p>
  <p class="chips" role="group" aria-label="Category">${catChips}</p>
  <p class="selects">
    <label>Store <select id="store">${storeOptions}</select></label>
    <label>Discount <select id="min">${minOptions}</select></label>
    <label>Sort by <select id="sort">${sortOptions}</select></label>
  </p>
  <p class="count"><strong>${shown} of ${total} deals</strong> &middot; sorted best first &middot; every price checked 28 Nov 2026</p>
</section>`;
}

export function listPage(shown, state, categories, stores, total) {
  const cards = shown.length === 0 ? "<p class=\"empty\">No deal matches. Clear the search or loosen a filter.</p>" : shown.map(dealCard).join("");
  return `<h1>Black Friday deals, checked</h1>
<p class="lede">Real Black Friday and Cyber Monday prices, found and checked by hand — no inflated was-prices taken on trust. Every deal names its store, its price, when it was checked, and whether it is really a deal.</p>
${filterBar(state, categories, stores, total, shown.length)}
<div class="grid">${cards}</div>`;
}

export function dealPage(deal) {
  const v = verdictFor(deal);
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <h1>${escape(deal.title)}</h1>
  <p class="meta"><span class="store">${escape(deal.store)}</span> &middot; ${escape(deal.category)}</p>
  <p class="price big"><strong>${usd(deal.price)}</strong> <s>${usd(deal.was)}</s> <span class="off">${percentOff(deal)}% off</span></p>
  <p class="save">You save ${usd(saved(deal))} off the usual price.</p>
  <h2>Is it really a deal?</h2>
  <p>${verdictBadge(deal)} ${escape(deal.note)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(deal.store)}</dd>
    <dt>Category</dt><dd>${escape(deal.category)}</dd>
    <dt>Sale price</dt><dd>${usd(deal.price)}</dd>
    <dt>Usual price</dt><dd>${usd(deal.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(deal)}% off — you save ${usd(saved(deal))}</dd>
    <dt>Price checked</dt><dd>${day(deal.checked)}</dd>
    <dt>Read in</dt><dd>${escape(deal.source)}</dd>
  </dl>
  <p>${storeLink(deal)}</p>
  <p class="fine">Prices move during Black Friday — check the price at the store before you buy. This page lists what the price was when we checked it.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
