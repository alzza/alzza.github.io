(function () {
  "use strict";
  var KEY = "note-mods";
  var PAGE_KEY = "note-page-size";
  var DEFAULTS = ["tag-filter", "insight-grid"];
  var SIZES = ["20", "30", "50", "all"];

  function savedMods() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (e) {}
    return DEFAULTS.slice();
  }

  function save(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  var mods = savedMods();
  function applyMods() {
    document.querySelectorAll("[data-mod]").forEach(function (el) {
      el.hidden = mods.indexOf(el.getAttribute("data-mod")) === -1;
    });
    document.querySelectorAll("[data-mod-toggle]").forEach(function (btn) {
      var on = mods.indexOf(btn.getAttribute("data-mod-toggle")) !== -1;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("is-on", on);
    });
    save(KEY, JSON.stringify(mods));
  }

  applyMods();
  document.querySelectorAll("[data-mod-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-mod-toggle");
      var next = mods.slice();
      var i = next.indexOf(id);
      if (i === -1) next.push(id);
      else next.splice(i, 1);
      if (!next.length) next = DEFAULTS.slice();
      mods = next;
      applyMods();
    });
  });

  var q = document.querySelector("[data-note-q]");
  var empty = document.querySelector("[data-note-empty]");
  var status = document.querySelector("[data-note-page-status]");
  var sizeSelect = document.querySelector("[data-note-page-size]");
  var cards = Array.from(document.querySelectorAll('[data-mod="insight-grid"] [data-note-item]'));
  var boards = Array.from(document.querySelectorAll('[data-mod="board-list"] [data-note-item]'));
  var activeTag = "";
  var currentPage = 1;
  var size = "20";
  try {
    var preferred = localStorage.getItem(PAGE_KEY);
    if (SIZES.indexOf(preferred) !== -1) size = preferred;
  } catch (e) {}
  if (sizeSelect) sizeSelect.value = size;

  // Cards and board rows are rendered from the same ordered notes array.
  // A matching note counts once, even when both display modes are enabled.
  var pairs = cards.map(function (card, i) { return { card: card, board: boards[i] || null }; });
  var matched = pairs.slice();
  function maxPages() {
    if (size === "all") return 1;
    return Math.max(1, Math.ceil(matched.length / Number(size)));
  }
  function addNumber(container, number) {
    var button = document.createElement("button");
    button.type = "button";
    button.textContent = String(number);
    button.dataset.pageNumber = String(number);
    button.setAttribute("aria-label", number + "페이지");
    if (number === currentPage) {
      button.setAttribute("aria-current", "page");
      button.className = "is-current";
    }
    container.appendChild(button);
  }
  function addDots(container) {
    var span = document.createElement("span");
    span.textContent = "…";
    span.className = "page-ellipsis";
    span.setAttribute("aria-hidden", "true");
    container.appendChild(span);
  }
  function updateNav() {
    var pages = maxPages();
    document.querySelectorAll("[data-note-page-nav]").forEach(function (nav) {
      nav.hidden = pages <= 1;
      var previous = nav.querySelector("[data-page-prev]");
      var next = nav.querySelector("[data-page-next]");
      previous.disabled = currentPage <= 1;
      next.disabled = currentPage >= pages;
      var numbers = nav.querySelector("[data-page-numbers]");
      numbers.replaceChildren();
      var shown = [];
      for (var n = 1; n <= pages; n++) {
        if (n <= 2 || n >= pages - 1 || Math.abs(n - currentPage) <= 1) shown.push(n);
      }
      var last = 0;
      shown.forEach(function (n) {
        if (last && n > last + 1) addDots(numbers);
        addNumber(numbers, n);
        last = n;
      });
    });
  }

  function displayPage() {
    currentPage = Math.min(Math.max(1, currentPage), maxPages());
    var start = size === "all" ? 0 : (currentPage - 1) * Number(size);
    var end = size === "all" ? matched.length : start + Number(size);
    var visible = new Set(matched.slice(start, end));
    pairs.forEach(function (pair) {
      var on = visible.has(pair);
      pair.card.hidden = !on;
      if (pair.board) pair.board.hidden = !on;
    });
    if (empty) empty.hidden = matched.length !== 0;
    if (status) {
      status.textContent = matched.length
        ? "검색 결과 " + matched.length + "개 중 " + (start + 1) + "–" + Math.min(end, matched.length) + "개 표시 · " + currentPage + " / " + maxPages() + "페이지"
        : "검색 결과가 없습니다.";
    }
    updateNav();
  }

  function filter(resetPage) {
    if (resetPage) currentPage = 1;
    var needle = ((q && q.value) || "").trim().toLowerCase();
    matched = pairs.filter(function (pair) {
      var tags = (pair.card.getAttribute("data-tags") || "").split(",").filter(Boolean);
      var hay = pair.card.getAttribute("data-hay") || "";
      return (!activeTag || tags.indexOf(activeTag) !== -1) && (!needle || hay.indexOf(needle) !== -1);
    });
    displayPage();
  }

  document.querySelectorAll("[data-tag]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeTag = btn.getAttribute("data-tag") || "";
      document.querySelectorAll("[data-tag]").forEach(function (b) {
        var on = (b.getAttribute("data-tag") || "") === activeTag;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      filter(true);
    });
  });
  if (q) q.addEventListener("input", function () { filter(true); });

  if (sizeSelect) {
    sizeSelect.addEventListener("change", function () {
      size = SIZES.indexOf(sizeSelect.value) === -1 ? "20" : sizeSelect.value;
      save(PAGE_KEY, size);
      currentPage = 1;
      displayPage();
    });
  }

  function changePage(page) {
    if (page < 1 || page > maxPages() || page === currentPage) return;
    currentPage = page;
    displayPage();
    var top = document.querySelector("[data-note-pagination]");
    if (top) top.scrollIntoView({ behavior: "auto", block: "start" });
  }
  document.querySelectorAll("[data-note-page-nav]").forEach(function (nav) {
    nav.addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button || button.disabled) return;
      if (button.hasAttribute("data-page-prev")) changePage(currentPage - 1);
      else if (button.hasAttribute("data-page-next")) changePage(currentPage + 1);
      else if (button.hasAttribute("data-page-number")) changePage(Number(button.dataset.pageNumber));
    });
  });

  var params = new URLSearchParams(window.location.search);
  var initialTag = params.get("tag") || "";
  var initialButton = Array.from(document.querySelectorAll("[data-tag]")).find(function (b) {
    return (b.getAttribute("data-tag") || "") === initialTag;
  });
  if (initialTag && initialButton) initialButton.click();
  else filter(true);
})();
