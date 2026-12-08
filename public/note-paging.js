/* Pure paging helpers for /notes/ (20/30/50/all). No DOM access, so node can test it. */
(function (root) {
  "use strict";
  var SIZES = ["20", "30", "50", "all"];

  function normalizeSize(value) {
    return SIZES.indexOf(String(value)) === -1 ? "20" : String(value);
  }

  function pageCount(total, size) {
    if (size === "all") return 1;
    return Math.max(1, Math.ceil(total / Number(size)));
  }

  /** Start (inclusive) and end (exclusive) row index for a 1-based page. */
  function pageRange(total, size, page) {
    if (size === "all") return { start: 0, end: total };
    var n = Number(size);
    var p = Math.min(Math.max(1, page), pageCount(total, size));
    return { start: (p - 1) * n, end: Math.min(total, p * n) };
  }

  /** Page numbers to show, with 0 standing for an ellipsis: 1 2 … 4 5 6 … 9 10. */
  function pageList(pages, current) {
    var out = [];
    var last = 0;
    for (var n = 1; n <= pages; n++) {
      if (n <= 2 || n >= pages - 1 || Math.abs(n - current) <= 1) {
        if (last && n > last + 1) out.push(0);
        out.push(n);
        last = n;
      }
    }
    return out;
  }

  var api = { SIZES: SIZES, normalizeSize: normalizeSize, pageCount: pageCount, pageRange: pageRange, pageList: pageList };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NotePaging = api;
})(typeof window !== "undefined" ? window : globalThis);
