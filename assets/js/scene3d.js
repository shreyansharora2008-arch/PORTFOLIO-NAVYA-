/* ==========================================================================
   SUBTLE 3D CARD TILT (LOW COGNITIVE LOAD)
   ========================================================================== */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  document.addEventListener("pointermove", function (e) {
    var card = e.target.closest(".card-3d");
    if (!card) return;
    var rect = card.getBoundingClientRect();
    var px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    var py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    card.style.setProperty("--rx", (-py * 5).toFixed(2) + "deg");
    card.style.setProperty("--ry", (px * 6).toFixed(2) + "deg");
    card.style.setProperty("--tz", "8px");
  }, { passive: true });

  document.addEventListener("pointerout", function (e) {
    var card = e.target.closest(".card-3d");
    if (!card) return;
    if (!card.contains(e.relatedTarget)) {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--tz", "0px");
    }
  });
})();
