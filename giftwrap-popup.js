/* Homepage offer card for the face wrapping paper deal (UK only, until 12 Dec 2026).
   A small card slides up at the bottom of the screen once the visitor has started
   browsing (scrolled a little, or after 12 seconds). It never covers the page.
   Shows once a day per visitor. */
(function () {
  try {
    if (Date.now() > Date.parse("2026-12-13T00:00:00Z")) return;
    if (/^\/us(\/|$)/.test(location.pathname)) return;
    var q = new URLSearchParams(location.search);
    if (q.get("order") || q.get("nopopup")) return;
    var KEY = "onjjem_gw_popup", last = 0;
    try { last = parseInt(localStorage.getItem(KEY) || "0", 10) || 0; } catch (e) {}
    if (Date.now() - last < 24 * 3600 * 1000) return;

    var shown = false, timer = null;
    function onScroll() { if (window.pageYOffset > 500) show(); }

    function show() {
      if (shown) return;
      shown = true;
      window.removeEventListener("scroll", onScroll);
      if (timer) clearTimeout(timer);
      if (document.getElementById("gwCard") || document.getElementById("basketPanel")) return;

      var st = document.createElement("style");
      st.textContent =
        "#gwCard{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:9990;max-width:460px;margin:0 auto;" +
        "display:flex;align-items:center;gap:.7rem;padding:.6rem 2.2rem .6rem .6rem;background:#3a120c;border:1.5px solid #FFC83D;border-radius:14px;" +
        "box-shadow:0 10px 30px rgba(0,0,0,.55);color:#fff;font-family:inherit;transform:translateY(140%);transition:transform .35s ease}" +
        "#gwCard.on{transform:translateY(0)}" +
        "#gwCard img{width:62px;height:62px;border-radius:10px;object-fit:cover;flex:none}" +
        "#gwCard .gw-t{font-weight:800;font-size:1rem;line-height:1.2;margin:0}" +
        "#gwCard .gw-s{font-size:.85rem;color:#f3e3c0;margin:.15rem 0 0;line-height:1.3}" +
        "#gwCard .gw-go{flex:none;background:#FFC83D;color:#2a1a00;font-weight:800;font-size:.9rem;padding:.55rem .8rem;border-radius:10px;text-decoration:none;white-space:nowrap}" +
        "#gwCard .gw-x{position:absolute;top:4px;right:4px;width:30px;height:30px;border:none;background:transparent;color:#f3e3c0;font-size:1.3rem;line-height:1;cursor:pointer}" +
        "@media (prefers-reduced-motion:reduce){#gwCard{transition:none}}";
      document.head.appendChild(st);

      var o = document.createElement("div");
      o.id = "gwCard";
      o.setAttribute("role", "region");
      o.setAttribute("aria-label", "Face wrapping paper offer");
      o.innerHTML =
        '<img src="/giftwrap-dog.jpg?v=1" alt="">' +
        '<div style="flex:1;min-width:0"><p class="gw-t">🎁 Wrap it in their face!</p>' +
        '<p class="gw-s">3 rolls, 3 different photos: £39.99. Free UK delivery.</p></div>' +
        '<a class="gw-go" href="/giftwrap?deal=3">See it</a>' +
        '<button class="gw-x" type="button" aria-label="Close">×</button>';
      document.body.appendChild(o);
      requestAnimationFrame(function () { requestAnimationFrame(function () { o.className = "on"; }); });

      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      try { gtag("event", "view_promotion", { promotion_name: "giftwrap_card" }); } catch (e) {}

      function close() { o.className = ""; setTimeout(function () { o.remove(); }, 400); }
      o.querySelector(".gw-x").onclick = close;
      o.querySelector(".gw-go").addEventListener("click", function () {
        try { gtag("event", "select_promotion", { promotion_name: "giftwrap_card" }); } catch (e) {}
      });
      document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", esc); } });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    timer = setTimeout(show, 12000);
  } catch (e) {}
})();
