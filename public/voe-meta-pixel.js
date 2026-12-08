(() => {
  "use strict";
  if (window.voeWebsitePixel) return;
  const pixelId = "1920586089312110";
  const sentLeadIds = new Set();

  if (!window.fbq) {
    function pixel(...args) {
      if (pixel.callMethod) pixel.callMethod(...args);
      else pixel.queue.push(args);
    }
    pixel.push = pixel;
    pixel.loaded = true;
    pixel.version = "2.0";
    pixel.queue = [];
    window.fbq = window._fbq = pixel;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }

  window.fbq("set", "autoConfig", false, pixelId);
  window.fbq("init", pixelId);
  window.fbq("trackSingle", pixelId, "PageView");
  window.voeWebsitePixel = {
    savedLead(id) {
      if (!id || sentLeadIds.has(id)) return;
      try {
        window.fbq("trackSingle", pixelId, "Lead", {}, { eventID: id });
        sentLeadIds.add(id);
        if (/^\/ready-property-dubai\/?$/.test(window.location.pathname)) {
          window.fbq("trackSingleCustom", pixelId, "ReadyPropertyLead", {}, { eventID: id });
        }
      } catch {
        // A tracking failure must not interrupt a saved enquiry.
      }
    }
  };
})();
