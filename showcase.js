// The picture-led product page (31 Dec 2026): gallery, "see it on your wall", layout and
// size pickers, fold-out details and ideas. Any product page can use it: load this file before
// landing.js and add look:{...} to window.PAGE (canvas.html is the first).
// Everything to do with photos, prices, the basket and paying still lives in landing.js.
(function () {
  const chev = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  const tick = '<svg class="sc-tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12"/><path d="M7 12.4l3.4 3.4L17.2 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const pic = (src, alt, cls, first) => `<img${cls ? ` class="${cls}"` : ""} src="${src}-760.webp" srcset="${src}-760.webp 760w, ${src}.webp 1280w" sizes="(min-width:900px) 620px, 94vw" width="1280" height="960" alt="${esc(alt)}"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

  // Sizes in centimetres and inches from an option like ratio [16,24], name 'Canvas 16×24" (40×61cm)'.
  function sizeOf(o, layout) {
    const cm = (o.name.match(/\((\d+)\s*×\s*(\d+)\s*cm\)/) || []).slice(1).map(Number);
    let [a, b] = cm, [i, j] = o.ratio;
    const inch = (o.name.match(/(\d+)\s*×\s*(\d+)\s*"/) || []).slice(1).map(Number);
    if (inch.length === 2) [i, j] = inch;
    if (layout === "landscape") { [a, b] = [Math.max(a, b), Math.min(a, b)]; [i, j] = [Math.max(i, j), Math.min(i, j)]; }
    else if (layout === "portrait") { [a, b] = [Math.min(a, b), Math.max(a, b)]; [i, j] = [Math.min(i, j), Math.max(i, j)]; }
    return { cm: [a, b], inch: [i, j] };
  }

  // ── See it on your wall ────────────────────────────────────────────────────
  // The rooms are photographs taken square-on, so a canvas can be drawn at its true size.
  // wide = metres across the picture where the canvas hangs; x, y = where its middle goes.
  function Wall(rooms, samples) {
    const el = document.createElement("div");
    el.className = "wall";
    el.innerHTML = `<div class="wall-in"><img class="wall-room" alt="" width="1280" height="960" decoding="async"><div class="wall-pic"><img alt=""><i></i></div></div><p class="wall-tag"></p>`;
    const room = el.querySelector(".wall-room"), hang = el.querySelector(".wall-pic"), art = hang.querySelector("img"), light = hang.querySelector("i"), tag = el.querySelector(".wall-tag");
    let shownRoom = "";
    return {
      el,
      show(o, layout, src) {
        const s = sizeOf(o, layout), w = s.cm[0] / 100, h = s.cm[1] / 100;
        const key = Math.max(w, h) <= 0.31 && rooms.near ? "near" : "far", R = rooms[key];
        if (key !== shownRoom) {
          shownRoom = key;
          room.src = R.img + "-760.webp"; room.srcset = `${R.img}-760.webp 760w, ${R.img}.webp 1280w`; room.sizes = "(min-width:900px) 620px, 94vw";
          light.style.backgroundImage = `url(${R.light}.webp)`;
          hang.classList.add("jump"); requestAnimationFrame(() => requestAnimationFrame(() => hang.classList.remove("jump")));
        }
        const W = w / R.wide * 100, H = h / (R.wide * 0.75) * 100, L = 50 + R.x / R.wide * 100 - W / 2, T = 50 - R.y / (R.wide * 0.75) * 100 - H / 2;
        Object.assign(hang.style, { left: L + "%", top: T + "%", width: W + "%", height: H + "%" });
        hang.style.setProperty("--near", key === "near" ? 1.7 : 1);
        light.style.backgroundSize = `${100 / W * 100}% ${100 / H * 100}%`;
        light.style.backgroundPosition = `${L / (100 - W) * 100}% ${T / (100 - H) * 100}%`;
        const mine = !!src;
        const next = src || samples[layout];
        if (art.getAttribute("src") !== next) art.src = next;
        art.alt = mine ? "Your picture on the wall" : "An example canvas on the wall";
        el.classList.toggle("mine", mine);
        tag.textContent = (mine ? "Yours, " : "") + `${s.cm[0]} × ${s.cm[1]}cm, shown to scale`;
      }
    };
  }

  window.ONJJEM_look = function (P, api) {
    const L = P.look, app = api.app, opts = api.opts, us = ONJJEM_isUS();
    const main = app.querySelector("main"), hero = main.querySelector(".l-hero"), order = document.getElementById("order"), box = document.getElementById("uploadBox");
    document.body.classList.add("sc-on");
    const fee = api.fee();
    const words = t => esc(t).replace(/\{fee\}/g, fee ? money(fee) : "free").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');

    // Which sizes belong to which layout
    const square = o => o.ratio[0] === o.ratio[1];
    const groups = { landscape: [], portrait: [], square: [] };
    opts.forEach((o, i) => (square(o) ? [groups.square] : [groups.landscape, groups.portrait]).forEach(g => g.push(i)));
    let layout = square(opts[api.selected()]) ? "square" : (L.layout || "landscape");
    let chosenByHand = false, picture = null, started = false, lastKind = null;
    const last = {};
    const names = { landscape: "Landscape", portrait: "Portrait", square: "Square" };

    // ── Top of the page: pictures on one side, choices on the other ──
    const wall = Wall(L.rooms, L.samples), wall2 = Wall(L.rooms, L.samples);
    const slides = [{ wall: true, alt: "See it on the wall" }].concat(L.gallery);
    const top = document.createElement("section");
    top.className = "sc-top wrap";
    top.innerHTML = `
      <div class="sc-gal">
        <div class="sc-stage">
          <div class="sc-track" tabindex="0" aria-label="Pictures of our canvases">
            ${slides.map((s, i) => `<figure class="sc-slide"${s.wall ? " data-wall" : ""}>${s.wall ? "" : pic(s.img, s.alt, "", false)}</figure>`).join("")}
          </div>
          <button type="button" class="sc-arr sc-prev" aria-label="Previous picture" hidden>${chev}</button>
          <button type="button" class="sc-arr sc-next" aria-label="Next picture">${chev}</button>
        </div>
        <div class="sc-thumbs">${slides.map((s, i) => `<button type="button" data-s="${i}"${i ? "" : ' class="on" aria-current="true"'} aria-label="${esc(s.wall ? "See it on the wall" : s.alt)}"><img src="${s.wall ? L.wallThumb : s.img}-t.webp" alt="" width="200" height="150" decoding="async"></button>`).join("")}</div>
      </div>
      <div class="sc-buy">
        <h1>${esc(P.title)}</h1>
        <p class="sc-lead">${words(L.lead)}</p>
        <fieldset class="sc-f"><legend>Choose a layout</legend>
          <div class="sc-pick sc-lay">${Object.keys(groups).filter(g => groups[g].length).map(g => `<label class="sc-opt"><input type="radio" name="scLay" value="${g}"${g === layout ? " checked" : ""}><span><i class="sc-shape ${g}"></i>${names[g]}${tick}</span></label>`).join("")}</div>
        </fieldset>
        <fieldset class="sc-f"><legend>Choose a size</legend><div class="sc-pick sc-sizes"></div></fieldset>
        <p class="sc-fits"></p>
        <div class="sc-price"><strong></strong><span>${us ? "Free US shipping" : "Free UK delivery"}</span></div>
        <button type="button" class="sc-go sc-start"><span>${esc(L.go)}</span>${chev}</button>
        <p class="sc-under">${words(L.under)}${ONJJEM_nyNote() ? `<br>${ONJJEM_nyNote()}` : ""}</p>
      </div>`;
    hero.replaceWith(top);
    top.querySelector("[data-wall]").append(wall.el);
    const buy = top.querySelector(".sc-buy"), sizes = top.querySelector(".sc-sizes"), go = top.querySelector(".sc-start"), price = top.querySelector(".sc-price strong"), fits = top.querySelector(".sc-fits");

    // ── The order form opens under the choices ──
    order.classList.remove("wrap");
    order.hidden = true;
    buy.append(order);
    const ob = order.querySelector(".order-box");
    ob.querySelector("h2").insertAdjacentHTML("afterend", `<div class="sc-sum"><span></span><button type="button">Change</button></div>`);
    const sum = ob.querySelector(".sc-sum span");
    ob.querySelector(".sc-sum button").addEventListener("click", () => top.querySelector(".sc-f").scrollIntoView({ behavior: "smooth", block: "center" }));
    [...ob.querySelectorAll(".order-label")].forEach(l => { if (/Choose/.test(l.textContent)) l.hidden = true; else l.textContent = l.textContent.replace(/^\d\.\s*/, ""); });
    document.getElementById("options").hidden = true;
    const hint = document.createElement("div");
    hint.className = "sc-hint"; hint.hidden = true;
    const own = document.createElement("div");
    own.className = "sc-own"; own.hidden = true;
    own.innerHTML = `<p>On the wall, at its real size</p>`;
    own.append(wall2.el);
    box.after(hint);
    (document.getElementById("captionWrap") || box).after(own);
    // Once their own photo is in, our landscapes step aside (one tap brings them back).
    const views = document.getElementById("designWrap"), swap = document.createElement("button");
    swap.type = "button"; swap.className = "sc-swap"; swap.textContent = L.swap || "Use one of our landscapes instead"; swap.hidden = true;
    if (views) { views.after(swap); swap.addEventListener("click", () => { order.classList.remove("sc-mine"); swap.hidden = true; views.scrollIntoView({ behavior: "smooth", block: "center" }); }); }

    function openOrder(scroll) {
      const first = !started;
      started = true;
      order.hidden = false; go.hidden = true;
      top.classList.add("sc-started");
      if (first) onjjemGa("event", "start_design", { page: location.pathname });
      if (scroll) requestAnimationFrame(() => { const r = order.getBoundingClientRect(); const bar = document.querySelector(".lh,.l-header"); window.scrollTo({ top: window.scrollY + r.top - (bar && getComputedStyle(bar).position === "sticky" ? bar.offsetHeight : 0) - 14, behavior: "smooth" }); });
      stick();
    }
    go.addEventListener("click", () => openOrder(true));

    // ── Keep the pickers, the form and both walls in step ──
    function draw() {
      const i = api.selected(), o = opts[i];
      sizes.innerHTML = groups[layout].map(k => {
        const s = sizeOf(opts[k], layout);
        return `<label class="sc-opt"><input type="radio" name="scSize" value="${k}"${k === i ? " checked" : ""}><span>${opts[k].badge ? `<em>${esc(opts[k].badge.charAt(0) + opts[k].badge.slice(1).toLowerCase())}</em>` : ""}<b>${s.cm[0]} × ${s.cm[1]}cm</b><small>${s.inch[0]} × ${s.inch[1]}in</small><u>${money(opts[k].price)}</u>${tick}</span></label>`;
      }).join("");
      top.querySelectorAll('input[name="scLay"]').forEach(r => { r.checked = r.value === layout; });
      const s = sizeOf(o, layout);
      price.textContent = money(o.price);
      fits.textContent = o.multi > 1 ? `Holds 1 photo, or up to ${o.multi} as a collage.` : "Holds 1 photo.";
      sum.innerHTML = `<b>${names[layout]}, ${s.cm[0]} × ${s.cm[1]}cm</b> ${money(o.price)}`;
      wall.show(o, layout, picture); wall2.show(o, layout, picture);
      own.hidden = !picture;
    }
    // Pick a size for the layout: the one they had there last, or the nearest in price.
    function use(next, byHand) {
      last[layout] = api.selected();
      layout = next;
      if (byHand) chosenByHand = true;
      const g = groups[layout], now = api.selected();
      const want = g.includes(now) ? now : last[layout] !== undefined ? last[layout] : g.slice().sort((a, b) => Math.abs(opts[a].price - opts[now].price) - Math.abs(opts[b].price - opts[now].price))[0];
      const changing = want !== now;
      if (layout !== "square") api.layout(layout, chosenByHand);
      if (changing) api.select(want);
      hint.hidden = true;
      draw();
    }
    top.addEventListener("change", e => {
      if (e.target.name === "scLay") { use(e.target.value, true); turn(0); }
      if (e.target.name === "scSize") { api.select(Number(e.target.value)); draw(); turn(0); }
    });

    api.watch(async (src, kind) => {
      picture = src;
      if (src) {
        openOrder(false);
        // Follow the photo's own shape, unless they've picked a layout themselves.
        const ar = kind === "collage" ? null : await api.photoShape().catch(() => null);
        const shape = ar ? (ar > 1.08 ? "landscape" : ar < 0.92 ? "portrait" : null) : null;
        if (layout !== "square" && api.orient() && api.orient() !== layout) {
          if (shape || kind === "design") { layout = api.orient(); say(`We've turned it to ${layout} to suit your ${kind === "design" ? "picture" : "photo"}.`); }
          else { api.layout(layout, chosenByHand); return; }
        } else if (layout !== "square" && shape && shape !== layout) {
          say(`Your photo is ${shape === "portrait" ? "tall" : "wide"}, so ${shape} would show more of it.`, `Turn it to ${shape}`, () => use(shape, true));
        } else if (kind !== "cartoon") hint.hidden = true;
        const holds = Math.max(1, opts[api.selected()].multi || 1);
        if (api.count() > holds) say(holds > 1 ? `This size holds ${holds} photos, so we've used your first ${holds}.` : "This size holds one photo, so we've used your first.");
        turn(0);
      } else {
        hint.hidden = true;
        if (lastKind === "design" && !opts[api.selected()].designs) say("Our views don't come that big. Choose a smaller size, or add your own photo.");
      }
      const ownPic = !!src && kind !== "design", fresh = ownPic && lastKind !== kind;
      if (!ownPic) order.classList.remove("sc-mine"); else if (fresh) order.classList.add("sc-mine");
      swap.hidden = !(views && order.classList.contains("sc-mine") && opts[api.selected()].designs);
      lastKind = kind;
      draw();
    });
    function say(text, label, act) {
      hint.innerHTML = `<span>${esc(text)}</span>${label ? `<button type="button">${esc(label)}</button>` : ""}`;
      hint.hidden = false;
      if (act) hint.querySelector("button").addEventListener("click", act);
    }

    // ── Gallery: swipe, arrows and little pictures ──
    const track = top.querySelector(".sc-track"), thumbs = [...top.querySelectorAll(".sc-thumbs button")], prev = top.querySelector(".sc-prev"), next = top.querySelector(".sc-next");
    const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = 0;
    function turn(i, how) { i = Math.max(0, Math.min(slides.length - 1, i)); if (i === at && Math.abs(track.scrollLeft - i * track.clientWidth) < 4) return; track.scrollTo({ left: i * track.clientWidth, behavior: calm || how === "now" ? "auto" : "smooth" }); mark(i); }
    function mark(i) {
      if (i === at) return;
      at = i;
      thumbs.forEach((t, k) => { t.classList.toggle("on", k === i); if (k === i) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); });
      const t = thumbs[i], strip = t.parentElement;
      strip.scrollTo({ left: t.offsetLeft - strip.clientWidth / 2 + t.clientWidth / 2, behavior: calm ? "auto" : "smooth" });
      prev.hidden = i === 0; next.hidden = i === slides.length - 1;
    }
    let settle;
    track.addEventListener("scroll", () => { clearTimeout(settle); settle = setTimeout(() => mark(Math.round(track.scrollLeft / Math.max(1, track.clientWidth))), 90); }, { passive: true });
    top.querySelector(".sc-thumbs").addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (b) turn(Number(b.dataset.s)); });
    prev.addEventListener("click", () => turn(at - 1));
    next.addEventListener("click", () => turn(at + 1));
    track.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); turn(at + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); turn(at - 1); } });
    window.addEventListener("resize", () => track.scrollTo({ left: at * track.clientWidth }));

    // ── Below the fold ──
    const rows = r => `<dl class="sc-spec">${r.map(x => `<div><dt>${esc(x[0])}</dt><dd>${words(x[1])}</dd></div>`).join("")}</dl>`;
    const fold = (title, body, open) => `<details class="sc-acc"${open ? " open" : ""}><summary><h2>${esc(title)}</h2></summary><div>${body}</div></details>`;
    const card = c => `<article class="sc-card">${pic(c.img, c.alt)}<h3>${esc(c.title)}</h3><p>${words(c.text)}</p>${c.go ? (c.href ? `<a class="sc-go sc-mini" href="${c.href}">${esc(c.go)}</a>` : `<button type="button" class="sc-go sc-mini" data-go="${c.act || "start"}">${esc(c.go)}</button>`) : ""}</article>`;
    const more = document.createElement("div");
    more.className = "sc-more";
    more.innerHTML = `
      <section class="wrap sc-folds">
        ${fold("Description", L.description.map(p => `<p>${words(p)}</p>`).join("") + `<ul>${L.points.map(p => `<li>${words(p)}</li>`).join("")}</ul>`, true)}
        ${fold("Specification", rows(L.spec))}
        ${fold("Delivery", L.delivery.map(p => `<p>${words(p)}</p>`).join("") + (ONJJEM_nyNote() ? `<p>${ONJJEM_nyNote()}</p>` : ""))}
        ${P.faq && P.faq.length ? fold("Questions", P.faq.map(f => `<h3>${esc(f[0])}</h3><p>${words(f[1])}</p>`).join("")) : ""}
      </section>
      <section class="wrap sc-say" id="reviews"><h2>What our customers say</h2>
        <div class="sc-quotes">${ONJJEM_REVIEWS.map(r => `<blockquote><span aria-label="Five stars">★★★★★</span><p>“${esc(r.text)}”</p><cite>${esc(r.name)}<small>${esc(r.bought)}</small></cite></blockquote>`).join("")}</div>
        <p><a href="${ONJJEM_TRUSTPILOT}" target="_blank" rel="noopener">Read them all on Trustpilot</a></p>
      </section>
      <section class="wrap sc-ideas"><h2>Gift ideas</h2><nav>${L.links.map(l => `<a href="${l[1]}">${esc(l[0])}</a>`).join("")}</nav></section>
      <section class="wrap sc-explore"><h2>${esc(L.explore.title)}</h2>
        <div class="sc-tabs" role="tablist">${L.explore.tabs.map((t, i) => `<button type="button" role="tab" id="sct${i}" aria-controls="scp${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ""}>${esc(t.name)}</button>`).join("")}</div>
        ${L.explore.tabs.map((t, i) => `<div class="sc-cards${t.cards.length === 4 ? " four" : ""}" role="tabpanel" id="scp${i}" aria-labelledby="sct${i}"${i ? " hidden" : ""}>${t.cards.map(card).join("")}</div>`).join("")}
      </section>
      <section class="wrap sc-close"><h2>${esc(L.closer.title)}</h2><p class="sc-p">${words(L.closer.text)}</p>
        <div class="sc-spots"><div class="sc-spotpic">${pic(L.closer.img, L.closer.alt)}${L.closer.spots.map((s, i) => `<button type="button" style="--x:${s.x}%;--y:${s.y}%" data-i="${i}" aria-label="${esc(s.title)}" aria-expanded="${!i}"${i ? "" : ' class="on"'}><i></i></button>`).join("")}</div>
          <div class="sc-note" aria-live="polite"></div></div>
      </section>
      <section class="wrap sc-ways"><h2>${esc(L.ways.title)}</h2>
        <div class="sc-way"><div class="sc-waypic">${L.ways.list.map((w, i) => pic(w.img, w.alt, i ? "" : "on")).join("")}</div>
          <div class="sc-waylist">${L.ways.list.map((w, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}"${i ? "" : ' class="on"'}><b>${esc(w.title)}</b><span>${words(w.text)}</span></button>`).join("")}</div></div>
        <button type="button" class="sc-go sc-mid" data-go="start">${esc(L.go)}</button>
      </section>
      <section class="wrap sc-phone"><div>${pic(L.phone.img, L.phone.alt)}<div><h2>${esc(L.phone.title)}</h2><p>${words(L.phone.text)}</p><p class="sc-payrow" aria-label="Ways to pay">${L.phone.pay.map(x => `<span>${esc(x)}</span>`).join("")}</p></div></div></section>
      <section class="wrap sc-else"><h2>${esc(L.others.title)}</h2><div class="sc-cards">${L.others.cards.map(c => `<a class="sc-card sc-link" href="${c.href}"><img src="${c.img}" alt="" width="720" height="900" loading="lazy" decoding="async"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></a>`).join("")}</div></section>
      <section class="wrap sc-promise"><h2>${esc(L.promise.title)}</h2>${L.promise.text.map(p => `<p>${words(p)}</p>`).join("")}</section>`;
    // The old plain sections make way for these.
    [...main.children].forEach(n => { if (n !== top) n.remove(); });
    main.append(more);

    more.addEventListener("click", e => {
      const b = e.target.closest("[data-go]");
      if (!b) return;
      if (b.dataset.go === "wall") { turn(0); window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); return; }
      openOrder(true);
      if (b.dataset.go === "cartoon") setTimeout(() => { const c = document.getElementById("cartoonNowBtn"); if (c) { c.classList.add("sc-nudge"); setTimeout(() => c.classList.remove("sc-nudge"), 2600); } }, 700);
    });
    // Tabs
    const tabs = [...more.querySelectorAll(".sc-tabs button")];
    const pickTab = i => tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; document.getElementById("scp" + k).hidden = k !== i; });
    tabs.forEach((t, i) => { t.addEventListener("click", () => pickTab(i)); t.addEventListener("keydown", e => { const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -1; if (n >= 0 && n < tabs.length) { pickTab(n); tabs[n].focus(); } }); });
    // Dots on the close-up
    const spots = [...more.querySelectorAll(".sc-spots button")], note = more.querySelector(".sc-note");
    const spot = i => { spots.forEach((s, k) => { s.classList.toggle("on", k === i); s.setAttribute("aria-expanded", k === i); }); note.innerHTML = `<b>${esc(L.closer.spots[i].title)}</b><span>${words(L.closer.spots[i].text)}</span>`; };
    spots.forEach((s, i) => s.addEventListener("click", () => spot(i)));
    spot(0);
    // Ways to fill it
    const ways = [...more.querySelectorAll(".sc-waylist button")], wpics = [...more.querySelectorAll(".sc-waypic img")];
    ways.forEach((w, i) => w.addEventListener("click", () => { ways.forEach((x, k) => { x.classList.toggle("on", k === i); x.setAttribute("aria-pressed", k === i); }); wpics.forEach((x, k) => x.classList.toggle("on", k === i)); }));

    // ── Button that stays at the bottom of the phone ──
    const sticky = document.getElementById("stickyBuy");
    sticky.innerHTML = `<button type="button" class="sc-go"><span>${esc(L.go)}</span>${chev}</button>`;
    const sBtn = sticky.querySelector("button"), sWord = sBtn.querySelector("span");
    sBtn.addEventListener("click", () => openOrder(true));
    function stick() {
      const seen = n => { if (!n || n.hidden || !n.offsetParent) return false; const r = n.getBoundingClientRect(); return r.bottom > 60 && r.top < window.innerHeight - 20; };
      sWord.textContent = picture ? (L.back || "Back to my canvas") : L.go;
      sticky.classList.toggle("show", window.scrollY > 240 && !seen(go) && !seen(order));
    }
    window.addEventListener("scroll", stick, { passive: true });
    window.addEventListener("resize", stick);

    // Came back from the payment page, or followed a link straight to the form
    if (location.hash === "#order") openOrder(true);
    document.addEventListener("click", e => { const a = e.target.closest('a[href="#order"]'); if (a) { e.preventDefault(); openOrder(true); } });
    draw();
  };
})();
