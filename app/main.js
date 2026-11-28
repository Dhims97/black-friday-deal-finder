// Routing and wiring for the deal finder. Two routes, both hash-based so the
// site works from plain static files:
//
//   #/            the list, with search and filters
//   #/deal/<id>   one deal, with its full check
//
// Filter state lives in the list's hash (#/?cat=TV&min=50…), so a filter
// state is a link you can open, share and screenshot. window.__shotReady is
// false while a page renders and true once it is on screen, so a screenshot
// script knows when to capture.

import { deals, categories, stores } from "./data.js";
import { filterDeals, sortDeals, readState, writeState } from "./filters.js";
import { listPage, dealPage, missingPage } from "./views.js";

const app = document.getElementById("app");

function renderList() {
  const state = readState(location.hash);
  const shown = sortDeals(filterDeals(deals, state), state.sort);
  document.title = "FridayScope — Black Friday deals, checked";
  app.innerHTML = listPage(shown, state, categories, stores, deals.length);

  const q = document.getElementById("q");
  q.addEventListener("input", () => {
    const next = { ...readState(location.hash), q: q.value };
    history.replaceState(null, "", writeState(next));
    renderListKeepFocus();
  });
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const next = { ...readState(location.hash), cat: chip.dataset.cat };
      location.hash = writeState(next);
    });
  });
  document.getElementById("store").addEventListener("change", (event) => {
    const next = { ...readState(location.hash), store: event.target.value };
    location.hash = writeState(next);
  });
  document.getElementById("min").addEventListener("change", (event) => {
    const next = { ...readState(location.hash), min: Number(event.target.value) };
    location.hash = writeState(next);
  });
  document.getElementById("sort").addEventListener("change", (event) => {
    const next = { ...readState(location.hash), sort: event.target.value };
    location.hash = writeState(next);
  });
}

// Re-render after typing without losing the search box's focus or caret.
function renderListKeepFocus() {
  const before = document.getElementById("q");
  const value = before.value;
  const start = before.selectionStart;
  const end = before.selectionEnd;
  renderList();
  const after = document.getElementById("q");
  after.focus();
  after.setSelectionRange(start, end);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | FridayScope`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
