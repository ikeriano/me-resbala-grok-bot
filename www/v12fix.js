/* Me Resbala v1.2 · horizontal forzado + toque inmediato */
(function () {
  let applying = false;
  function applyOrientation() {
    if (applying) return;
    applying = true;
    const portrait = window.innerHeight > window.innerWidth + 8;
    const changed = document.documentElement.classList.contains("force-land") !== portrait;
    document.documentElement.classList.toggle("force-land", portrait);
    if (changed) window.dispatchEvent(new Event("mr-fit"));
    applying = false;
  }
  applyOrientation();
  window.addEventListener("resize", applyOrientation);
  window.addEventListener("orientationchange", function () { setTimeout(applyOrientation, 80); });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", applyOrientation);

  let sx = 0, sy = 0, armed = false;
  let ignoreNativeClick = false;
  let ignoreTimer = 0;

  function clickable(node) {
    if (!node || !node.closest) return null;
    if (node.closest("input, textarea, select, #joy")) return null;
    return node.closest("button, .mbtn, .trial-card, .ac-btn-pill, .curtain-skip, #splash");
  }

  document.addEventListener("pointerdown", function (e) {
    sx = e.clientX; sy = e.clientY;
    armed = !!clickable(e.target);
  }, true);

  document.addEventListener("pointerup", function (e) {
    if (!armed) return;
    armed = false;
    if (Math.hypot(e.clientX - sx, e.clientY - sy) > 16) return;
    const btn = clickable(e.target) || clickable(document.elementFromPoint(e.clientX, e.clientY));
    if (!btn) return;
    ignoreNativeClick = true;
    clearTimeout(ignoreTimer);
    ignoreTimer = setTimeout(function () { ignoreNativeClick = false; }, 450);
    btn.click();
  }, true);

  document.addEventListener("click", function (e) {
    if (!ignoreNativeClick || !e.isTrusted) return;
    ignoreNativeClick = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
})();
