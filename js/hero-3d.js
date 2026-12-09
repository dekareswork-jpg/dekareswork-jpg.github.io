(function () {
  "use strict";
  // Hero backdrop video: respect reduced motion and pause while off-screen.
  const video = document.getElementById("heroBgMedia");
  if (!video || typeof video.pause !== "function") return;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync = (visible) => {
    if ((reduce && reduce.matches) || !visible) video.pause();
    else video.play().catch(() => {});
  };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => sync(entry.isIntersecting)).observe(video);
  } else {
    sync(true);
  }
})();
