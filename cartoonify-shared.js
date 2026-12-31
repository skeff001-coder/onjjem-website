// Christmas cartoon style is offered on every product until Boxing Day.
function ONJJEM_xmasSeason() { return false; } // Christmas style retired 19 Dec
// Giveaway entrants get the cartoon free until 30 Nov 2026 (server double-checks the email).
(function(){try{var g=JSON.parse(localStorage.getItem('onjjem_gw')||'null');if(g&&g.email&&Date.now()<Date.parse('2026-11-30T23:59:59Z')){window.ONJJEM_CARTOON_FREE=true;window.ONJJEM_GW_EMAIL=g.email;}}catch(e){}})();
// Bubble button styles, for pages that don't already load them through landing.css.
(function(){try{if(!getComputedStyle(document.documentElement).getPropertyValue("--bb").trim()&&!document.querySelector('link[href*="bubbles.css"],link[href*="landing.css"]')){var l=document.createElement("link");l.rel="stylesheet";l.href="/bubbles.css?v=20261231a";document.head.appendChild(l)}}catch(e){}})();
// New features on trial (Storybook, Combine 2 Photos, blanket rhymes and notes, the pet diary).
// While this is false, only someone who has opened a page with ?try=new sees them. ?try=off hides them again.
var ONJJEM_NEW_FOR_EVERYONE = false;
if (window.ONJJEM_NEW === undefined) window.ONJJEM_NEW = (function () { try { var t = new URLSearchParams(location.search).get("try"); if (t === "new") localStorage.setItem("onjjem_try", "1"); if (t === "off") localStorage.removeItem("onjjem_try"); return ONJJEM_NEW_FOR_EVERYONE || localStorage.getItem("onjjem_try") === "1"; } catch (e) { return ONJJEM_NEW_FOR_EVERYONE; } })();
// Free looks used today on this phone (each one costs us money to draw). The count never leaves the phone.
function ONJJEM_looks(add){var k="onjjem_looks",t=new Date().toISOString().slice(0,10),o=null;try{o=JSON.parse(localStorage.getItem(k)||"null")}catch(e){}if(!o||o.day!==t)o={day:t,n:0};if(add){o.n+=1;try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}}return o.n}
var ONJJEM_LOOKS_CARTOON_PAGE=3,ONJJEM_LOOKS_GIFT_PAGE=6;
function ONJJEM_bub(kind,icon,big,small,attrs){return '<button type="button" class="bb bb-'+kind+'" '+(attrs||"")+'><i aria-hidden="true">'+icon+'</i><span><b>'+big+'</b>'+(small?'<span class="bd"> — </span><small>'+small+'</small>':'')+'</span></button>'}
// ── Faster cartoons: send a smaller copy of the photo to the cartoon maker ──
// Phone photos are 2–5 MB; uploading that on mobile data and having the AI
// read it is most of the wait. The cartoon only needs ~1500px, so every
// /api/cartoonify request gets a shrunk JPEG. The original photo is still
// used for printing. While it works, the waiting text changes every few
// seconds so people can see it's still going.
(function () {
  if (window.__onjjemCartoonFetch) return;
  window.__onjjemCartoonFetch = true;
  const MAX = 1536, cache = new Map();
  function shrink(dataUrl) {
    if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image") || dataUrl.length < 400000) return Promise.resolve(dataUrl);
    if (cache.has(dataUrl)) return cache.get(dataUrl);
    const job = new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, MAX / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          const out = c.toDataURL("image/jpeg", 0.88);
          resolve(out.length < dataUrl.length ? out : dataUrl);
        } catch (e) { resolve(dataUrl); }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
    cache.set(dataUrl, job);
    return job;
  }
  const steps = ["Finding the faces… 🔍", "Drawing the outlines… ✏️", "Adding the colours… 🎨", "Adding the magic… ✨", "Nearly there… 🎁"];
  const realFetch = window.fetch.bind(window);
  window.fetch = async function (url, opts) {
    if (typeof url !== "string" || url.indexOf("/api/cartoonify") === -1 || !opts || typeof opts.body !== "string") return realFetch(url, opts);
    let body;
    try { body = JSON.parse(opts.body); } catch (e) { return realFetch(url, opts); }
    let i = 0;
    const tick = setInterval(() => {
      const notes = document.querySelectorAll(".cartoon-preview-overlay .cartoon-email-note");
      const n = notes[notes.length - 1];
      if (n && document.querySelector(".cartoon-preview-overlay .cartoon-preview-loading")) n.textContent = steps[Math.min(i++, steps.length - 1)];
    }, 2500);
    try {
      if (body && body.base64Image) {
        const small = await shrink(body.base64Image);
        if (small !== body.base64Image) { body.base64Image = small; body.mimeType = "image/jpeg"; }
      }
      return await realFetch(url, Object.assign({}, opts, { body: JSON.stringify(body) }));
    } finally { clearInterval(tick); }
  };
})();

