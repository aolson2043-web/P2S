/* Dated offers are progressive enhancement: regular prices work without JavaScript. */
(function () {
  "use strict";
  const startsAt = Date.parse("2026-12-27T00:00:00-05:00");
  const endsAt = Date.parse("2027-02-01T00:00:00-05:00");
  function refreshPricing() {
    const now = Date.now();
    const active = now >= startsAt && now < endsAt;
    document.querySelectorAll("[data-newyear-offer]").forEach(element => {
      element.hidden = !active;
    });
    document.querySelectorAll("[data-regular-pricing]").forEach(element => {
      element.hidden = active;
    });
  }
  refreshPricing();
  // Also expire offers in a tab left open overnight; no reload required.
  window.setInterval(refreshPricing, 60000);
  window.addEventListener("pageshow", refreshPricing);
  document.addEventListener("visibilitychange", refreshPricing);
}());
