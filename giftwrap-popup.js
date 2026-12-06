/* Homepage popup for the face wrapping paper deal (UK only, until 12 Dec 2026).
   Shows once a day per visitor, a couple of seconds after the page opens. */
(function () {
  try {
    if (Date.now() > Date.parse("2026-12-13T00:00:00Z")) return;
    if (/^\/us(\/|$)/.test(location.pathname)) return;
    var q = new URLSearchParams(location.search);
    if (q.get("order") || q.get("nopopup")) return;
    var KEY = "onjjem_gw_popup", last = 0;
    try { last = parseInt(localStorage.getItem(KEY) || "0", 10) || 0; } catch (e) {}
    if (Date.now() - last < 24 * 3600 * 1000) return;

    setTimeout(function () {
      if (document.getElementById("gwPopup") || document.getElementById("basketPanel")) return;
      var o = document.createElement("div");
      o.id = "gwPopup";
      o.setAttribute("role", "dialog");
      o.setAttribute("aria-modal", "true");
      o.setAttribute("aria-label", "Face wrapping paper offer");
      o.style.cssText = "position:fixed;inset:0;z-index:99999;background:#1a0d08;display:flex;align-items:center;justify-content:center;padding:0;overflow:hidden";
      o.innerHTML =
        '<button id="gwClose" type="button" aria-label="Close" style="position:absolute;top:max(12px,env(safe-area-inset-top));right:12px;z-index:2;width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.5);background:rgba(0,0,0,.55);color:#fff;font-size:28px;line-height:1;cursor:pointer">×</button>' +
        '<a id="gwGo" href="/giftwrap?deal=3" aria-label="Make my wrapping paper" style="display:block;height:100%;max-width:100%;aspect-ratio:900/1449;position:relative"><picture><source srcset="/giftwrap-popup-v2.webp" type="image/webp"><img src="/giftwrap-popup-v2.jpg" alt="Wrap it in their face: 3 giant rolls, 3 different photos, free UK delivery, only £39.99, save £20" style="display:block;width:100%;height:100%;object-fit:contain"></picture></a>' +
        '<button id="gwNo" type="button" style="position:absolute;bottom:max(10px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:2;background:rgba(0,0,0,.55);border:none;color:#fff;text-decoration:underline;font-size:.95rem;padding:8px 16px;border-radius:999px;cursor:pointer">No thanks</button>';
      document.body.appendChild(o);
      document.documentElement.style.overflow = "hidden";
      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      try { gtag("event", "view_promotion", { promotion_name: "giftwrap_popup" }); } catch (e) {}
      function close() { o.remove(); document.documentElement.style.overflow = ""; }
      o.querySelector("#gwClose").onclick = close;
      o.querySelector("#gwNo").onclick = close;
      o.querySelector("#gwGo").addEventListener("click", function () {
        try { gtag("event", "select_promotion", { promotion_name: "giftwrap_popup" }); } catch (e) {}
      });
      document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", esc); } });
    }, 2500);
  } catch (e) {}
})();