// Pages can set window.ONJJEM_CARTOON_FREE = true to include the cartoon at no charge.
(function(){ var n = Date.now(); if (n >= Date.parse("2026-11-01T00:00:00Z") && n < Date.parse("2026-12-13T00:00:00Z")) window.ONJJEM_CARTOON_FREE = true; })(); // end date must match the server (routes/stripe.ts XMAS_FREE_CARTOON)
function ONJJEM_freeText(html) {
  if (!window.ONJJEM_CARTOON_FREE) return html;
  return html
    .replace(/,? for just £1\.99\./g, ", free with your order.")
    .replace(/ — for just £1\.99\./g, ", free with your order.")
    .replace(/you can still add a Custom Cartoon upgrade for £1\.99/g, "you can still add your free Custom Cartoon")
    .replace(/For just £1\.99, we'll add/g, "We'll add")
    .replace(/ — £1\.99/g, " (FREE)")
    .replace(/ for £1\.99/g, " (FREE)")
    .replace(/£1\.99/g, "FREE");
}
// ── ONJJEM Shared Cartoonify Flow ────────────────────────────────────────────
// Include this file on any product page with:
//   <script src="/cartoonify-shared.js"></script>
// after defining `const API_BASE = "https://onjjem-production-5ef8.up.railway.app";`
//
// Call ONJJEM_showPhotoPreview(photoBase64, mimeType, onProceed) once a customer
// has picked a photo. onProceed(finalOptions) is called when they're ready to
// check out — finalOptions is either null (no cartoon) or
// { addCartoon: true, confirmedCartoonBase64?: string } to merge into your
// existing checkout request body.

function ONJJEM_toDataUrlParts(photoBase64) {
  const mimeMatch = photoBase64.match(/^data:([^;]+);/);
  return mimeMatch ? mimeMatch[1] : "image/jpeg";
}

function ONJJEM_showPhotoPreview(photoBase64, onProceed) {
  const mimeType = ONJJEM_toDataUrlParts(photoBase64);
  const overlay = document.createElement("div");
  overlay.className = "cartoon-preview-overlay";
  overlay.innerHTML = ONJJEM_freeText(`
    <div class="cartoon-preview-card">
      <div class="cartoon-preview-title">Check Your Photo 👀</div>
      <p class="cartoon-email-note">Take a look — is everything in the frame the way you want it? Check nothing important is too close to the edge.</p>
      <img class="cartoon-preview-img" src="${photoBase64}" alt="Your uploaded photo" style="display:block; margin-bottom: 14px;">
      <button class="cartoon-btn-primary" data-role="looks-good" style="width:100%;">Looks Good — Continue →</button>
      <div style="margin-top: 10px;">
        <button class="cartoon-btn-secondary" data-role="choose-again" style="width:100%">Choose a Different Photo</button>
      </div>
    </div>
  `);
  document.body.appendChild(overlay);

  overlay.querySelector('[data-role="choose-again"]').addEventListener("click", () => {
    overlay.remove();
    // Caller is responsible for re-opening their own file picker if desired.
  });

  overlay.querySelector('[data-role="looks-good"]').addEventListener("click", () => {
    overlay.remove();
    ONJJEM_showCartoonOffer(photoBase64, mimeType, onProceed);
  });
}

function ONJJEM_showCartoonOffer(photoBase64, mimeType, onProceed) {
  // Pages can set window.ONJJEM_CARTOON_STYLE = "halloween" (or "christmas")
  // for a seasonal cartoon.
  let style = window.ONJJEM_CARTOON_STYLE || undefined;
  const isHalloween = style === "halloween";
  const isChristmas = style === "christmas";
  const canPick = true; // Classic (or the page's seasonal style) vs Royal
  const baseLabel = isHalloween ? "🎃 Halloween" : isChristmas ? "🎄 Christmas" : "✨ Classic";
  const baseStyle = style || "";
  let previewId;
  const overlay = document.createElement("div");
  overlay.className = "cartoon-preview-overlay";
  overlay.innerHTML = ONJJEM_freeText(`
    <div class="cartoon-preview-card">
      <div class="cartoon-sparkle-badge">${isHalloween ? "🎃 HALLOWEEN 🎃" : isChristmas ? "🎄 CHRISTMAS 🎄" : "✨ NEW ✨"}</div>
      <div class="cartoon-preview-title">${isHalloween ? "See Them as a Halloween Cartoon! 🎃" : isChristmas ? "See Them as a Christmas Cartoon! 🎄" : "See Yourself as a Cartoon! 🎨"}</div>
      <p class="cartoon-email-note cartoon-highlight">${isHalloween ? "We'll turn your photo into a cute Halloween cartoon, with a costume, pumpkins and a spooky moonlit night, for just £1.99." : isChristmas ? "We'll turn your photo into a cosy Christmas cartoon, with a Santa hat, fairy lights and falling snow, for just £1.99." : "Turn everyone in your photo into their own unique cartoon character — for just £1.99."}</p>
      <p class="cartoon-email-note">Free to preview first. No obligation, no risk — just tap below and see the magic.</p>
      ${canPick ? `<div data-role="stylepick" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 4px">
        <button type="button" data-style="${baseStyle}" class="cartoon-btn-secondary" style="border:2px solid #1c1c1e;font-weight:800">${baseLabel}</button>
        ${ONJJEM_xmasSeason() && !isChristmas && !isHalloween ? `<button type="button" data-style="christmas" class="cartoon-btn-secondary" style="font-weight:800">🎄 Christmas</button>` : ""}
        <button type="button" data-style="royal" class="cartoon-btn-secondary" style="font-weight:800">👑 Royal</button>
      </div><p class="cartoon-email-note" style="margin:0 0 4px;font-size:12px">Royal: crowns, velvet robes and a palace, for pets and people!</p>` : ""}
      ${ONJJEM_bub("cartoon bb-main", "🎨", "Turn my photo into a cartoon", "Preview free", 'data-role="generate" style="margin-top:12px"')}
      <div style="margin-top: 10px;">
        <button class="cartoon-btn-secondary" data-role="skip" style="width:100%">No Thanks, Just My Order</button>
      </div>
    </div>
  `);
  document.body.appendChild(overlay);

  overlay.querySelector('[data-role="skip"]').addEventListener("click", () => {
    overlay.remove();
    onProceed(null);
  });
  overlay.querySelectorAll('[data-role="stylepick"] button').forEach((btn) => btn.addEventListener("click", () => {
    style = btn.getAttribute("data-style") || undefined;
    overlay.querySelectorAll('[data-role="stylepick"] button').forEach((x) => { x.style.border = x === btn ? "2px solid #1c1c1e" : ""; });
    try { gtag("event", "cartoon_style", { style: style || "classic" }); } catch (e) {}
  }));

  overlay.querySelector('[data-role="generate"]').addEventListener("click", async () => {
    const card = overlay.querySelector(".cartoon-preview-card");
    card.innerHTML = ONJJEM_freeText(`
      <div class="cartoon-preview-title">Working our magic... ✨</div>
      <p class="cartoon-email-note">This takes a few seconds — creating your one-of-a-kind cartoon now.</p>
      <div class="cartoon-preview-loading"></div>
    `);
    try {
      const res = await fetch(`${API_BASE}/api/cartoonify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64Image: photoBase64, mimeType, watermark: true, style, web: true }),
      });
      const data = await res.json();
      if (data.base64Image) ONJJEM_looks(1);
      try { if (typeof gtag === "function") gtag("event", data.alreadyUsed ? "cartoon_preview_limit" : "cartoon_preview"); } catch (e) {}

      if (data.alreadyUsed) {
        card.innerHTML = ONJJEM_freeText(`
          <div class="cartoon-preview-title">You've used your free previews ✨</div>
          <p class="cartoon-email-note">No problem — you can still add a Custom Cartoon upgrade for £1.99 and see the real, unwatermarked result once your order is placed.</p>
          ${ONJJEM_bub("cartoon bb-main", "🎨", "Yes, add it", "Cartoon for £1.99", 'data-role="yes-blind" style="margin-top:12px"')}
          <div style="margin-top: 10px;">
            <button class="cartoon-btn-secondary" data-role="skip2" style="width:100%">No Thanks, Just My Order</button>
          </div>
        `);
        card.querySelector('[data-role="yes-blind"]').addEventListener("click", () => {
          overlay.remove();
          onProceed({ addCartoon: true });
        });
        card.querySelector('[data-role="skip2"]').addEventListener("click", () => {
          overlay.remove();
          onProceed(null);
        });
        return;
      }

      if (!res.ok || !data.base64Image) {
        throw new Error(data.details || data.error || "Could not generate preview");
      }

      previewId = data.previewId;
      const previewSrc = `data:${data.mimeType};base64,${data.base64Image}`;
      card.innerHTML = ONJJEM_freeText(`
        <div class="cartoon-preview-title">Here's your cartoon! ✨</div>
        <img class="cartoon-preview-img" src="${previewSrc}" alt="Your cartoon preview" style="display:block; margin:0 auto 14px; border-radius: 12px; max-height:44vh; max-height:44svh; width:auto; max-width:100%; object-fit:contain;">
        <p class="cartoon-email-note">This exact cartoon goes on your gift, in full quality.</p>
        ${ONJJEM_bub("cartoon bb-main", "🎨", "Yes, use this", "Cartoon for £1.99, no watermark", 'data-role="yes" style="margin-top:12px"')}
        <div style="margin-top: 10px;">
          <button class="cartoon-btn-secondary" data-role="no" style="width:100%">No Thanks, Use My Plain Photo</button>
        </div>
      `);

      card.querySelector('[data-role="yes"]').addEventListener("click", async () => {
        card.innerHTML = ONJJEM_freeText(`
          <div class="cartoon-preview-title">Locking in your cartoon... ✨</div>
          <p class="cartoon-email-note">One moment — preparing the full-quality version for your order.</p>
          <div class="cartoon-preview-loading"></div>
        `);
        try {
          const finalRes = await fetch(`${API_BASE}/api/cartoonify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ base64Image: photoBase64, mimeType, watermark: false, style, previewId }),
          });
          const finalData = await finalRes.json();
          if (!finalRes.ok || !finalData.base64Image) {
            throw new Error(finalData.error || "Could not prepare final cartoon");
          }
          overlay.remove();
          // Send the exact confirmed cartoon forward — checkout stores THIS
          // image directly rather than generating a fresh one later, so
          // what ships is guaranteed to match what the customer approved.
          onProceed({ addCartoon: true, confirmedCartoonBase64: finalData.base64Image });
        } catch (err) {
          card.innerHTML = ONJJEM_freeText(`
            <div class="cartoon-preview-title">Something went wrong</div>
            <p class="cartoon-email-note">We couldn't prepare the full-quality cartoon just now. You can continue with your order as a standard photo instead.</p>
            <button class="cartoon-btn-primary" data-role="continue-anyway" style="width:100%; margin-top:10px;">Continue With My Order</button>
          `);
          card.querySelector('[data-role="continue-anyway"]').addEventListener("click", () => {
            overlay.remove();
            onProceed(null);
          });
        }
      });
      card.querySelector('[data-role="no"]').addEventListener("click", () => {
        overlay.remove();
        onProceed(null);
      });
    } catch (err) {
      card.innerHTML = ONJJEM_freeText(`
        <div class="cartoon-preview-title">Couldn't generate a preview</div>
        <p class="cartoon-email-note">Something went wrong on our end. You can still continue with your order as a standard photo.</p>
        <button class="cartoon-btn-primary" data-role="continue-anyway" style="width:100%; margin-top:10px;">Continue With My Order</button>
      `);
      card.querySelector('[data-role="continue-anyway"]').addEventListener("click", () => {
        overlay.remove();
        onProceed(null);
      });
    }
  });
}

