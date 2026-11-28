(() => {
  const demo = document.querySelector("[data-diverter-demo]");
  if (!demo) return;

  const poster = demo.querySelector("picture source");
  const toggle = demo.querySelector("[data-demo-toggle]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let userSelected = false;
  let playing = !reducedMotion.matches;

  function updateButton() {
    toggle.textContent = playing ? "시연 정지" : "시연 재생";
  }

  toggle.addEventListener("click", () => {
    userSelected = true;
    playing = !playing;
    poster.media = playing ? "not all" : "all";
    updateButton();
  });

  function syncPreference() {
    if (userSelected) return;
    playing = !reducedMotion.matches;
    updateButton();
  }

  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener("change", syncPreference);
  } else {
    reducedMotion.addListener(syncPreference);
  }

  updateButton();
  toggle.classList.add("btn");
  toggle.hidden = false;
})();
