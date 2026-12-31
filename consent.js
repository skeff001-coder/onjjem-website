// ONJJEM cookie consent (UK GDPR / PECR).
// Cookies for Google Analytics, Microsoft Clarity and Google Ads stay off until the visitor taps Accept.
// Ads are only measured (did an ad lead to an order?). They are never personalised.
// The choice is kept in localStorage: "onjjem_consent" = "granted" | "denied", and "onjjem_consent_v" says which
// question they answered. Version 2 (31 Dec 2026) added ads, so anyone who accepted the older question is asked
// again. Anyone who declined is left alone.
// Any link to #cookie-preferences reopens the banner.
(function () {
  var KEY = "onjjem_consent", QUESTION = "2";
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); localStorage.setItem(KEY + "_v", QUESTION); localStorage.setItem(KEY + "_at", String(Date.now())); } catch (e) {} }
  function saidYesToAds() { try { return get() === "granted" && localStorage.getItem(KEY + "_v") === QUESTION; } catch (e) { return false; } }
  function mustAsk() { return get() !== "denied" && !saidYesToAds(); }

  function apply(v) {
    var granted = v === "granted", ads = granted && saidYesToAds() ? "granted" : "denied";
    try { if (typeof window.gtag === "function") window.gtag("consent", "update", { analytics_storage: granted ? "granted" : "denied", ad_storage: ads, ad_user_data: ads, ad_personalization: "denied" }); } catch (e) {}
    try { if (typeof window.clarity === "function") window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: granted ? "granted" : "denied" }); } catch (e) {}
    if (!granted) {
      // Remove analytics and ads cookies already set on this site.
      try {
        document.cookie.split(";").forEach(function (c) {
          var n = c.split("=")[0].trim();
          if (/^(_ga|_gid|_gat|_gcl|_clck|_clsk|CLID|MUID)/.test(n)) {
            var host = location.hostname, parts = host.split(".");
            var domains = ["", host, "." + host, parts.length > 1 ? "." + parts.slice(-2).join(".") : host];
            domains.forEach(function (d) { document.cookie = n + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : ""); });
          }
        });
      } catch (e) {}
    }
  }

  var css = ".ck-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#fff;color:#1a1a1a;border-top:1px solid #e5e1da;box-shadow:0 -6px 20px rgba(0,0,0,.08);padding:.7rem 1rem calc(.7rem + env(safe-area-inset-bottom));font:500 .88rem/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif}" +
    ".ck-in{max-width:1100px;margin:0 auto;display:flex;align-items:center;gap:.75rem 1rem;flex-wrap:wrap}" +
    ".ck-t{flex:1 1 260px;margin:0}.ck-t a{color:inherit;text-decoration:underline;text-underline-offset:2px;white-space:nowrap}" +
    ".ck-b{display:flex;gap:.5rem;flex:0 0 auto;margin-left:auto}" +
    ".ck-b button{font:700 .9rem/1 inherit;font-family:inherit;font-weight:600;border-radius:10px;padding:.7rem 1.2rem;cursor:pointer;min-width:104px;background:#1c1c1e;color:#fff;border:1px solid #1c1c1e}.ck-b button:hover{background:#000}" +
    "@media(max-width:520px){.ck-bar{font-size:.82rem;padding-top:.6rem}.ck-b{width:100%}.ck-b button{flex:1;padding:.6rem .8rem}}";

  var bar = null;
  function close() {
    if (bar) { bar.remove(); bar = null; }
    document.body && (document.body.style.paddingBottom = document.body.getAttribute("data-ck-pad") || "");
  }
  function choose(v) { set(v); apply(v); close(); }
  function show() {
    if (bar || !document.body) return;
    if (!document.getElementById("ck-css")) { var s = document.createElement("style"); s.id = "ck-css"; s.textContent = css; document.head.appendChild(s); }
    bar = document.createElement("div");
    bar.className = "ck-bar"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Cookie choice");
    bar.innerHTML = '<div class="ck-in"><p class="ck-t">With your OK, we use cookies to see how our shop is used and whether our ads lead to orders. <a href="/privacy.html#cookies">More info</a></p>' +
      '<div class="ck-b"><button type="button" class="ck-no">Decline</button><button type="button" class="ck-yes">Accept</button></div></div>';
    bar.querySelector(".ck-yes").onclick = function () { choose("granted"); };
    bar.querySelector(".ck-no").onclick = function () { choose("denied"); };
    document.body.appendChild(bar);
    // Keep the end of the page reachable above the bar.
    if (!document.body.hasAttribute("data-ck-pad")) document.body.setAttribute("data-ck-pad", document.body.style.paddingBottom || "");
    document.body.style.paddingBottom = bar.offsetHeight + "px";
  }
  window.ONJJEM_cookiePrefs = show;

  // "Cookie preferences" links anywhere on the page reopen the banner.
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href="#cookie-preferences"]');
    if (a) { e.preventDefault(); show(); }
  });

  // Cookies stay off until they choose, so there's no rush to ask. If the banner would sit on top of the
  // page's main button (first-time visitors on phones), wait until they've scrolled past it.
  function ask() {
    show();
    var b = document.querySelector(".lx-try, .hx-act .bb, #v-start .bb, .sc-start");
    if (!bar || !b || !b.offsetHeight) return;
    var h = bar.offsetHeight, covered = function () { return b.getBoundingClientRect().bottom + 8 > window.innerHeight - h; };
    if (!covered()) return;
    close();
    window.addEventListener("scroll", function later() {
      if (covered()) return;
      window.removeEventListener("scroll", later);
      if (mustAsk()) show();
    }, { passive: true });
  }

  function start() {
    var v = get();
    if (v === "granted" || v === "denied") apply(v);
    // Product pages draw themselves a moment later, so give them time to put their main button on the page.
    if (mustAsk()) { if (document.getElementById("app")) setTimeout(ask, 900); else ask(); }
    // Pages without the shared footer get a small link at the bottom.
    setTimeout(function () {
      if (!document.querySelector('a[href="#cookie-preferences"]')) {
        var p = document.createElement("p");
        p.style.cssText = "text-align:center;margin:1.5rem 0 1rem;font-size:.8rem";
        p.innerHTML = '<a href="#cookie-preferences" style="color:#5f6368">Cookie preferences</a>';
        document.body.appendChild(p);
      }
    }, 1500);
    if (location.hash === "#cookie-preferences") show();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