// ── Instant free cartoon (straight after upload, no buying needed) ──────────
// onDone({ addCartoon: true, confirmedCartoonBase64 }) when they choose to use it.
function ONJJEM_quickCartoon(photoBase64, onDone, chosen) {
  // Normal pages: ask Classic or Royal first (seasonal pages keep their own style).
  if (chosen === undefined) {
    const ps = window.ONJJEM_CARTOON_STYLE || "";
        const pick = document.createElement("div");
    pick.className = "cartoon-preview-overlay";
    pick.innerHTML = `<div class="cartoon-preview-card">
      <div class="cartoon-preview-title">Pick your cartoon</div>
      ${ONJJEM_xmasSeason() && ps !== "christmas" ? `<button class="cartoon-btn-primary" data-s="christmas" style="width:100%;margin-top:10px">🎄 Christmas cartoon</button>` : ""}
      ${ONJJEM_bub("cartoon", ps === "halloween" ? "🎃" : ps === "christmas" ? "🎄" : "✨", ps === "halloween" ? "Halloween" : ps === "christmas" ? "Christmas" : "Classic", "Like a character in an animated film", 'data-s="' + ps + '" style="margin-top:10px"')}
      ${ps === "christmas" ? `<button class="cartoon-btn-primary" data-s="" style="width:100%;margin-top:10px">✨ Classic cartoon</button>` : ""}
      ${window.ONJJEM_NEW ? ONJJEM_bub("cartoon", "🖌️", "Storybook", "Hand-painted in soft watercolour", 'data-s="storybook" style="margin-top:14px"') : ""}
      ${ONJJEM_bub("royal", "👑", "Royal", "Crowns, velvet robes and a palace", 'data-s="royal" style="margin-top:14px"')}
      <button class="cartoon-btn-secondary" data-s="x" style="width:100%;margin-top:16px">No thanks, keep my photo</button></div>`;
    document.body.appendChild(pick);
    pick.querySelectorAll("button").forEach((b) => b.onclick = () => {
      const v = b.getAttribute("data-s"); pick.remove();
      if (v === "x") return;
      try { gtag("event", "cartoon_style", { style: v || "classic" }); } catch (e) {}
      ONJJEM_quickCartoon(photoBase64, onDone, v);
    });
    return;
  }
  const mimeType = ONJJEM_toDataUrlParts(photoBase64);
  const style = chosen || undefined;
  window.ONJJEM_LAST_STYLE = style;
  const free = window.ONJJEM_CARTOON_FREE || window.ONJJEM_REGION === "us";
  const overlay = document.createElement("div");
  overlay.className = "cartoon-preview-overlay";
  overlay.innerHTML = `<div class="cartoon-preview-card">
      <div class="cartoon-preview-title">${style === "storybook" ? "Painting your picture…" : "Making your cartoon… ✨"}</div>
      <p class="cartoon-email-note">This takes a few seconds.</p>
      <div class="cartoon-preview-loading"></div></div>`;
  document.body.appendChild(overlay);
  const card = overlay.querySelector(".cartoon-preview-card");
  const close = () => overlay.remove();
  (async () => {
    try {
      let res = null, data = { alreadyUsed: true };
      if (ONJJEM_looks() < ONJJEM_LOOKS_GIFT_PAGE) {
        res = await fetch(`${API_BASE}/api/cartoonify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ base64Image: photoBase64, mimeType, watermark: true, style, web: true }) });
        data = await res.json();
        if (data.base64Image) ONJJEM_looks(1);
      }
      try { if (typeof gtag === "function") gtag("event", data.alreadyUsed ? "cartoon_preview_limit" : "cartoon_preview", { where: "instant" }); } catch (e) {}
      if (data.alreadyUsed) {
        // No more free looks today. In the UK they can still buy the cartoon and put it on their gift with nothing extra to pay.
        card.innerHTML = `<div class="cartoon-preview-title">That's today's free looks</div>
          <p class="cartoon-email-note">${free ? "Come back tomorrow for more, or order with your photo just as it is." : "Still want this one? Buy the cartoon for £1.99, then put it on your gift at no extra cost."}</p>
          ${free ? "" : ONJJEM_bub("cartoon bb-main", "🎨", "Get this cartoon", "£1.99, then free on your gift", 'data-role="buy"')}
          <button class="cartoon-btn-secondary" data-role="ok" style="width:100%;margin-top:14px">${free ? "OK" : "No thanks, keep my photo"}</button>`;
        card.querySelector('[data-role="ok"]').onclick = close;
        const buy = card.querySelector('[data-role="buy"]');
        if (buy) buy.onclick = async () => {
          buy.disabled = true;
          try { sessionStorage.setItem("onjjem_start_photo", typeof ONJJEM_limitSize === "function" ? await ONJJEM_limitSize(photoBase64, 1536) : photoBase64); } catch (e) {}
          location.href = "/cartoon?go=1";
        };
        return;
      }
      if (data.noImage) {
        card.innerHTML = `<div class="cartoon-preview-title">This photo can't be cartooned</div>
          <p class="cartoon-email-note">Our cartoon tool couldn't use this photo. Try a different photo, or keep your original photo. It prints perfectly as it is.</p>
          <button class="cartoon-btn-primary" data-role="ok" style="width:100%;margin-top:10px">OK</button>`;
        card.querySelector('[data-role="ok"]').onclick = close;
        return;
      }
      if (!res.ok || !data.base64Image) throw new Error("preview failed");
      const src = `data:${data.mimeType};base64,${data.base64Image}`;
      card.innerHTML = `<div class="cartoon-preview-title">${style === "storybook" ? "Here's your painting!" : "Here's your cartoon! ✨"}</div>
        <img class="cartoon-preview-img" src="${src}" alt="Your cartoon preview" style="display:block;margin:0 auto 12px;border-radius:12px;max-height:44vh;max-height:44svh;width:auto;max-width:100%;object-fit:contain">
        ${ONJJEM_bub("cartoon bb-main", "🎨", "Yes, use this", free ? "Free with your gift. The mark won't be printed" : "£1.99 extra. The mark won't be printed", 'data-role="use"')}
        <button class="cartoon-btn-secondary" data-role="share" style="width:100%;margin-top:16px">Share it with friends</button>
        <button class="cartoon-btn-secondary" data-role="no" style="width:100%;margin-top:10px">No thanks, keep my photo</button>`;
      card.querySelector('[data-role="share"]').onclick = () => ONJJEM_shareCartoon(src);
      card.querySelector('[data-role="no"]').onclick = close;
      card.querySelector('[data-role="use"]').onclick = () => {
        close();
        onDone({ addCartoon: true, previewId: data.previewId, previewSrc: src, kind: style === "storybook" ? "storybook" : "" });
        // Take the customer straight to the buy buttons, so they know what to do next.
        setTimeout(() => {
          const b = document.getElementById("basketBtn") || document.getElementById("buyBtn");
          if (b && b.scrollIntoView) b.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 700);
      };
    } catch (e) {
      card.innerHTML = `<div class="cartoon-preview-title">Couldn't make a preview</div><p class="cartoon-email-note">Please try again, or try a brighter photo with clear faces.</p><button class="cartoon-btn-primary" data-role="ok" style="width:100%">OK</button>`;
      card.querySelector('[data-role="ok"]').onclick = close;
    }
  })();
}

// Share the preview with a small "made free at onjjem.com" strip, so friends find us.
async function ONJJEM_shareCartoon(src, painting) {
  try { if (typeof gtag === "function") gtag("event", "cartoon_share"); } catch (e) {}
  const site = window.ONJJEM_REGION === "us" ? "onjjem.com/us" : "onjjem.com";
  const pageUrl = location.origin + location.pathname + "?utm_source=share&utm_medium=cartoon";
  const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });
  const w = img.width, strip = Math.round(w * 0.11);
  const c = document.createElement("canvas"); c.width = w; c.height = img.height + strip;
  const x = c.getContext("2d");
  x.drawImage(img, 0, 0);
  x.fillStyle = "#14110d"; x.fillRect(0, img.height, w, strip);
  x.fillStyle = "#F3D078"; x.textAlign = "center"; x.textBaseline = "middle";
  x.font = `bold ${Math.round(strip * 0.42)}px system-ui, sans-serif`;
  x.fillText(`Make yours at ${site}`, w / 2, img.height + strip / 2);
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.9));
  const file = new File([blob], "my-cartoon.jpg", { type: "image/jpeg" });
  const text = painting ? `Look at our painting ♥ Make yours at ${site}` : `Look at my cartoon! 😂 Make yours at ${site}`;
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text, url: pageUrl }); return; }
    if (navigator.share) { await navigator.share({ text, url: pageUrl }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "my-cartoon.jpg"; document.body.appendChild(a); a.click(); a.remove();
}

// The full-quality (unwatermarked) version of a preview, made at checkout time.
// exact = only the picture they saw will do (paintings made from two photos can't be made again from one).
async function ONJJEM_finalCartoon(photoBase64, previewId, exact) {
  const r = await fetch(`${API_BASE}/api/cartoonify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ base64Image: photoBase64, mimeType: ONJJEM_toDataUrlParts(photoBase64), watermark: false, style: window.ONJJEM_LAST_STYLE || window.ONJJEM_CARTOON_STYLE || undefined, previewId, exact: exact || undefined }) });
  const d = await r.json();
  if (!r.ok || !d.base64Image) throw Object.assign(new Error("the cartoon couldn't be prepared"), { expired: !!d.expired });
  return d.base64Image;
}
