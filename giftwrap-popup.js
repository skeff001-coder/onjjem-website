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
      o.style.cssText = "position:fixed;inset:0;z-index:99999;background:linear-gradient(160deg,#7a1414,#14532d);display:flex;flex-direction:column;align-items:center;justify-content:safe center;padding:20px 20px 28px;text-align:center;color:#fff;font-family:system-ui,-apple-system,Segoe UI,sans-serif;overflow:auto";
      o.innerHTML =
        '<button id="gwClose" type="button" aria-label="Close" style="position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;border:none;background:rgba(0,0,0,.35);color:#fff;font-size:26px;line-height:1;cursor:pointer">×</button>' +
        '<div style="font-size:.85rem;font-weight:800;letter-spacing:.08em;color:#FFC83D">🎄 CHRISTMAS SPECIAL OFFER</div>' +
        '<img src="/giftwrap-popup-baby.jpg?v=1" alt="Christmas presents wrapped in paper printed with a baby in a Santa hat" style="width:min(62vw,300px,38vh);height:auto;aspect-ratio:1/1;object-fit:cover;border-radius:18px;margin:12px 0;border:3px solid #FFC83D">' +
        '<div style="font-size:clamp(1.5rem,6.5vw,2.1rem);font-weight:800;line-height:1.15;max-width:min(92vw,560px);overflow-wrap:break-word">6 metres of wrapping paper with YOUR picture on! 😂</div>' +
        '<div style="font-size:1rem;margin:10px 0 4px;max-width:min(92vw,460px)">3 rolls, 4.2 square metres, and every roll can have a different picture: your pet, your kids, Nan, a place, a love heart with two people in, anything you like. The funniest gift on Christmas Day, or send it to your loved ones.</div>' +
        '<div style="font-size:1.3rem;font-weight:800;color:#FFC83D;margin:8px 0 16px">All 3 rolls only £39.99</div>' +
        '<a id="gwGo" href="/giftwrap?deal=3" style="display:block;width:min(86vw,360px);background:#FFC83D;color:#2a1a05;font-weight:800;font-size:1.2rem;padding:16px;border-radius:14px;text-decoration:none">Make my wrapping paper →</a>' +
        '<div style="font-size:.85rem;margin-top:12px;opacity:.9">Single roll £19.99 · Free UK delivery · Order by 12 December</div>' +
        '<button id="gwNo" type="button" style="margin-top:14px;background:none;border:none;color:#fff;opacity:.75;text-decoration:underline;font-size:.95rem;cursor:pointer">No thanks</button>';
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
