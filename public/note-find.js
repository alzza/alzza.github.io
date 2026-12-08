(function () {
  "use strict";
  var root = document.querySelector("[data-note-find]");
  var list = document.querySelector("[data-note-rows]");
  if (!root || !list) return;

  var paging = window.NotePaging;
  var paginate = list.hasAttribute("data-paginate") && Boolean(paging);
  var rows = Array.prototype.slice.call(list.querySelectorAll("[data-note-item]"));
  var q = root.querySelector("[data-note-q]");
  var status = root.querySelector("[data-note-status]");
  var empty = root.querySelector("[data-note-empty]");
  var more = document.querySelector("[data-more-link]");
  var limit = Number(list.getAttribute("data-limit")) || 0;
  var sizeSelect = document.querySelector("[data-note-page-size]");
  var pageStatus = document.querySelector("[data-note-page-status]");
  var navs = Array.prototype.slice.call(document.querySelectorAll("[data-note-page-nav]"));
  var tag = "";
  var page = 1;
  var size = "20";

  if (paginate) {
    try { size = paging.normalizeSize(localStorage.getItem("note-page-size")); } catch (e) {}
    if (sizeSelect) sizeSelect.value = size;
  }

  function matches(row, needle) {
    var tags = (row.getAttribute("data-tags") || "").split(",");
    return (!tag || tags.indexOf(tag) !== -1) && (!needle || (row.getAttribute("data-hay") || "").indexOf(needle) !== -1);
  }

  function drawNav(total) {
    var pages = paging.pageCount(total, size);
    navs.forEach(function (nav) {
      nav.hidden = pages <= 1;
      nav.querySelector("[data-page-prev]").disabled = page <= 1;
      nav.querySelector("[data-page-next]").disabled = page >= pages;
      var box = nav.querySelector("[data-page-numbers]");
      box.replaceChildren();
      paging.pageList(pages, page).forEach(function (n) {
        var el = document.createElement(n ? "button" : "span");
        if (n) {
          el.type = "button";
          el.textContent = String(n);
          el.setAttribute("data-page-number", String(n));
          el.setAttribute("aria-label", n + "페이지");
          if (n === page) el.setAttribute("aria-current", "page");
        } else {
          el.textContent = "…";
          el.setAttribute("aria-hidden", "true");
        }
        box.appendChild(el);
      });
    });
  }

  function apply() {
    var needle = ((q && q.value) || "").trim().toLowerCase();
    var filtering = Boolean(tag || needle);
    var hits = rows.filter(function (row) { return matches(row, needle); });
    var from = 0;
    var to = hits.length;
    if (paginate) {
      page = Math.min(Math.max(1, page), paging.pageCount(hits.length, size));
      var range = paging.pageRange(hits.length, size, page);
      from = range.start;
      to = range.end;
    } else if (!filtering && limit) {
      to = Math.min(limit, hits.length);
    }
    var shown = hits.slice(from, to);
    rows.forEach(function (row) { row.hidden = shown.indexOf(row) === -1; });
    if (more) more.hidden = filtering || !limit;
    if (empty) empty.hidden = !(filtering && hits.length === 0);
    if (status) {
      status.hidden = !(filtering && hits.length > 0);
      status.textContent = filtering ? "맞는 글 " + hits.length + "개를 찾았습니다." : "";
    }
    if (paginate) {
      if (pageStatus) {
        pageStatus.textContent = hits.length ? hits.length + "개 중 " + (from + 1) + "–" + to + "번째 · " + page + " / " + paging.pageCount(hits.length, size) + "쪽" : "";
      }
      drawNav(hits.length);
    }
  }

  root.querySelectorAll("[data-tag]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      tag = tag === btn.getAttribute("data-tag") ? "" : btn.getAttribute("data-tag");
      root.querySelectorAll("[data-tag]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-tag") === tag ? "true" : "false");
      });
      page = 1;
      apply();
    });
  });
  if (q) q.addEventListener("input", function () { page = 1; apply(); });

  if (paginate) {
    if (sizeSelect) {
      sizeSelect.addEventListener("change", function () {
        size = paging.normalizeSize(sizeSelect.value);
        try { localStorage.setItem("note-page-size", size); } catch (e) {}
        page = 1;
        apply();
      });
    }
    navs.forEach(function (nav) {
      nav.addEventListener("click", function (event) {
        var button = event.target.closest("button");
        if (!button || button.disabled) return;
        if (button.hasAttribute("data-page-prev")) page -= 1;
        else if (button.hasAttribute("data-page-next")) page += 1;
        else if (button.hasAttribute("data-page-number")) page = Number(button.getAttribute("data-page-number"));
        apply();
        var top = document.querySelector("[data-note-pagination]");
        if (top) top.scrollIntoView({ behavior: "auto", block: "start" });
      });
    });
  }

  var initial = new URLSearchParams(window.location.search).get("tag");
  if (initial) {
    var btn = Array.prototype.slice.call(root.querySelectorAll("[data-tag]")).filter(function (b) {
      return b.getAttribute("data-tag") === initial;
    })[0];
    if (btn) { btn.click(); return; }
    if (q) q.value = initial;
  }
  apply();
})();
