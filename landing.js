// Funnel tracking for Google Analytics: photo_added (a photo was chosen) and begin_checkout (went to payment).
(function(){try{var f=window.fetch;if(f&&!f.__onj){var w=function(u,o){try{var s=String((u&&u.url)||u);if(/\/api\/stripe\/(cart-)?checkout/.test(s)&&window.gtag)gtag('event','begin_checkout',{page:location.pathname});}catch(e){}return f.apply(this,arguments)};w.__onj=1;window.fetch=w;}
document.addEventListener('change',function(e){var t=e.target;if(t&&t.type==='file'&&t.files&&t.files.length&&window.gtag)gtag('event','photo_added',{page:location.pathname});},true);}catch(e){}})();
// ── ONJJEM landing page engine ───────────────────────────────────────────────
// Used by mug.html, magnets.html, blanket.html (and the promo/reviews on
// index.html + tiktok.html). Each product page sets window.PAGE = {...} and
// has an empty <div id="app"></div>.

const API_BASE = "https://onjjem-production-5ef8.up.railway.app";
// Giveaway entrants get the cartoon free until 30 Nov 2026 (server double-checks the email).
(function(){try{var g=JSON.parse(localStorage.getItem('onjjem_gw')||'null');if(g&&g.email&&Date.now()<Date.parse('2026-11-30T23:59:59Z')){window.ONJJEM_CARTOON_FREE=true;window.ONJJEM_GW_EMAIL=g.email;}}catch(e){}})();

// ── EDIT THESE TWO THINGS IN ONE PLACE ──────────────────────────────────────
// 1. The current offer. The code MUST exist in Stripe as a *promotion code*
//    (Stripe → Product catalogue → Coupons → create coupon → add promotion code).
//    Set active:false to hide the offer everywhere.
const ONJJEM_PROMO = {
  active: false,
  code: "XMAS15",
  headline: "Plus 15% off everything",
  small: "Enter the code at checkout. Ends 30 November."
};

// 2. Real customer reviews only. Add new ones to the top as they come in.
//    (Also add a short line to reviews-strip.js, the rotating quote on the homepages and /cartoon.)
const ONJJEM_REVIEWS = [
  { name: "Louise", bought: "Blanket and wrapping paper", text: "Easy to order from, fast delivery and great quality. I ordered a blanket and the wrapping paper with my son's face on, both good quality products." },
  { name: "Worz", bought: "Personalised gifts", text: "Very professional, fast and friendly. Good communication, would recommend to anyone. Very happy with all my purchases." },
  { name: "Lee Jones", bought: "Personalised gift", text: "Brilliant product... & well worth the money. Extremely happy with my order & I recommend anybody to purchase this." }
];
const ONJJEM_TRUSTPILOT = "https://uk.trustpilot.com/review/onjjem.com";
// ─────────────────────────────────────────────────────────────────────────────


// ── "About this item" facts, by SKU prefix (from Prodigi's product lists) ──
const ONJJEM_CLOTHES_CARE = "Wash inside out on cold, tumble dry low, and don't iron over the print.";
const ONJJEM_DETAILS = [
  ["tote-canvas", ["Strong canvas tote bag, 36×47cm", "Your picture is printed on the front", "Made in the UK"]],
  ["trick-bag", ["Light woven tote bag, 42×37cm, with long 65cm handles", "Your picture is printed on the front", "Big enough for a whole night of trick-or-treating", "Made in the UK"]],
  ["US-TOTE", ["17×18″ woven tote bag: your picture is woven into the fabric", "Lined, with double-stitched seams and cotton webbing straps", "The picture shows on both sides", "Made in the USA"]],
  ["US-KTEE", ["Gildan Softstyle youth T-shirt", "100% ring-spun cotton: soft and light (Sport Grey has a little polyester)", "Your photo or cartoon is printed on the front in full color", "Youth sizes: XS fits about 4–5, S 6–8, M 10–12, L 14–16, XL 18–20", ONJJEM_CLOTHES_CARE]],
  ["US-TTEE", ["Rabbit Skins toddler T-shirt", "100% combed ring-spun cotton, soft on little ones' skin", "Printed on the front in full color", "Sizes 2T to 5/6", ONJJEM_CLOTHES_CARE]],
  ["US-BTEE", ["Rabbit Skins baby T-shirt", "100% combed ring-spun cotton", "Envelope shoulders for easy on and off", "Printed on the front in full color", ONJJEM_CLOTHES_CARE]],
  ["US-ATEE", ["District classic unisex T-shirt", "100% ring-spun cotton, soft and light (heather colors are a cotton mix)", "Printed on the front in full color", "True to size. If you're between sizes, go up one", ONJJEM_CLOTHES_CARE]],
  ["US-AHOOD", ["Gildan Heavy Blend pullover hoodie", "50% cotton, 50% polyester fleece: warm and cozy", "Double-lined hood with drawstring, front pouch pocket, ribbed cuffs and waistband", "Classic unisex fit. If you're between sizes, go up one", "Printed on the front in full color", ONJJEM_CLOTHES_CARE]],
  ["US-KHOOD", ["Gildan Heavy Blend youth pullover hoodie", "50% cotton, 50% polyester fleece: warm and cozy", "Hood, front pouch pocket, ribbed cuffs and waistband", "Youth sizes: S fits about 6–8, M 10–12, L 14–16, XL 18–20", "Printed on the front in full color", ONJJEM_CLOTHES_CARE]],
  ["US-KSWEAT", ["Gildan Heavy Blend youth crew-neck sweatshirt", "50% cotton, 50% polyester fleece: warm and cozy", "Ribbed collar, cuffs and waistband", "Youth sizes: XS fits about 4–5, S 6–8, M 10–12, L 14–16, XL 18–20", "Printed on the front in full color", ONJJEM_CLOTHES_CARE]],
  ["XSWEAT-AD", ["AWDis crew-neck sweatshirt", "80% cotton, 20% polyester with a soft brushed fleece inside", "Ribbed collar, cuffs and waistband", "Unisex fit, S to 2XL", "Printed on the front in full colour", ONJJEM_CLOTHES_CARE]],
  ["XSWEAT-KD", ["AWDis kids' crew-neck sweatshirt", "80% cotton, 20% polyester with a soft brushed fleece inside", "Ribbed collar, cuffs and waistband", "Ages 3–4 up to 12–13", "Printed on the front in full colour", ONJJEM_CLOTHES_CARE]],
  ["BODY-UK", ["Rabbit Skins baby bodysuit (style 4424)", "100% ring-spun cotton fine jersey", "Lap shoulders and poppers underneath for easy changes", "Printed on the front in full colour", "Newborn to 18–24 months", ONJJEM_CLOTHES_CARE]],
  ["TEE-STTK184", ["Stanley/Stella kids' T-shirt", "100% organic ring-spun cotton", "Printed on the front in full colour", "Ages 3–4 up to 12–14", ONJJEM_CLOTHES_CARE]],
  ["US-MUG", ["White ceramic mug: 11oz, or 15oz for the big one", "Your picture wraps around the mug in full color", "Hand wash to keep the colors bright for longest"]],
  ["US-TUMB20", ["20oz (600ml) copper-lined, vacuum-insulated stainless steel tumbler", "Comes with a stainless steel straw", "Keeps drinks cold or hot for hours", "Your picture is printed around the tumbler", "Hand wash only"]],
  ["US-TUMB22", ["22oz (650ml) vacuum-insulated stainless steel tumbler", "Keeps drinks cold or hot for hours", "Your picture is printed around the tumbler", "Hand wash only"]],
  ["US-BOTTLE32", ["32oz (950ml) vacuum-insulated water bottle", "Keeps drinks cold for hours", "Your picture is printed around the bottle", "Hand wash only"]],
  ["US-BLANKET", ["Premium soft fleece throw blanket", "Your picture is printed edge to edge on the front", "Machine wash cold, gentle cycle, tumble dry low"]],
  ["US-SPREAD", ["Quilted polyester bedspread with a chevron stitch pattern", "Your picture is printed across the top, with a gray back and hemmed edges", "Machine wash cold, gentle cycle, tumble dry low"]],
  ["US-CURTAIN-LINER", ["71×74″ polyester shower curtain with 12 button holes for hooks", "Comes with a waterproof PVC liner", "Hooks not included"]],
  ["US-CURTAIN", ["71×74″ polyester shower curtain with 12 button holes for hooks", "Use with a liner (or choose the version with a liner included)", "Hooks not included"]],
  ["US-PILLOWCASE", ["Standard size 30×22″ pillowcase", "Soft microfiber: your picture on the front, brushed taupe back", "Machine wash cold"]],
  ["US-CANDLE", ["11oz apothecary-style glass jar candle", "Two scents: Ocean Mist & Moss, or White Tea & Fig", "Your picture is printed on the label"]],
  ["US-CLOCK", ["10″ round wall clock with a wooden frame (black, white or natural)", "Your picture is the clock face, with black hands"]],
  ["US-PRINT", ["Archival professional photo paper with a luster finish", "Ships flat and unframed, ready for your frame"]],
  ["US-POSTER", ["Enhanced matte art paper, 200gsm", "Ships unframed"]],
  ["US-MOUSEMAT", ["8×10″ mouse mat", "Anti-slip base, smooth printed top"]],
  ["US-GOLF", ["Pack of 6 standard golf balls", "The same picture printed on each ball"]],
  ["US-PADDLE", ["Pickleball paddle (the set has two)", "Your picture is printed on the paddle face"]],
];
function ONJJEM_detailsFor(sku) {
  const hit = ONJJEM_DETAILS.find(([p]) => String(sku || "").startsWith(p));
  return hit ? hit[1] : null;
}

function onjjemGa() { if (typeof gtag === "function") { try { gtag.apply(null, arguments); } catch (e) {} } }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
// US shop pages set window.ONJJEM_REGION = "us" before loading this file.
// Phones and tablets get "from my phone"; laptops and desktops get "from my computer".
function ONJJEM_pickLabel() { const touch = window.matchMedia && matchMedia("(pointer: coarse)").matches; return touch ? "📷 Choose from my phone" : "🖼️ Choose a photo from my computer"; }
function ONJJEM_isUS() { return window.ONJJEM_REGION === "us"; }
function money(p) { return (ONJJEM_isUS() ? "$" : "£") + Number(p).toFixed(2); }
function ONJJEM_cur() { return ONJJEM_isUS() ? "USD" : "GBP"; }
function ONJJEM_home() { return ONJJEM_isUS() ? "/us/" : "/"; }
// Ready-made pictures: pick a number of columns that fills every row, so there are no gaps.
function ONJJEM_gridCls(n) { return n <= 4 ? " dg" + n : (n % 5 && n % 4 === 0 ? " dg4x" : ""); }
function ONJJEM_deliveryWord() { return ONJJEM_isUS() ? "free US shipping" : "free UK delivery"; }
// ── New Year 2027. Each date is when that bit disappears by itself, so nothing needs taking down. ──
const ONJJEM_NY = { hook: Date.parse("2027-01-11T00:00:00Z"), printing: Date.parse("2027-01-04T00:00:00Z"), calendar: Date.parse("2027-02-01T00:00:00Z") };
function ONJJEM_calendarSeason() { return Date.now() < ONJJEM_NY.calendar; }
function ONJJEM_nyNote() { return !ONJJEM_isUS() && Date.now() < ONJJEM_NY.printing ? "New Year orders go to print from Monday 4 January." : ""; }
function ONJJEM_nyBar() {
  if (ONJJEM_isUS()) return "";
  if (!/^\/(index\.html)?$/.test(location.pathname)) return ONJJEM_nyNote() ? `<div class="ny-bar">${ONJJEM_nyNote()}</div>` : "";
  return Date.now() < ONJJEM_NY.hook ? `<div class="ny-bar"><span class="ny-long">Don't let your 2026 memories stay trapped on your phone. </span>Turn your favourite moments into 2027 keepsakes ✨</div>` : "";
}
// The shop buttons: pay = solid, basket and cartoon = bordered (styles in bubbles.css).
// The "bd" bits are the dash (or brackets) between the two halves, so the words never run together when read out or copied.
function ONJJEM_bubble(icon, big, small, brackets) { return `${icon ? `<i aria-hidden="true">${icon}</i>` : ""}<span><b>${big}</b>${small ? `<span class="bd">${brackets ? " (" : " — "}</span><small>${small}</small>${brackets ? `<span class="bd">)</span>` : ""}` : ""}</span>`; }
function ONJJEM_payWords() { try { if (window.ApplePaySession && ApplePaySession.canMakePayments()) return "Apple Pay or Card"; } catch (e) {} return "Secure Card Payment"; }
// Christmas special: the cartoon is free on every UK gift from 1 Nov to 12 Dec.
function ONJJEM_xmasFree() { const t = Date.now(); return t >= Date.parse("2026-11-01T00:00:00Z") && t < Date.parse("2026-12-13T00:00:00Z"); }
if (ONJJEM_xmasFree()) window.ONJJEM_CARTOON_FREE = true;
// After the 12 Dec cut-off, old "Order by 12 December" lines are rewritten on every page,
// so nothing still promises Christmas delivery or a free cartoon that has ended.
(function () {
  const CUT = Date.parse("2026-12-12T15:55:00Z"), LATE = Date.parse("2026-12-19T23:59:59Z"), END = Date.parse("2026-12-26T00:00:00Z");
  return; // Christmas delivery wording retired 19 Dec
  if (Date.now() <= CUT || /^\/us(\/|$)/.test(location.pathname)) return;
  const msg = () => {
    const t = Date.now();
    if (t >= END) return "";
    if (t <= LATE) return "Free delivery may now arrive after Christmas. Some gifts can still go by Late Christmas delivery at checkout.";
    return "Orders placed now will arrive after Christmas.";
  };
  const RULES = [
    [/Order by 12 December (?:for the best chance of (?:free UK delivery before Christmas|Christmas delivery)(?: Day)?|for Christmas(?: delivery)?|to be safe)\.?/g, msg],
    [/Order by mid-December for Christmas\.?/g, msg],
    [/\(FREE until 12 Dec, then £1\.99\)/g, (m) => ONJJEM_xmasFree() ? m : "(+£1.99)"],
    [/it's FREE until 12 December \(then £1\.99\)/g, (m) => ONJJEM_xmasFree() ? m : "it's just £1.99"],
  ];
  const fix = (s) => {
    if (typeof s !== "string" || (s.indexOf("12 Dec") < 0 && s.indexOf("mid-December") < 0)) return s;
    let out = s;
    for (const [re, f] of RULES) out = out.replace(re, (m) => f(m));
    if (out === s) return s;
    return out.replace(/ {2,}/g, " ").replace(/ +([.,])/g, "$1");
  };
  window.ONJJEM_fixXmasText = fix;
  const deep = (o, d) => {
    if (!o || d > 6) return o;
    if (typeof o === "string") return fix(o);
    if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) o[i] = deep(o[i], d + 1); return o; }
    if (typeof o === "object") for (const k of Object.keys(o)) o[k] = deep(o[k], d + 1);
    return o;
  };
  try { if (window.PAGE) deep(window.PAGE, 0); } catch (e) {}
  const walk = (root) => {
    if (!root) return;
    if (root.nodeType === 3) { const v = fix(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; return; }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) { const v = fix(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  };
  const run = () => {
    walk(document.body);
    const x = document.getElementById("xmasTxt");
    if (x && /12 December/.test(x.textContent)) { const m = msg(); x.textContent = m ? "🎄 " + m + " Delivery dates are estimates and cannot be guaranteed." : ""; }
  };
  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(run, 0); setTimeout(run, 1500);
    try { new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(walk))).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  });
})();
// The cartoon is free in the US shop and on Christmas sweatshirts.
// Mirrors the server (routes/stripe.ts): a page's "free cartoon" flag only counts for these products.
function ONJJEM_freeFlagSku(sku) { sku = String(sku || ""); return sku.startsWith("TEE-STTK184-") || sku.startsWith("trick-bag") || ["halloween-fridge-pack", "halloween-pocket-pack", "magic-mug", "magnet-fridge-3x2", "wud-sticker-small"].includes(sku); }
function ONJJEM_cartoonFee(sku, item) { if (ONJJEM_xmasFree()) return 0; return ONJJEM_isUS() || String(sku || "").startsWith("XSWEAT-") || (((item && item.cartoonFree) || (!item && window.ONJJEM_CARTOON_FREE)) && ONJJEM_freeFlagSku(sku)) ? 0 : 1.99; }


// Last order dates for UK Christmas delivery, per product (Prodigi published dates, 4 Dec 2026). Default 12 Dec.
const ONJJEM_UK_CUTOFFS = [];
// After free delivery ends (12 Dec), these gifts can still arrive for Christmas with paid Express (+£7.99 at checkout). Must match the server.
const ONJJEM_LATE = [
  [/^XSWEAT-AD-/, "2026-12-14", "14 December"],
  [/^mug-11oz$/, "2026-12-16", "16 December"],
  [/^giftwrap-roll2$/, "2026-12-17", "17 December"],
  [/^(canvas-stretched-a5|canvas-stretched-a4)$/, "2026-12-18", "18 December"],
  [/^(card-7x5|card-giant-a4)$/, "2026-12-17", "17 December"],
];
function ONJJEM_lateFor(sku) {
  for (const [re, iso, label] of ONJJEM_LATE) if (re.test(String(sku || ""))) return { end: Date.parse(iso + "T23:59:59Z"), label };
  return null;
}
function ONJJEM_cutoffFor(sku) {
  if (ONJJEM_isUS()) {
    // Prodigi US-made last order dates (4 Dec 2026): hoodies, tees, kids' sweatshirts and mugs 10 Dec; tapestries, blankets, cushions 8 Dec.
    // Anything not checked yet gets the safe date, 8 Dec.
    if (/^US-(AHOOD|KHOOD|KSWEAT|ATEE|BTEE|KTEE|TTEE|MUG-)/.test(String(sku || ""))) return { end: Date.parse("2026-12-01T00:00:00Z"), label: "December 10" };
    return { end: Date.parse("2026-12-01T00:00:00Z"), label: "December 8" };
  }
  for (const [re, iso, label] of ONJJEM_UK_CUTOFFS) if (re.test(String(sku || ""))) return { end: Date.parse(iso + "T23:59:59Z"), label };
  return { end: Date.parse("2026-12-12T15:55:00Z"), label: "12 December" };
}

function ONJJEM_countdownHtml() {
  return ""; // Christmas countdown retired 19 Dec
  if (ONJJEM_isUS()) return "";
  const t = Date.now(), end = Date.parse("2026-12-25T00:00:00Z");
  if (t >= end) return "";
  const last = Date.parse("2026-12-12T15:55:00Z");
  const sleeps = Math.max(1, Math.ceil((end - t) / 864e5));
  const left = Math.ceil((last - t) / 864e5);
  const dl = t <= last ? ` · ⏰ ${left <= 1 ? "LAST DAY" : left + " days left"} to order` : ` · 🎁 <a href="/gift-cards" style="color:inherit;text-decoration:underline">Gift e-cards arrive instantly</a>`;
  return `<div class="xm-countdown">🎅 <b>${sleeps} ${sleeps === 1 ? "sleep" : "sleeps"} to Christmas</b>${dl}</div>`;
}

// Late Christmas delivery line (13-19 Dec), listing only the options still open today.
function ONJJEM_lateBar(t) {
  const late = [["adult Christmas jumpers", "14 Dec", "2026-12-14T23:59:59Z"], ["11oz mugs", "16 Dec", "2026-12-16T23:59:59Z"], ["2m wrapping roll &amp; cards", "17 Dec", "2026-12-17T23:59:59Z"], ["A5 &amp; A4 canvases", "18 Dec", "2026-12-18T23:59:59Z"]]
    .filter(x => t <= Date.parse(x[2])).map(x => `${x[0]} by ${x[1]}`);
  const parts = [`🎁 <a href="/gift-cards" style="color:inherit;text-decoration:underline"><b>Gift e-cards</b></a> arrive by email in minutes, never too late`];
  if (late.length) parts.push(`🎄 Missed the Christmas cut-off? <b>Late Christmas delivery +£7.99</b> at checkout (only on some gifts): ${late.join(" · ")}`);
  parts.push(`${late.length ? "" : "🎄 Missed the Christmas cut-off? "}<b>Next-day delivery +£14.99</b> on cards &amp; the 2m wrapping roll until 19 Dec`);
  return parts.join(" · ");
}

function ONJJEM_offerBarHtml() {
  return ""; // Christmas offer bar retired 19 Dec
  const t = Date.now(), us = ONJJEM_isUS();
  if (t >= Date.parse("2026-11-01T00:00:00Z") && t < Date.parse("2026-12-25T00:00:00Z")) {
    const last = Date.parse(us ? "2026-12-01T00:00:00Z" : "2026-12-12T15:55:00Z");
    const free = us ? "Cartoon always FREE" : "FREE Christmas cartoon on every gift";
    const msg = t <= last ? `🎄 ${free} · Order by ${us ? "December 8 (hoodies, T-shirts &amp; mugs: December 10)" : "12 December"} for the best chance of Christmas delivery`
      : false ? ONJJEM_lateBar(t)
      : `🎄 Too late for delivery? <a href="${us ? "/us/gift-cards" : "/gift-cards"}" style="color:inherit;text-decoration:underline">Send a gift card instantly</a>`;
    return `<div class="offer-bar">${msg}</div>`;
  }
  if (!ONJJEM_PROMO.active) return "";
  return `<div class="offer-bar">${ONJJEM_PROMO.headline} — use code <code>${esc(ONJJEM_PROMO.code)}</code></div>`;
}

function ONJJEM_reviewsHtml() {
  // US visitors only see reviews of things the US shop sells (no magic mug).
  const list = ONJJEM_REVIEWS;
  if (!list.length) return "";
  return `
  <section class="l-section wrap">
    <h2>What customers say on Trustpilot</h2>
    <div class="reviews">
      ${list.map(r => `
        <div class="review">
          <div class="stars">★★★★★</div>
          <p>“${esc(r.text)}”</p>
          <div class="who">${esc(r.name)} · ${esc(r.bought)}${ONJJEM_isUS() ? " · UK customer" : ""}</div>
        </div>`).join("")}
    </div>
    <p style="text-align:center;margin-top:1rem"><a href="${ONJJEM_TRUSTPILOT}" target="_blank" rel="noopener" style="color:var(--gold,#d4af37)">Read all our reviews on Trustpilot →</a></p>
  </section>`;
}


// ── Gift search: live suggestions from the first few letters ("mag" → magnets) ──
const ONJJEM_GIFTS_UK = [
  ["Turn a photo into a cartoon", "/cartoon", "cartoon caricature portrait pet family photo animated"],
  ["2027 photo calendar", "/calendar", "calendar 2027 wall planner year month"],
  ["Gallery canvases", "/canvas", "canvas print wall art stretched photo"],
  ["Fridge magnets", "/magnets", "magnet fridge photo grid acrylic"],
  ["Jemzsaw: find-Jemzi photo jigsaw", "/jemzsaw", "jemzsaw jigsaw puzzle game family hedgehog jemzi"],
  ["Metal pet tag (name & phone)", "/pet-tag", "pet tag dog tag cat collar name id identity"],
  ["Personalised pet bandana", "/pet-bandana", "pet dog cat bandana scarf collar puppy"],
  ["Face wrapping paper (your photo all over it)", "/giftwrap", "wrapping paper gift wrap christmas face wrap present paper roll"],
  ["Photo phone cases (iPhone & Samsung)", "/phone-case", "phone case iphone samsung galaxy cover mobile"],
  ["Glass chopping boards", "/chopping-board", "chopping cutting board glass kitchen chef cheese"],
  ["✨ Magic Reveal mug (colour-changing)", "/mug", "mug cup magic colour color changing heat reveal tea coffee"],
  ["Photo mugs", "/mug", "mug cup tea coffee photo 11oz 15oz"],
  ["Luxury photo throws (fleece blankets)", "/blanket", "blanket throw fleece sofa bed cosy"],
  ["Scenic fine art prints", "/scenic-prints", "print poster scenery landscape fine art wall art santorini highlands amalfi"],
  ["Giant posters & wall stickers", "/poster-sale", "poster giant wall sticker decal a1 a2 a3"],
  ["Photo prints & postcards", "/prints", "print photo postcard 6x4 frame"],
  ["Peel & Go photo frames", "/photo-tiles", "frame tile peel stick wall photo"],
  ["Cushions", "/cushions", "cushion pillow sofa"],
  ["Towels", "/cushions", "towel beach bath"],
  ["Photo tote bags", "/tote", "tote bag shopping canvas"],
  ["Baby reveal mug (it's a boy / girl)", "/baby-reveal", "baby gender reveal pregnancy announcement mug"],
  ["Photo mouse mats", "/mousemat", "mouse mat mousepad desk computer"],
  ["Coasters, tea towels & aprons", "/household.html", "coaster tea towel apron kitchen"],
  ["Photo water bottles", "/water-bottle", "water bottle flask drink steel"],
  ["Kids football tees", "/football", "football soccer kit shirt kids"],
  ["Kids t-shirts, jigsaws & cards", "/kids.html", "kids children tshirt tee shirt jigsaw puzzle card"],
  ["Cartoon stickers", "/stickers", "sticker cartoon decal"],
  ["Photo pin badges", "/badges", "badge pin button"],
  ["Temporary photo tattoos & patches", "/frames-gifts.html", "tattoo tattoos temporary patch iron on"],
  ["Gift e-cards", "/gift-cards.html", "gift card voucher present"]
];
const ONJJEM_GIFTS_US = [
  ["2027 photo calendar", "/us/calendar", "calendar 2027 wall planner year month"],
  ["Canvas prints", "/us/canvas", "canvas print wall art stretched photo"],
  ["Wall tapestries (scenery or your photo)", "/us/tapestry", "tapestry wall hanging scenery landscape santorini alps"],
  ["Photo fleece blankets", "/us/blanket", "blanket throw fleece cozy"],
  ["Photo bedspreads", "/us/bedspread", "bedspread bed cover quilt twin queen king"],
  ["Shower curtains", "/us/shower-curtain", "shower curtain bathroom beach"],
  ["Woven photo tote bags", "/us/tote", "tote bag shopping"],
  ["Photo wall clocks", "/us/clock", "clock wall time"],
  ["Photo candles", "/us/candle", "candle jar scented"],
  ["Photo prints & giant posters", "/us/prints", "print poster photo wall art"],
  ["Photo mugs", "/us/mug", "mug cup coffee tea"],
  ["Tumblers & water bottles", "/us/tumbler", "tumbler bottle water drink straw"],
  ["Photo mouse mats", "/us/mousemat", "mouse mat mousepad desk"],
  ["Trick-or-treat pillowcase", "/us/pillowcase", "pillowcase pillow candy trick treat"],
  ["Photo T-shirts & hoodies", "/us/tshirts", "tshirt tee shirt hoodie kids baby adult"],
  ["Photo golf balls", "/us/golf", "golf ball"],
  ["Photo pickleball paddles", "/us/pickleball", "pickleball paddle"]
];
function ONJJEM_searchHtml() {
  return `<form class="l-search" role="search" onsubmit="return ONJJEM_search(event)"><input id="gsearch" type="search" placeholder="Search gifts: mug, blanket, tote…" autocomplete="off" enterkeyhint="search" aria-label="Search gifts" oninput="ONJJEM_search(event)" onfocus="ONJJEM_search(event)"><div id="gsuggest" class="l-suggest" role="listbox"></div></form>`;
}
(function () {
  const norm = x => String(x || "").toLowerCase().replace(/&amp;/g, "&").replace(/[^a-z0-9 ]/g, " ");
  const compact = x => norm(x).replace(/ /g, "");
  // One typo allowed in longer words ("magents" → magnets).
  const near = (a, b) => {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, e = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++e > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; } else { i++; j++; }
    }
    return e + (a.length - i) + (b.length - j) <= 1;
  };
  const wordScore = (q, words) => {
    let best = 0;
    for (const w of words) {
      if (w === q) return 3;
      if (w.startsWith(q)) best = Math.max(best, 2);
      else if (q.length >= 4 && (w.includes(q) || near(q, w.slice(0, q.length)) || near(q, w))) best = Math.max(best, 1);
    }
    return best;
  };
  const rank = (raw) => {
    const qs = norm(raw).split(/\s+/).filter(Boolean);
    if (!qs.length) return [];
    const list = ONJJEM_isUS() ? ONJJEM_GIFTS_US : ONJJEM_GIFTS_UK;
    return list.map(([name, url, kw], i) => {
      const words = norm(name + " " + kw).split(/\s+/).filter(Boolean);
      let total = 0;
      for (const q of qs) { const s = wordScore(q, words); if (!s) return null; total += s; }
      if (norm(name).split(/\s+/).some(w => w.startsWith(qs[0]))) total += 1;
      return { name, url, total, i };
    }).filter(Boolean).sort((a, b) => b.total - a.total || a.i - b.i);
  };
  window.ONJJEM_search = function (ev) {
    const input = document.getElementById("gsearch");
    const box = document.getElementById("gsuggest");
    const raw = input ? input.value.trim() : "";
    const hits = rank(raw);
    if (ev && ev.type === "submit") {
      if (ev.preventDefault) ev.preventDefault();
      if (hits.length) { location.href = hits[0].url; return false; }
    }
    if (box) {
      box.innerHTML = !raw ? "" : hits.length
        ? hits.slice(0, 6).map(h => `<a href="${h.url}" role="option">${esc(h.name)}</a>`).join("")
        : `<div class="l-suggest-none">No match. Try mug, blanket, print or tote, or email onjjemgifts@gmail.com</div>`;
      box.style.display = raw ? "block" : "none";
    }
    // On the homepage, also narrow the tiles to what matches.
    const tiles = document.querySelectorAll(".home-sec .tile");
    if (tiles.length) {
      const urls = new Set(hits.map(h => h.url.replace(/\.html$/, "")));
      tiles.forEach(t => { const href = (t.getAttribute("href") || "").replace(/\.html$/, "").split("#")[0]; t.style.display = !raw || urls.has(href) ? "" : "none"; });
      document.querySelectorAll(".home-sec").forEach(sec => { sec.style.display = !raw || [...sec.querySelectorAll(".tile")].some(t => t.style.display !== "none") ? "" : "none"; });
    }
    return false;
  };
  document.addEventListener("click", e => { const b = document.getElementById("gsuggest"); if (b && !e.target.closest(".l-search")) b.style.display = "none"; });
  window.addEventListener("DOMContentLoaded", () => {
    const q = new URLSearchParams(location.search).get("q");
    if (q) setTimeout(() => { const i = document.getElementById("gsearch"), sr = document.getElementById("lhSearch"); if (sr) sr.hidden = false; if (i) { i.value = q; ONJJEM_search({ type: "input" }); } }, 50);
  });
})();
// The offers, shown as a tidy card further down the page (not on top of the header).
function ONJJEM_offersCardHtml() {
  return ""; // removed Dec 2026 to keep pages simple
  if (window.__onjOffersShown) return "";
  const bar = ONJJEM_offerBarHtml();
  if (!bar) return "";
  window.__onjOffersShown = true;
  const inner = bar.replace(/^<div class="offer-bar">/, "").replace(/<\/div>$/, "");
  let items = inner.split(" · ").map(x => x.trim()).filter(Boolean);
  const ends = items.find(x => /^ends /i.test(x));
  items = items.filter(x => x !== ends);
  return `<section class="l-section wrap"><div class="offers-card"><div class="offers-title">🎁 This week's offers${ends ? ` <small style="font-weight:600;color:#d9cfb8">· ${ends.toLowerCase()}</small>` : ""}</div><ul>${items.map(x => `<li>${x}</li>`).join("")}</ul></div></section>`;
}

function ONJJEM_headerHtml() {
  const atHome = /^\/(us\/?)?(index\.html)?$/.test(location.pathname);
  if (ONJJEM_isUS()) return `
  <header class="l-header${atHome ? "" : " has-back"}">
    ${atHome ? "" : `<a href="/us/" class="l-back" onclick="try{if(document.referrer&&new URL(document.referrer).host===location.host&&history.length>1){history.back();return false}}catch(e){}">‹ Back</a>`}
    <a href="/us/" class="l-logo l-logo-img" aria-label="ONJJEM personalised gifts home"><img src="/img/onjjem-wordmark.svg?v=1" alt="ONJJEM personalised gifts" width="407" height="128"></a>
    <div class="l-tagline">Capture the moment. Treasure the gift.</div>
    ${ONJJEM_searchHtml()}
  </header>
  <nav class="cat-bar" aria-label="Gift categories">
    <a href="/us/gift-cards">🎁 Gift e-cards</a><a href="/us/cards">💌 Cards</a><a href="/us/shop-tapestries">🏔️ Tapestries</a><a href="/us/shop-home">🏡 Home by room</a><a href="/us/shop-prints">📸 Prints &amp; posters</a><a href="/us/shop-mugs">☕ Mugs</a><a href="/us/shop-clothing">👕 T-shirts &amp; hoodies</a><a href="/us/shop-sports">⛳ Golf &amp; pickleball</a>
  </nav>`;
  const ic = (d) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  return `
  ${ONJJEM_nyBar()}
  <header class="lh">
    <div class="lh-in">
      <div class="lh-side">
        <button type="button" class="lh-i lh-menu" aria-expanded="false" aria-controls="catDrawer" aria-label="Menu">${ic('<path d="M3 6.5h18M3 12h18M3 17.5h18"/>')}</button>
        ${atHome ? "" : `<a href="/" class="lh-i" aria-label="Back" onclick="try{if(document.referrer&&new URL(document.referrer).host===location.host&&history.length>1){history.back();return false}}catch(e){}">${ic('<path d="M15 5l-7 7 7 7"/>')}</a>`}
      </div>
      <a href="/" class="lh-logo" aria-label="ONJJEM personalised gifts home"><img src="/img/onjjem-wordmark.svg?v=1" alt="ONJJEM personalised gifts" width="407" height="128"></a>
      <div class="lh-side lh-r">
        <button type="button" class="lh-i lh-find" aria-expanded="false" aria-controls="lhSearch" aria-label="Search">${ic('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>')}</button>
        <button type="button" class="lh-i lh-bag" aria-label="Basket">${ic('<path d="M5 8h14l1 13H4L5 8z"/><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/>')}<span class="lh-n" hidden></span></button>
      </div>
    </div>
    <div class="lh-search" id="lhSearch" hidden>${ONJJEM_searchHtml()}</div>
    <nav class="lh-nav" aria-label="Popular gifts"><a href="/cartoon">Cartoons</a><a href="/canvas">Canvases</a><a href="/shop-mugs">Mugs</a><a href="/blanket">Blankets</a><a href="/cushions">Cushions</a><a href="/giftwrap">Wrapping paper</a><a href="/shop-pets">Pets</a>${ONJJEM_calendarSeason() ? `<a href="/calendar">Calendars</a>` : ""}<a href="/gift-cards">Gift e-cards</a></nav>
  </header>
  <div class="cat-shade" hidden></div>
  <nav class="cat-drawer" id="catDrawer" aria-label="Gift categories" hidden>
    <div class="cd-top"><a href="/" class="cd-logo">ONJJEM</a><button type="button" class="cd-x" aria-label="Close menu">×</button></div>
    <a href="/cartoon"><span>Turn a photo into a cartoon</span><i>›</i></a>${ONJJEM_calendarSeason() ? `<a href="/calendar"><span>2027 calendars</span><i>›</i></a>` : ""}<a href="/canvas"><span>Gallery Canvases</span><i>›</i></a><a href="/phone-case"><span>Phone cases</span><i>›</i></a><a href="/shop-mugs"><span>Drinkware</span><i>›</i></a><a href="/blanket"><span>Photo blankets</span><i>›</i></a><a href="/cushions"><span>Photo cushions</span><i>›</i></a><a href="/giftwrap"><span>Face wrapping paper</span><i>›</i></a><a href="/shop-pets"><span>Pets</span><i>›</i></a><a href="/shop-fun"><span>Games &amp; jigsaws</span><i>›</i></a><a href="/shop-posters"><span>Posters</span><i>›</i></a><a href="/shop-wall-murals"><span>Wall Murals</span><i>›</i></a><a href="/shop-home"><span>Home &amp; kitchen</span><i>›</i></a><a href="/shop-stationery"><span>Cards &amp; stationery</span><i>›</i></a><a href="/shop-tattoos"><span>Tattoos, patches &amp; badges</span><i>›</i></a><a href="/shop-jumpers"><span>Apparel</span><i>›</i></a><a href="/gift-cards"><span>Gift e-cards</span><i>›</i></a>
  </nav>`;
}

// The bottom of every page: who we are, offers by email, the other shop, ways to pay, follow us.
const ONJJEM_FOLLOW = [
  ["Instagram", "https://www.instagram.com/onjjemgifts", '<path d="M4 8.2h3.2L8.8 6h6.4l1.6 2.2H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.2a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.3" r="3.3"/>'],
  ["TikTok", "https://www.tiktok.com/@onjjem123", '<path d="M9.5 17.5V6l9-2v11.5"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="16" cy="15.5" r="2.5"/>'],
  ["Pinterest", "https://uk.pinterest.com/onjjem", '<path d="M12 21.5V15M8.5 3.5h7l-1 6 2.5 3.5a1 1 0 0 1-.8 2H7.8a1 1 0 0 1-.8-2l2.5-3.5z"/>']
];
function ONJJEM_footerHtml() {
  const offers = ONJJEM_offersCardHtml(), us = ONJJEM_isUS(), year = new Date().getFullYear();
  const links = l => l.map(x => `<a href="${x[0]}">${x[1]}</a>`).join("");
  const shop = us
    ? [["/us/gift-cards","Gift e-cards"],["/us/cards","Cards"],["/us/shop-tapestries","Tapestries"],["/us/shop-home","Home by room"],["/us/shop-prints","Prints &amp; posters"],["/us/shop-mugs","Mugs"],["/us/shop-clothing","T-shirts &amp; hoodies"],["/us/shop-sports","Golf &amp; pickleball"]]
    : [["/cartoon","Cartoons"],...(ONJJEM_calendarSeason() ? [["/calendar","2027 calendars"]] : []),["/canvas","Gallery Canvases"],["/phone-case","Phone cases"],["/shop-mugs","Drinkware"],["/blanket","Photo blankets"],["/cushions","Photo cushions"],["/giftwrap","Face wrapping paper"],["/shop-pets","Pets"],["/shop-fun","Games &amp; jigsaws"],["/shop-posters","Posters"],["/shop-wall-murals","Wall Murals"],["/shop-home","Home &amp; kitchen"],["/shop-stationery","Cards &amp; stationery"],["/shop-tattoos","Tattoos, patches &amp; badges"],["/shop-jumpers","Apparel"],["/gift-cards","Gift e-cards"]];
  const help = us
    ? [["/us/shipping","Shipping"],["mailto:onjjemgifts@gmail.com","Contact us"],["/terms.html","Terms"],["/privacy.html","Privacy"],["#cookie-preferences","Cookie preferences"]]
    : [["/delivery.html","Delivery"],["/terms.html","Terms &amp; returns"],["mailto:onjjemgifts@gmail.com","Contact us"],["/privacy.html","Privacy"],["#cookie-preferences","Cookie preferences"]];
  const place = (flag, name, money, href) => `<${href ? `a href="${href}"` : "span"} class="ft-place"><img src="/flag-${flag}.svg" alt="" width="44" height="44" loading="lazy"><b>${name}<small>${money}</small></b></${href ? "a" : "span"}>`;
  return offers + `
  <footer class="ft">
    <div class="ft-in">
      <section class="ft-about"><h4>About us</h4>
        <p>ONJJEM is a UK family business${us ? " with a US shop" : ""}. Each letter of our name is the first initial of one of the six children in the family. Every gift is made to order${us ? " in the USA" : ""}, from your own photo.</p>
        <nav aria-label="Help">${links(help)}</nav>
      </section>
      ${us ? "" : `<section class="ft-mail" id="offers"><h4>Offers by email</h4>
        <p class="ft-big">Sign up for 10% off your first order</p>
        <form class="ft-form" novalidate>
          <label class="ft-hide" for="ftEmail">Your email address</label>
          <input id="ftEmail" name="email" type="email" inputmode="email" autocomplete="email" maxlength="200" placeholder="Your email address" data-clarity-mask="true" required>
          <input name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" class="ft-trap">
          <button type="submit">Sign up</button>
          <p class="ft-msg" role="status"></p>
        </form>
        <p class="ft-fine">We'll send you offers and gift ideas by email. Unsubscribe at any time. The code works once, on an order of £25 or more. <a href="/privacy.html">Privacy</a></p>
      </section>`}
      <section class="ft-abroad"><img src="/img/footer-abroad.webp?v=1" alt="" width="1200" height="800" loading="lazy" decoding="async">
        <div><h4>Sending love abroad?</h4>
        <p class="ft-big">${us ? "Someone special in the UK? Our UK shop makes their gift over there, with free UK delivery." : "Someone special in America? Our US shop makes their gift over there, with free US shipping."}</p>
        <div class="ft-places">${us ? place("us", "United States", "You're here") + place("uk", "United Kingdom", "Priced in pounds", "/?uk=1") : place("uk", "United Kingdom", "You're here") + place("us", "United States", "Priced in dollars", "/us/")}</div>
        <p class="ft-fine">Somewhere else? <a href="mailto:onjjemgifts@gmail.com">Email us</a> and we'll see what we can do.</p></div>
      </section>
      <section class="ft-shop"><h4>Shop</h4><nav aria-label="Shop">${links(shop)}</nav></section>
      <div class="ft-trio">
        <section><h4>Pay securely with</h4><p class="ft-pay"><span>VISA</span><span>Mastercard</span><span>Amex</span><span>Apple Pay</span></p></section>
        <section><h4>Secured by</h4><p class="ft-safe"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg><span><b>Stripe</b> handles every payment. We never see or store your card details.</span></p></section>
        <section><h4>Follow us</h4><p class="ft-social">${ONJJEM_FOLLOW.map(f => `<a href="${f[1]}" target="_blank" rel="noopener"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${f[2]}</svg></i>${f[0]}</a>`).join("")}</p></section>
      </div>
      <p class="ft-copy">© 2026${year > 2026 ? "–" + year : ""} ONJJEM · Capture the moment. Treasure the gift.</p>
    </div>
  </footer>`;
}
// Offers by email: the server emails them their own code, so it always goes to a real address.
document.addEventListener("submit", async e => {
  const f = e.target.closest && e.target.closest(".ft-form");
  if (!f) return;
  e.preventDefault();
  const box = f.elements.email, msg = f.querySelector(".ft-msg"), btn = f.querySelector("button"), email = box.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = "Please check your email address."; box.focus(); return; }
  btn.disabled = true; msg.textContent = "";
  try {
    const r = await fetch(`${API_BASE}/api/email-signup`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, website: f.elements.website.value, page: location.pathname }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) throw new Error(d.error || "Sorry, that didn't save. Please try again.");
    f.innerHTML = `<p class="ft-done" role="status" tabindex="-1"><b>Thank you, you're on the list.</b> Your 10% code is on its way to ${esc(email)}. If it's not there in a few minutes, look in your junk folder.</p>`;
    const done = f.querySelector(".ft-done"), r2 = done.getBoundingClientRect();
    done.focus({ preventScroll: true });
    if (r2.top < 90 || r2.bottom > window.innerHeight - 90) done.scrollIntoView({ block: "center" });
    onjjemGa("event", "sign_up", { method: "offers_email" });
  } catch (err) { btn.disabled = false; msg.textContent = err && err.message && !/fetch/i.test(err.message) ? err.message : "Sorry, that didn't send. Please try again."; }
});


// Full-screen "Opening secure checkout" cover, so a tap on Apple Pay / Buy never looks frozen.
function ONJJEM_payWait(on, msg) {
  let el = document.getElementById("payWait");
  if (!on) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement("div"); el.id = "payWait";
    el.style.cssText = "position:fixed;inset:0;z-index:2147483001;background:rgba(255,255,255,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;font:700 1.1rem/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#1a1a1a;text-align:center;padding:2rem";
    el.innerHTML = '<div style="width:46px;height:46px;border:4px solid #f1d3d8;border-top-color:#d6304a;border-radius:50%;animation:pwspin .8s linear infinite"></div><div id="payWaitMsg"></div><div style="font-weight:500;font-size:.9rem;color:#5f6368">🔒 Secure payment by Stripe · Apple Pay</div><style>@keyframes pwspin{to{transform:rotate(360deg)}}</style>';
    document.body.appendChild(el);
  }
  el.querySelector("#payWaitMsg").textContent = msg || "Opening secure checkout…";
}
window.addEventListener("pageshow", () => ONJJEM_payWait(false));
// Shrink very large phone photos so upload + checkout stay fast.
function ONJJEM_readPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read that photo — please try another."));
    reader.onload = () => {
      const dataUrl = reader.result;
      // Phone photos are 4-6 MB; uploading that on mobile data made checkout slow.
      // 3000px is plenty for mugs, wrap, cards and clothes; big prints can ask for more.
      const max = (window.PAGE && window.PAGE.uploadMaxPx) || 3000;
      if (file.size < 1.2 * 1024 * 1024) { resolve(dataUrl); return; }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        if (scale >= 1 && file.size < 3 * 1024 * 1024) { resolve(dataUrl); return; }
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.9));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

// Lay 1–9 photos out as a grid (print-ready). Square by default; pass ratio [w,h]
// for other shapes (e.g. playing cards [2,3]). Fewer photos repeat to fill the grid.
// Pet bandana: Prodigi's print area is ONE WIDE STRIP (about 3.1-3.2:1, see table below) and the printed
// triangle fills it: full width along the top, point at the bottom centre. So the file must be that exact
// shape; any other shape makes Prodigi zoom (fill) or shrink (fit) it. Photo goes in the triangle, name in a band on top.
// Print area per size from Prodigi (GET /v4.0/products/{sku}, GB variant), checked 30 Oct 2026.
const ONJJEM_BANDANA_AREA = { "bandana-l": [10158, 3306], "bandana-m": [9447, 2952], "bandana-s": [7500, 2244] };
async function ONJJEM_bandana(src, words, forPrint, sku) {
  const area = ONJJEM_BANDANA_AREA[sku] || ONJJEM_BANDANA_AREA["bandana-m"];
  const im = await ONJJEM_loadImg(src), W = forPrint ? 7000 : 2400, H = Math.round(W * area[1] / area[0]), c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  const cover = (x, y, w, h) => { const r = Math.max(w / im.width, h / im.height), sw = w / r, sh = h / r; g.drawImage(im, (im.width - sw) / 2, Math.max(0, (im.height - sh) * 0.3), sw, sh, x, y, w, h); };
  // Soft blurred copy of the photo fills the sides (shrink then stretch: works on iPhone, where canvas blur filters do not).
  { const s = document.createElement("canvas"); s.width = Math.max(8, Math.round(W / 60)); s.height = Math.max(3, Math.round(H / 60));
    const sg = s.getContext("2d"), r = Math.max(s.width / im.width, s.height / im.height), sw = s.width / r, sh = s.height / r;
    sg.drawImage(im, (im.width - sw) / 2, Math.max(0, (im.height - sh) * 0.3), sw, sh, 0, 0, s.width, s.height);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(s, 0, 0, W, H); }
  const hasName = !!(words && words.trim()), bandH = hasName ? H * 0.17 : 0, pTop = bandH + H * 0.02, bottom = H * 0.97;
  // Fit the photo by height so faces stay whole.
  { const h = bottom - pTop, w = Math.min(W * 0.9, h * im.width / im.height); g.save(); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = W / 80; cover((W - w) / 2, pTop, w, h); g.restore(); }
  if (hasName) {
    g.fillStyle = "rgba(20,20,20,.85)"; g.fillRect(0, 0, W, bandH);
    const t = words.trim().toUpperCase(); let fs = bandH * 0.62; g.font = `900 ${fs}px system-ui,-apple-system,Arial,sans-serif`;
    while (g.measureText(t).width > W * 0.6 && fs > bandH * 0.2) { fs -= 4; g.font = `900 ${fs}px system-ui,-apple-system,Arial,sans-serif`; }
    g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    g.lineWidth = fs * 0.18; g.strokeStyle = "rgba(0,0,0,.75)"; g.strokeText(t, W / 2, bandH / 2); g.fillStyle = "#fff"; g.fillText(t, W / 2, bandH / 2);
  }
  if (!forPrint) {
    // Preview: show only the printed triangle.
    g.globalCompositeOperation = "destination-in"; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W / 2, H); g.closePath(); g.fill();
    g.globalCompositeOperation = "destination-over"; g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over";
    return c.toDataURL("image/jpeg", 0.9);
  }
  return c.toDataURL("image/jpeg", 0.93);
}

// Face wrapping paper: one square "cell" (two round faces + gold stars on Christmas red) that repeats
// seamlessly. The print file is just the cell; the server repeats it across the whole sheet/roll.
const ONJJEM_WRAP_BG = { red: "#b3122e", green: "#14532d", navy: "#152a4e" };
async function ONJJEM_giftwrapCell(src, words, bg) {
  const im = await ONJJEM_loadImg(src), C = 1200, T = C / 2, c = document.createElement("canvas"); c.width = c.height = C;
  const g = c.getContext("2d"); g.fillStyle = ONJJEM_WRAP_BG[bg] || ONJJEM_WRAP_BG.red; g.fillRect(0, 0, C, C);
  const name = (words || "").trim();
  const face = (cx, cy) => {
    const r = T * (name ? 0.34 : 0.38), cyF = cy - (name ? T * 0.06 : 0);
    g.save(); g.beginPath(); g.arc(cx, cyF, r + T * 0.03, 0, Math.PI * 2); g.fillStyle = "#fff"; g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = T * 0.04; g.fill(); g.restore();
    g.save(); g.beginPath(); g.arc(cx, cyF, r, 0, Math.PI * 2); g.clip();
    const k = Math.max((2 * r) / im.width, (2 * r) / im.height), w = im.width * k, h = im.height * k;
    g.drawImage(im, cx - w / 2, cyF - r - Math.max(0, (h - 2 * r) * 0.25), w, h); g.restore();
    if (name) { let fs = T * 0.13; g.font = `900 ${fs}px system-ui,-apple-system,Arial,sans-serif`; while (g.measureText(name).width > T * 0.9 && fs > T * 0.06) { fs -= 2; g.font = `900 ${fs}px system-ui,-apple-system,Arial,sans-serif`; }
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText(name, cx, cyF + r + T * 0.13); }
  };
  const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.closePath(); g.fillStyle = "#f5d78e"; g.fill(); };
  const dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,.85)"; g.fill(); };
  face(T / 2, T / 2); face(T * 1.5, T * 1.5);
  star(T * 1.5, T * 0.5, T * 0.2); star(T * 0.5, T * 1.5, T * 0.2);
  [[0.15, 0.05], [0.85, 0.12], [0.5, 0.97], [0.05, 0.6], [0.95, 0.75]].forEach(([a, b], i) => { dot(T + a * T * 0.9 - T * 0.4, b * T, T * 0.025); dot(a * T, T + b * T * 0.9, T * 0.025); });
  return c;
}
async function ONJJEM_giftwrap(src, words, forPrint, sheet, bg) {
  const cell = await ONJJEM_giftwrapCell(src, words, bg);
  if (forPrint) return cell.toDataURL("image/jpeg", 0.93);
  // Preview: the sheet shape with the pattern repeated (about 3 cells across).
  const W = 900, H = Math.round(W * sheet[1] / sheet[0]), c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"), s = W / 3;
  for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) g.drawImage(cell, x, y, s, s);
  return c.toDataURL("image/jpeg", 0.88);
}

// Jemzsaw: crop the photo to the puzzle shape, then hide a small Jemzi somewhere in it to find.
async function ONJJEM_hideJemzi(dataUrl, ratio) {
  const im = await ONJJEM_loadImg(dataUrl), hog = await ONJJEM_loadImg("/jemzi-tpl.webp");
  const rw = ratio[0], rh = ratio[1], W = 2400, H = Math.round(W * rh / rw);
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const r = Math.max(W / im.width, H / im.height), sw = W / r, sh = H / r;
  g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 0, 0, W, H);
  const hw = W * 0.075, hh = hw * hog.height / hog.width;
  const x = W * (0.1 + Math.random() * 0.8) - hw / 2, y = H * (0.15 + Math.random() * 0.7) - hh / 2;
  g.save(); g.globalAlpha = 0.97; g.translate(x + hw / 2, y + hh / 2); g.rotate((Math.random() - 0.5) * 0.5); g.drawImage(hog, -hw / 2, -hh / 2, hw, hh); g.restore();
  return c.toDataURL("image/jpeg", 0.93);
}

// "Your Own Jemzi": up to 5 of the customer's photos as polaroids fanned above Jemzi's spikes (A3/A2 portrait).
async function ONJJEM_buildJemzi(dataUrls, xmas) {
  const W = 2480, H = 3508, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  const [bg, hog] = await Promise.all([ONJJEM_loadImg(xmas ? "/jemzi-tpl-bg-xmas.jpg" : "/jemzi-tpl-bg.jpg"), ONJJEM_loadImg(xmas ? "/jemzi-tpl-xmas.webp" : "/jemzi-tpl.webp")]);
  g.drawImage(bg, 0, 0, W, H);
  const imgs = await Promise.all(dataUrls.slice(0, 5).map(ONJJEM_loadImg));
  const n = imgs.length;
  const slots = { 1: [[0.5, 0.17, 0]], 2: [[0.33, 0.19, -7], [0.67, 0.19, 7]], 3: [[0.22, 0.24, -12], [0.5, 0.15, 0], [0.78, 0.24, 12]],
    4: [[0.17, 0.28, -15], [0.38, 0.16, -5], [0.62, 0.16, 5], [0.83, 0.28, 15]],
    5: [[0.15, 0.31, -16], [0.31, 0.18, -8], [0.5, 0.13, 0], [0.69, 0.18, 8], [0.85, 0.31, 16]] }[n] || [];
  const cw = n <= 2 ? 820 : n === 3 ? 720 : 620, ch = cw * 1.18, pad = cw * 0.06;
  imgs.forEach((im, i) => {
    const [fx, fy, deg] = slots[i];
    g.save(); g.translate(W * fx, H * fy); g.rotate(deg * Math.PI / 180);
    g.shadowColor = "rgba(40,20,5,.35)"; g.shadowBlur = 40; g.shadowOffsetY = 18;
    g.fillStyle = "#fffdf8"; g.fillRect(-cw / 2, -ch / 2, cw, ch); g.shadowColor = "transparent";
    const s = cw - pad * 2, r = Math.max(s / im.width, s / im.height), sw = s / r, sh = s / r;
    g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, -cw / 2 + pad, -ch / 2 + pad, s, s);
    g.restore();
  });
  const hw = W * 0.86, hh = hw * hog.height / hog.width;
  g.drawImage(hog, (W - hw) / 2, H - hh - H * 0.03, hw, hh);
  return c.toDataURL("image/jpeg", 0.92);
}

function ONJJEM_buildCollage(dataUrls, ratio) {
  const load = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  return Promise.all(dataUrls.map(load)).then(imgs => {
    imgs = imgs.filter(Boolean);
    const n = imgs.length;
    const square = !ratio || ratio[0] === ratio[1];
    let cols, rows;
    if (square) { cols = rows = n <= 1 ? 1 : n <= 4 ? 2 : 3; }
    else { const tall = ratio[1] > ratio[0]; const g = n <= 1 ? [1, 1] : n === 2 ? [1, 2] : n <= 4 ? [2, 2] : n <= 6 ? [2, 3] : [3, 3]; cols = tall ? g[0] : g[1]; rows = tall ? g[1] : g[0]; }
    const W = square ? 1800 : (ratio[0] >= ratio[1] ? 1800 : Math.round(1800 * ratio[0] / ratio[1]));
    const H = square ? 1800 : (ratio[0] >= ratio[1] ? Math.round(1800 * ratio[1] / ratio[0]) : 1800);
    const gap = 18;
    const cw = (W - gap * (cols + 1)) / cols, ch = (H - gap * (rows + 1)) / rows;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    for (let k = 0; k < cols * rows; k++) {
      const img = imgs[k % n];
      const ar = cw / ch;
      let sw = img.width, sh = img.width / ar;
      if (sh > img.height) { sh = img.height; sw = img.height * ar; }
      const sx = (img.width - sw) / 2, sy = (img.height - sh) / 2;
      const x = gap + (k % cols) * (cw + gap), y = gap + Math.floor(k / cols) * (ch + gap);
      ctx.drawImage(img, sx, sy, sw, sh, x, y, cw, ch);
    }
    return c.toDataURL("image/jpeg", 0.92);
  });
}

// Convert a photo to PNG (some print products, like stickers, need PNG files).
function ONJJEM_toPng(dataUrl, maxPx) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/png"));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

// Burn optional words onto a picture, meme-style (white with a dark outline).
function ONJJEM_addCaption(dataUrl, text, pos) {
  text = (text || "").trim();
  if (!text) return Promise.resolve(dataUrl);
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const cs0 = (window.PAGE && window.PAGE.captionStyle) || {};
      const below = !!(window.PAGE && window.PAGE.captionBelow);
      const c = document.createElement("canvas");
      c.width = img.width; c.height = below ? Math.round(img.height * 1.28) : img.height;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const W = c.width, H = c.height;
      const maxW = W * 0.86;
      const words = text.split(/\s+/);
      const cs = (window.PAGE && window.PAGE.captionStyle) || {};
      let size = Math.round(Math.min(W, H) * (cs.scale || 0.13)), lines = [];
      for (; size > 12; size -= 2) {
        ctx.font = cs.font ? cs.font.replace("{size}", size) : `900 ${size}px -apple-system, 'Helvetica Neue', Impact, Arial, sans-serif`;
        lines = []; let line = "";
        for (const w of words) {
          const t = line ? line + " " + w : w;
          if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
        }
        lines.push(line);
        if (lines.length <= 3 && Math.max(...lines.map(l => ctx.measureText(l).width)) <= maxW) break;
      }
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineJoin = "round"; ctx.lineWidth = Math.max(4, size * 0.16);
      ctx.strokeStyle = cs.stroke || "rgba(0,0,0,0.9)"; ctx.fillStyle = cs.fill || "#ffffff";
      const lh = size * 1.15, margin = Math.min(W, H) * 0.12;
      const block = lines.length * lh;
      const top = below ? img.height + (H - img.height - block) / 2 + lh / 2 : (pos === "top" ? margin + lh / 2 : H - margin - block + lh / 2);
      lines.forEach((l, i) => { const y = top + i * lh; ctx.strokeText(l, W / 2, y); ctx.fillText(l, W / 2, y); });
      const png = below || /^data:image\/png/.test(dataUrl) || /\.png($|\?)/.test(dataUrl);
      resolve(png ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.93));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function ONJJEM_loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
// Centre-crop a picture to an exact shape (w:h) so what they see is what prints.
// Turn an image link (e.g. one of our ready-made designs) into image data.
async function ONJJEM_inlineImage(src) {
  const img = await ONJJEM_loadImg(src);
  const c = document.createElement("canvas");
  c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
  c.getContext("2d").drawImage(img, 0, 0);
  return /\.png($|\?)/i.test(src) ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.93);
}
// Storybook pictures sit on plain cream, so on a gift of another shape the cream carries on. Nothing is cut off.
async function ONJJEM_padTo(dataUrl, w, h) {
  const img = await ONJJEM_loadImg(dataUrl), target = w / h, have = img.width / img.height;
  if (Math.abs(have - target) < 0.01) return dataUrl;
  const c = document.createElement("canvas"), g = c.getContext("2d");
  c.width = Math.round(have > target ? img.width : img.height * target); c.height = Math.round(have > target ? img.width / target : img.height);
  let paper = "#fbf6ec"; // the same cream the server paints on (storybook.ts)
  try { g.drawImage(img, 2, 2, 4, 4, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; if (d[3] === 255) paper = `rgb(${d[0]},${d[1]},${d[2]})`; } catch (e) {}
  g.fillStyle = paper; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, (c.width - img.width) / 2, (c.height - img.height) / 2);
  return c.toDataURL("image/jpeg", 0.94);
}
async function ONJJEM_cropTo(dataUrl, w, h) {
  const img = await ONJJEM_loadImg(dataUrl);
  const target = w / h, have = img.width / img.height;
  let sw = img.width, sh = img.height;
  if (have > target) sw = img.height * target; else sh = img.width / target;
  if (Math.abs(have - target) < 0.01) return dataUrl;
  const c = document.createElement("canvas");
  c.width = Math.round(sw); c.height = Math.round(sh);
  c.getContext("2d").drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.93);
}
async function ONJJEM_rotate90(dataUrl) {
  const img = await ONJJEM_loadImg(dataUrl);
  const c = document.createElement("canvas");
  c.width = img.height; c.height = img.width;
  const ctx = c.getContext("2d");
  ctx.translate(c.width, 0); ctx.rotate(Math.PI / 2); ctx.drawImage(img, 0, 0);
  return c.toDataURL("image/jpeg", 0.93);
}
// Mug wrap: the whole picture (nothing cut off), shown twice so it faces
// out whichever hand holds the mug, on a soft blurred background.
async function ONJJEM_mugWrap(dataUrl, aspect, painted) {
  const img = await ONJJEM_loadImg(dataUrl);
  const H = 1100, W = Math.round(H * aspect);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const s = Math.max(W / img.width, H / img.height);
  const seamless = painted || (window.PAGE && window.PAGE.wrapSeamless);
  // Soft blurred background behind the two photos. Shrink-then-stretch blur, because
  // canvas filters (ctx.filter = "blur") do nothing on iPhone Safari and left a sharp zoomed photo here.
  const soft = (sx, sy, sw, sh, k) => {
    const t = document.createElement("canvas"); t.width = Math.max(4, Math.round(W / k)); t.height = Math.max(4, Math.round(H / k));
    const tg = t.getContext("2d"); tg.drawImage(img, sx, sy, sw, sh, 0, 0, t.width, t.height);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(t, 0, 0, W, H);
  };
  if (seamless) {
    // Designs with a plain background: stretch the design's own edge colours across the gaps.
    soft(0, 0, Math.max(2, img.width * 0.03), img.height, 40);
  } else {
    const cw = W / s, ch = H / s;
    soft(Math.max(0, (img.width - cw) / 2), Math.max(0, (img.height - ch) / 2), Math.min(img.width, cw), Math.min(img.height, ch), 220);
    ctx.fillStyle = "rgba(0,0,0,0.1)"; ctx.fillRect(0, 0, W, H);
  }
  const ph = H * (seamless ? 1 : 0.9), pw = Math.min(ph * img.width / img.height, W * (seamless ? 0.5 : 0.46));
  const fh = pw * img.height / img.width;
  const slots = pw * 2 <= W * 0.96 ? [0.25, 0.75] : [0.5];
  for (const f of slots) {
    ctx.save(); if (!seamless) { ctx.shadowColor = "rgba(0,0,0,0.25)"; ctx.shadowBlur = 24; }
    ctx.drawImage(img, W * f - pw / 2, (H - fh) / 2, pw, fh); ctx.restore();
  }
  return c.toDataURL("image/jpeg", 0.93);
}

function ONJJEM_printAnythingHtml() {
  const items = [
    ["📸", "Photos", "Family, friends, holidays"],
    ["🐶", "Pets", "Dogs, cats, even the hamster"],
    ["🖍️", "Kids' drawings", "Snap a photo of their artwork"],
    ["🎨", "Cartoons", "We turn your photo into one"],
    ["📱", "Screenshots", "A funny message or a sweet text"]
  ];
  return `
  <section class="l-section wrap">
    <h2>Print <span class="gold">anything</span></h2>
    <p style="text-align:center;color:var(--muted);margin:-0.4rem auto 1rem;max-width:520px">If it's on your phone or computer, we can print it.</p>
    <div class="tiles" style="grid-template-columns:repeat(3,1fr)">
      ${items.map(i => `<div class="tile" style="padding:0.9rem 0.6rem;text-align:center"><div style="font-size:1.8rem">${i[0]}</div><h3 style="margin-top:0.3rem">${i[1]}</h3><div class="t-tag">${i[2]}</div></div>`).join("")}
    </div>
  </section>`;
}

// ── Text maker: customer types words, we draw a print-ready design ──────────
const ONJJEM_TEXT_THEMES = [
  { name: "Classic", bg: "#ffffff", fg: "#111111" },
  { name: "Gold", bg: "#141414", fg: "#e8c75a" },
  { name: "Pink", bg: "#ffd6e5", fg: "#b0144f" },
  { name: "Mint", bg: "#d8f3e6", fg: "#0f5a3c" },
  { name: "Red & white", bg: "#c8102e", fg: "#ffffff" },
  { name: "Navy & white", bg: "#0b1f4b", fg: "#ffffff" },
  { name: "Royal blue", bg: "#034694", fg: "#ffffff" },
  { name: "Sky blue", bg: "#6cabdd", fg: "#ffffff" },
  { name: "Claret & blue", bg: "#7a263a", fg: "#9fd3f3" },
  { name: "Black & white", bg: "#111111", fg: "#ffffff" },
  { name: "Green & white", bg: "#00843d", fg: "#ffffff" },
  { name: "Gold & black", bg: "#fdb913", fg: "#111111" }
];
const ONJJEM_TEXT_FONTS = [
  { name: "Bold", css: "800 {px}px -apple-system, 'Helvetica Neue', Arial, sans-serif" },
  { name: "Fun", css: "700 {px}px 'Chalkboard SE', 'Comic Sans MS', 'Marker Felt', cursive" },
  { name: "Elegant", css: "italic 600 {px}px Georgia, 'Times New Roman', serif" }
];

function ONJJEM_drawText(canvas, text, theme, font) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, W, H);
  // Keep words in the middle so nothing is cut off when the print is trimmed.
  const boxW = Math.min(W, H * 1.4) * 0.72, boxH = Math.min(H, W * 1.4) * 0.62;
  const words = (text.trim() || "Your words here").split(/\s+/);
  let size = Math.round(boxH / 2), lines = [];
  for (; size > 16; size -= 4) {
    ctx.font = font.css.replace("{px}", size);
    lines = []; let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > boxW && line) { lines.push(line); line = w; } else { line = test; }
    }
    lines.push(line);
    const widest = Math.max(...lines.map(l => ctx.measureText(l).width));
    if (lines.length * size * 1.2 <= boxH && widest <= boxW) break;
  }
  ctx.fillStyle = theme.fg; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const top = H / 2 - ((lines.length - 1) * size * 1.2) / 2;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, top + i * size * 1.2));
}


// Optional "email me a link to finish" tick box (unticked by default). Only if ticked
// do we email one reminder with their saved checkout if they don't finish paying.
function ONJJEM_remindHtml(id) {
  return ""; // removed Dec 2026 to keep pages simple
  return `<label style="display:flex;gap:.5rem;align-items:flex-start;text-align:left;margin:.55rem 0 0;font-size:.8rem;line-height:1.4;color:#cfc6b4;cursor:pointer"><input type="checkbox" id="${id}" style="margin-top:.15rem;flex:none;width:1rem;height:1rem"><span>📧 If I get interrupted, email me one link to finish my order</span></label>`;
}
function ONJJEM_remindOn(id) { const el = document.getElementById(id); return !!(el && el.checked); }

function ONJJEM_openTextMaker(aspect, onDone) {
  let theme = ONJJEM_TEXT_THEMES[0], font = ONJJEM_TEXT_FONTS[0];
  const long = 2400;
  const W = aspect >= 1 ? long : Math.round(long * aspect);
  const H = aspect >= 1 ? Math.round(long / aspect) : long;
  const overlay = document.createElement("div");
  overlay.className = "cartoon-preview-overlay";
  overlay.innerHTML = `
    <div class="cartoon-preview-card" style="max-width:440px">
      <div class="cartoon-preview-title">Type your words ✏️</div>
      <p class="cartoon-email-note">A slogan, a name, an in-joke or a message. Emojis work too 🎉</p>
      <textarea data-clarity-mask="true" id="tmText" rows="3" maxlength="120" placeholder="e.g. World's Best Grandad" style="width:100%;border-radius:10px;padding:0.7rem;font-size:1rem;border:1px solid #ccc;font-family:inherit"></textarea>
      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin:0.7rem 0 0.4rem" id="tmThemes">
        ${ONJJEM_TEXT_THEMES.map((t, i) => `<button type="button" data-t="${i}" title="${t.name}" style="width:38px;height:38px;border-radius:50%;border:3px solid ${i === 0 ? "#d4af37" : "transparent"};background:linear-gradient(135deg,${t.bg} 50%,${t.fg} 50%);cursor:pointer"></button>`).join("")}
      </div>
      <div style="display:flex;gap:0.4rem;margin-bottom:0.7rem" id="tmFonts">
        ${ONJJEM_TEXT_FONTS.map((f, i) => `<button type="button" data-f="${i}" style="flex:1;padding:0.5rem;border-radius:8px;border:2px solid ${i === 0 ? "#d4af37" : "#ccc"};background:#fff;color:#111;font:${f.css.replace("{px}", 15)};cursor:pointer">${f.name}</button>`).join("")}
      </div>
      <canvas id="tmCanvas" width="${W}" height="${H}" style="width:100%;border-radius:10px;border:1px solid #ddd;display:block"></canvas>
      <button class="cartoon-btn-primary" id="tmUse" style="width:100%;margin-top:0.8rem">Use this design →</button>
      <button class="cartoon-btn-secondary" id="tmCancel" style="width:100%;margin-top:0.5rem">Cancel</button>
    </div>`;
  document.body.appendChild(overlay);
  const canvas = overlay.querySelector("#tmCanvas");
  const textEl = overlay.querySelector("#tmText");
  const redraw = () => ONJJEM_drawText(canvas, textEl.value, theme, font);
  textEl.addEventListener("input", redraw);
  overlay.querySelectorAll("[data-t]").forEach(b => b.addEventListener("click", () => {
    theme = ONJJEM_TEXT_THEMES[+b.dataset.t];
    overlay.querySelectorAll("[data-t]").forEach(x => x.style.borderColor = x === b ? "#d4af37" : "transparent");
    redraw();
  }));
  overlay.querySelectorAll("[data-f]").forEach(b => b.addEventListener("click", () => {
    font = ONJJEM_TEXT_FONTS[+b.dataset.f];
    overlay.querySelectorAll("[data-f]").forEach(x => x.style.borderColor = x === b ? "#d4af37" : "#ccc");
    redraw();
  }));
  overlay.querySelector("#tmCancel").addEventListener("click", () => overlay.remove());
  overlay.querySelector("#tmUse").addEventListener("click", () => {
    if (!textEl.value.trim()) { textEl.focus(); textEl.placeholder = "Type something first 🙂"; return; }
    redraw();
    const url = canvas.toDataURL("image/jpeg", 0.95);
    overlay.remove();
    onDone(url);
  });
  redraw();
  setTimeout(() => textEl.focus(), 50);
}

// New features on trial. While this is false, only someone who has opened a page with ?try=new sees them.
// (cartoonify-shared.js has the same switch, for the cartoon page.)
var ONJJEM_NEW_FOR_EVERYONE = true;
if (window.ONJJEM_NEW === undefined) window.ONJJEM_NEW = (function () { try { var t = new URLSearchParams(location.search).get("try"); if (t === "new") localStorage.setItem("onjjem_try", "1"); if (t === "off") localStorage.removeItem("onjjem_try"); return ONJJEM_NEW_FOR_EVERYONE || localStorage.getItem("onjjem_try") === "1"; } catch (e) { return ONJJEM_NEW_FOR_EVERYONE; } })();

function ONJJEM_renderLanding(P) {
  // P.scenic: offer the shared scenery pictures behind one small "tap to browse" box.
  if (P.scenic && window.ONJJEM_SCENIC && !P.designs) {
    P.designs = window.ONJJEM_SCENIC; P.designsCollapsed = true; P.designAspect = P.designAspect || "4 / 5";
    P.designsLabel = P.designsLabel || "🏔️ Scenic pictures available, tap to browse";
    P.options.forEach(o => { if (o.designs === undefined) o.designs = true; });
  }
  const app = document.getElementById("app");
  const opts = P.options;
  // Blankets: the bedtime rhyme, the Hidden Corner note and a preview that matches the print (story.js).
  const story = !!(P.blanket && window.ONJJEM_NEW && window.ONJJEM_STORY);
  if (story) opts.forEach(o => { const area = ONJJEM_STORY.BLANKETS[o.sku]; if (area) { o.blanket = true; o.ratio = area; o.orient = true; } });
  let selected = Math.max(0, opts.findIndex(o => o.default));
  try { const pk = new URLSearchParams(location.search).get("pick"); const pi = pk ? opts.findIndex(o => o.sku === pk) : -1; if (pi >= 0) selected = pi; } catch (e) {}
  // "Buy now, add your photo later": the emailed link brings them back here with ?addphoto=<token>.
  let addTok = null, addInfo = null;
  try { const t = new URLSearchParams(location.search).get("addphoto"); if (t && /^[A-Za-z0-9_-]{16,40}$/.test(t)) addTok = t; } catch (e) {}
  // Pages where a photo can sensibly be added after paying (not designs-only, makers or Jemzi designs).
  const laterOk = o => !addTok && !P.designsOnly && !P.makerHtml && !P.noPhotoLater && !o.multi && !o.jemzi && !o.hideJemzi;
  let photo = null;
  let early = null; // instant free cartoon made straight after upload: { forPhoto, previewId, previewSrc, kind, two }
  let photoKind = ""; // "storybook" when the photo itself is a painting they've already paid for
  const painted = () => (earlyOk() ? early.kind : photoKind) === "storybook";

  const fromPrice = Math.min(...opts.map(o => o.price));
  // Christmas offer (UK mug + wrapping paper pages): free £10 gift card, ends Sun 20 Dec 2026.
  const offerOn = false; // £10 gift card banner retired 19 Dec
  const offerHtml = offerOn ? `<div class="l-offer"><b>🎁 FREE £10 gift card</b> with every order until Sunday 20 December<small>Min. spend £20</small></div>` : "";

  app.innerHTML = `
  ${ONJJEM_headerHtml()}
  <main>
    ${offerHtml ? `<div class="wrap" style="margin-top:1rem">${offerHtml}</div>` : ""}
    ${P.noHero ? "" : `<section class="wrap l-hero${P.heroImg ? " has-img" : ""}">
      ${P.heroImg ? `<div class="l-hero-img"><img src="${esc(P.heroImg)}" alt="${esc(P.heroAlt || P.title || "")}" width="800" height="800" fetchpriority="high" decoding="async"></div>` : ""}
      <div class="l-hero-text">
        <div class="l-kicker">${esc(P.kicker)}</div>
        <h1>${esc(P.title)}</h1>
        <div class="l-price">${P.heroPrice ? P.heroPrice : (opts.length > 1 ? "From " : "") + money(fromPrice)}</div>
        <div class="l-free">🚚 ${ONJJEM_isUS() ? "Free US shipping" : "Free UK delivery"} included</div>
      </div>
      ${(P.about || P.sub) ? `<p class="l-about">${esc(P.about || P.sub)}</p>` : ""}
    </section>`}

    <section class="l-section wrap" id="order">
      <div class="order-box">
        <h2>${esc(P.orderTitle || "Make yours")}</h2>

        ${P.topGuide || P.familyGuide || ""}
        <span class="order-label">1. Choose ${esc(P.optionWord || "your option")}</span>
        <div class="options" id="options">
          ${opts.map((o, i) => `
            <label class="option${i === selected ? " selected" : ""}" data-i="${i}">
              <input type="radio" name="opt" value="${i}"${i === selected ? " checked" : ""}>
              <span class="o-name">${esc(o.name)}${o.badge ? `<span class="o-badge">${esc(o.badge)}</span>` : ""}${o.note ? `<small>${esc(o.note)}</small>` : ""}</span>
              <span class="o-price">${money(o.price)}</span>
            </label>`).join("")}
        </div>
        <div id="variantWrap" style="display:none;margin:0.7rem 0 0.9rem">
          <span id="variantLabel" style="font-weight:700;display:block;margin-bottom:0.35rem">👕 Choose ${esc(P.variantWord || "the T-shirt")} size &amp; colour</span>
          <div style="display:flex;gap:0.5rem">
          <select id="sizeSel" aria-label="Size" style="flex:1;padding:0.75rem;border-radius:10px;border:1px solid #d6d3cf;background:#fff;color:#1a1a1a;font-size:1rem"></select>
          <select id="colourSel" aria-label="Colour / color" style="flex:1;padding:0.75rem;border-radius:10px;border:1px solid #d6d3cf;background:#fff;color:#1a1a1a;font-size:1rem"></select>
          </div>
        </div>

        <span class="order-label">2. ${P.photoLabel ? esc(P.photoLabel) : "Add your photo" + (opts.some(o => o.multi) ? "s" : "")}</span>
        <input type="file" id="photoInput" accept="image/*" style="display:none">
        ${P.makerHtml ? `<div id="makerWrap">${P.makerHtml}</div>` : ""}
        <div class="upload" id="uploadBox" role="button" tabindex="0"${P.designsOnly ? ' style="display:none"' : ""}></div>
        <button type="button" id="laterBtn" style="display:none;width:100%;margin-top:0.6rem;background:none;border:0;color:var(--muted);font-size:0.9rem;cursor:pointer;padding:0.4rem;line-height:1.4">No photo with you? <u style="color:var(--text)">Pay now and add it later</u></button>
        ${P.textButton ? `<button type="button" class="btn btn-ghost" id="typeBtn" style="width:100%;margin-top:0.6rem">✏️ ${esc(P.textButton)}</button>` : ""}
        ${P.designs ? `<div id="designWrap" style="display:none;margin-top:0.9rem">
          ${P.designsCollapsed ? `<button type="button" class="btn btn-ghost" id="designToggle" style="width:100%;padding:0.7rem;font-size:0.95rem">${esc(P.designsLabel)} ▾</button>` : `<span style="font-weight:700;display:block;margin-bottom:0.45rem">${esc(P.designsLabel || "…or pick one of our designs 👇")}</span>`}
          <div class="design-grid${ONJJEM_gridCls(P.designs.length)}"${P.designsCollapsed ? ' id="designGrid" style="display:none;margin-top:0.6rem"' : ""}>${P.designs.map((d, i) => `<button type="button" class="design-tile" data-d="${i}"><img src="${d.thumb}" alt="${esc(d.name)}" loading="lazy"${P.designAspect ? ` style="aspect-ratio:${P.designAspect}"` : ""}><span>${esc(d.name)}</span></button>`).join("")}</div>
        </div>` : ""}
        <div id="orientWrap" style="display:none;margin-top:0.7rem">
          <span style="font-weight:700;display:block;margin-bottom:0.35rem">Which way round?</span>
          <div style="display:flex;gap:0.4rem">
            <button type="button" class="btn btn-ghost orientBtn" data-o="portrait" style="padding:0.55rem;font-size:0.9rem">▯ Portrait (tall)</button>
            <button type="button" class="btn btn-ghost orientBtn" data-o="landscape" style="padding:0.55rem;font-size:0.9rem">▭ Landscape (wide)</button>
          </div>
        </div>
        <div id="captionWrap" style="display:none;margin-top:0.7rem">
          <label for="captionText" style="font-weight:700;display:block;margin-bottom:0.35rem">${esc(P.captionLabel || "Add funny words to your picture?")} <span style="color:var(--muted);font-weight:400">(optional)</span></label>
          <input data-clarity-mask="true" id="captionText" maxlength="60" placeholder="${esc(P.captionPlaceholder || "e.g. Chief Treat Inspector 🐾")}" style="width:100%;padding:0.75rem;border-radius:10px;border:1px solid #d6d3cf;background:#fff;color:#1a1a1a;font-size:1rem">
          <div style="display:${P.captionBelow ? "none" : "flex"};gap:0.4rem;margin-top:0.4rem">
            <button type="button" class="btn btn-ghost capPos" data-pos="bottom" style="padding:0.45rem;font-size:0.85rem;border-color:var(--gold)">Words at bottom</button>
            <button type="button" class="btn btn-ghost capPos" data-pos="top" style="padding:0.45rem;font-size:0.85rem">Words at top</button>
          </div>
        </div>

        ${story ? `<div class="story" id="story">
          <label class="story-sw"><input type="checkbox" id="rhymeOn"><span><b>Add a custom 4-line bedtime rhyme</b><small>Included. Nothing extra to pay.</small></span></label>
          <div id="rhymeBox" hidden>
            <label for="rhymeNames">Who's it about? <small>Up to 3 names or details</small></label>
            <input id="rhymeNames" type="text" maxlength="80" autocomplete="off" data-clarity-mask="true" placeholder="e.g. Nana, Leo &amp; Barnaby the cockapoo">
            <button type="button" class="story-btn" id="rhymeGo">Write our rhyme</button>
            <p class="story-msg" id="rhymeMsg" role="status"></p>
            <div id="rhymeEdit" hidden>
              <label for="rhymeText">Your rhyme <small>Change any words you like</small></label>
              <textarea id="rhymeText" rows="5" maxlength="320" data-clarity-mask="true"></textarea>
              <img id="storyPic" alt="Your blanket with the rhyme" hidden>
              <p class="story-hint" id="storyHint"></p>
            </div>
          </div>
          <label for="cornerNote" class="story-top"><b>Add a 'Hidden Corner' secret note</b> <small>(optional)</small></label>
          <input id="cornerNote" type="text" maxlength="90" autocomplete="off" data-clarity-mask="true" placeholder="Every time you wrap up in this, it's a hug from Dad — 2027">
          <p class="story-hint">Printed neatly in the bottom-right corner, for them to find. <span id="noteLeft"></span></p>
          <img id="cornerPic" alt="Your secret note, close up" hidden>
        </div>` : ""}

        <div class="order-total"><span>Total <small id="totalNote" style="color:var(--muted)">(${ONJJEM_deliveryWord()})</small></span><strong id="total">${money(opts[selected].price)}</strong></div>
        <p class="order-note" style="margin:0 0 ${ONJJEM_nyNote() ? "0.75rem" : "0"};text-align:center">${ONJJEM_nyNote()}</p>
        ${P.confirmText ? `<label class="ft-note" id="confirmRow" style="display:none;gap:.5rem;align-items:flex-start;text-align:left;margin:0 0 .75rem;cursor:pointer"><input type="checkbox" id="confirmBox" style="margin-top:.2rem;flex:none;width:1.1rem;height:1.1rem"><span>${P.confirmText}</span></label>` : ""}
        <button type="button" class="bb bb-pay" id="buyBtn">${ONJJEM_bubble("", "Buy Now", ONJJEM_payWords())}</button>
        <button type="button" class="bb bb-basket" id="basketBtn">${ONJJEM_bubble("", "Add to Basket")}</button>
        ${ONJJEM_remindHtml("remindBuy")}
        ${!ONJJEM_isUS() && Date.now() < Date.parse("2026-12-13T00:00:00Z") ? `<p class="order-note" style="margin-top:0.5rem;color:#F3D078;font-weight:700;text-align:center">🎁 Order by 12 December and we'll email you a code for 10% off your next order</p>` : ""}
        <div class="order-status" id="status"></div>
        ${ONJJEM_PROMO.active ? `<p class="order-note">Code <strong>${esc(ONJJEM_PROMO.code)}</strong> goes in at checkout</p>` : ""}
      </div>
    </section>

    ${ONJJEM_offersCardHtml()}
    ${ONJJEM_reviewsHtml()}

    <section class="l-section wrap" style="text-align:center"><a class="btn btn-ghost" href="${ONJJEM_isUS() ? "/us/" : "/#gifts"}" style="max-width:420px">See all our gifts →</a></section>

    ${P.faq && P.faq.length ? `
    <section class="l-section wrap faq">
      <h2>Questions</h2>
      ${P.faq.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join("")}
    </section>` : ""}
  </main>
  ${ONJJEM_footerHtml()}
  <div class="sticky-buy" id="stickyBuy"><a href="#order" class="btn">${P.stickyCta ? esc(P.stickyCta) : `${esc(P.cta || "Create yours now")} — ${opts.length > 1 ? "from " : ""}${money(fromPrice)}`}</a></div>
  `;

  // Pages can ask for the photo step first (it's the step that leads to the free preview).
  if (P.photoFirst !== false) {
    const ob = app.querySelector(".order-box");
    const [lab1, lab2] = ob.querySelectorAll(".order-label");
    const total = ob.querySelector(".order-total");
    const moving = [];
    for (let n = lab2; n && n !== total; n = n.nextSibling) moving.push(n);
    moving.forEach(n => ob.insertBefore(n, lab1));
    lab2.textContent = lab2.textContent.replace(/^2\./, "1.");
    lab1.textContent = lab1.textContent.replace(/^1\./, "2.");
    lab1.style.marginTop = "1rem";
  }

  // Option selection
  const optionEls = app.querySelectorAll(".option");
  // Size / colour choices for options that have them (e.g. T-shirts).
  const variantWrap = document.getElementById("variantWrap");
  const sizeSel = document.getElementById("sizeSel");
  const colourSel = document.getElementById("colourSel");
  // "About this item" box: what it's made of, fit, care. Options can carry details: [..].
  function renderDetails() {
    const o = opts[selected];
    let d = document.getElementById("optDetails");
    if (!d) { d = document.createElement("details"); d.id = "optDetails"; d.className = "opt-details"; if (opts.length <= 2) d.open = true; }
    const facts = o.details || ONJJEM_detailsFor(o.sku);
    if (!facts || !facts.length) { d.style.display = "none"; return; }
    const us = t => ONJJEM_isUS() ? String(t).replace(/colour/g, "color").replace(/Colour/g, "Color") : t;
    d.innerHTML = `<summary class="opt-details-title">About this item <span class="opt-more">tap to read</span></summary><ul>${facts.map(x => `<li>${esc(us(x))}</li>`).join("")}</ul>`;
    d.style.display = "block";
    const anchor = variantWrap.style.display === "block" ? variantWrap : (P.familyGuide ? [...app.querySelectorAll(".option")].pop() : app.querySelectorAll(".option")[selected]);
    if (anchor) anchor.after(d);
  }
  function showVariants() { showVariantsInner(); renderDetails(); }
  // Sizes for the chosen colour (a colour entry can list sizes it isn't made in as its 4th item).
  function fillSizes() {
    const o = opts[selected];
    if (!o || !o.sizes) return;
    const keepS = sizeSel.value;
    const c = o.colours.find(x => x[0] === colourSel.value) || o.colours[0];
    const no = (c && c[3]) || [];
    sizeSel.innerHTML = `<option value="">Choose a size…</option>` + o.sizes.filter(([v]) => !no.includes(v)).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("");
    if (keepS && !no.includes(keepS)) sizeSel.value = keepS;
  }
  function showVariantsInner() {
    const o = opts[selected];
    if (!o.skuPattern) { variantWrap.style.display = "none"; return; }
    const lbl = document.getElementById("variantLabel");
    if (!o.sizes) {
      sizeSel.style.display = "none"; sizeSel.innerHTML = "";
      if (lbl) lbl.textContent = P.colourLabel || ("🎨 Choose " + (P.variantWord || "the") + (ONJJEM_isUS() ? " color" : " colour"));
    } else {
      sizeSel.style.display = "";
      if (lbl) lbl.innerHTML = "👕 Choose " + (P.familyGuide ? "the " + (/KD/.test(o.sku) ? "KIDS'" : "ADULT") + " " : "") + esc(P.variantWord || "the T-shirt").replace(/^the /, P.familyGuide ? "" : "the ") + " size &amp; " + (ONJJEM_isUS() ? "color" : "colour");
    }
    const keepC = colourSel.value;
    colourSel.innerHTML = (o.pickColour ? `<option value="">${esc(o.pickColour)}</option>` : "") + o.colours.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("");
    if (keepC && o.colours.some(x => x[0] === keepC)) colourSel.value = keepC;
    fillSizes();
    variantWrap.style.display = "block";
    const allEls = app.querySelectorAll(".option");
    const selEl = P.familyGuide ? allEls[allEls.length - 1] : allEls[selected];
    if (selEl) selEl.after(variantWrap);
  }
  // The option as it will be ordered, with the chosen size and colour.
  function chosen() {
    const o = opts[selected];
    if (addInfo) return Object.assign({}, o, { sku: addInfo.sku, name: addInfo.productName });
    if (!o.skuPattern) return o;
    if (o.pickColour && !colourSel.value) return null;
    const colour = o.colours.find(x => x[0] === colourSel.value) || o.colours[0];
    if (!o.sizes) return Object.assign({}, o, { sku: o.skuPattern.replace("{colour}", colour[0]), name: `${o.name} (${colour[1]})` });
    const size = o.sizes.find(x => x[0] === sizeSel.value);
    if (!size) return null;
    return Object.assign({}, o, {
      sku: o.skuPattern.replace("{size}", size[0]).replace("{colour}", colour[0]),
      name: `${o.name} (${size[1]}, ${colour[1]})`
    });
  }
  showVariants();
  const input = document.getElementById("photoInput");
  const box = document.getElementById("uploadBox");
  const status = document.getElementById("status");
  // Show the picture on the chosen garment colour (colours entries can carry a hex as 3rd item).
  function applySwatch() {
    const o = opts[selected];
    const img = box.querySelector("img.u-preview");
    if (!o.colours || !o.colours[0][2]) { window.ONJJEM_THUMB_BG = null; if (img) img.style.background = ""; return; }
    const c = o.colours.find(x => x[0] === colourSel.value) || o.colours[0];
    window.ONJJEM_THUMB_BG = c[2];
    if (img) { img.style.background = c[2]; img.style.padding = "12px"; img.style.borderRadius = "12px"; }
  }
  colourSel.addEventListener("change", () => { fillSizes(); applySwatch(); });
  let photos = []; // every photo the customer picked (for collage options)
  const isMulti = () => !!opts[selected].multi;
  const emptyBox = () => `<div class="u-icon">📸</div><div class="u-text">${isMulti() ? "Add up to " + opts[selected].multi + " photos" : "Add your photo"}</div><div class="u-hint">${esc(isMulti() ? (opts[selected].multiHint || "Pick 1, 4 or 9 photos for a perfect grid.") : (P.photoHint || "Clear, bright photos print best."))}</div><span class="u-btn">${ONJJEM_pickLabel()}</span><div class="u-private">🔒 Your photo stays private. It's only used to make your gift.</div>`;

  let isTextDesign = false;
  let isPresetDesign = false; // one of our ready-made designs (no cartoon step)
  const designWrap = document.getElementById("designWrap");
  function showDesigns() {
    if (!designWrap) return;
    const on = !!opts[selected].designs;
    designWrap.style.display = on ? "block" : "none";
    // Our designs are only for the options that allow them (towels): drop a picked design otherwise.
    if (!on && isPresetDesign) {
      isPresetDesign = false; photos = [];
      designWrap.querySelectorAll(".design-tile").forEach(x => x.classList.remove("picked"));
      refreshPhoto();
    }
  }
  const designToggle = document.getElementById("designToggle");
  if (designToggle) designToggle.addEventListener("click", () => { const g = document.getElementById("designGrid"); g.style.display = g.style.display === "none" ? "" : "none"; });
  if (designWrap) designWrap.querySelectorAll(".design-tile").forEach(t => t.addEventListener("click", async () => {
    const d = P.designs[Number(t.dataset.d)];
    designWrap.querySelectorAll(".design-tile").forEach(x => x.classList.toggle("picked", x === t));
    status.textContent = "";
    box.innerHTML = `<div class="u-text">Loading ${esc(d.name)}…</div>`;
    photos = [d.img]; isTextDesign = false; isPresetDesign = true; orient = pickedLayout;
    box.style.display = "";
    await refreshPhoto();
    onjjemGa("event", "select_content", { content_type: "design", item_id: d.name });
  }));
  const capText = document.getElementById("captionText");
  let capPos = "bottom", capTimer;
  capText.addEventListener("input", () => { clearTimeout(capTimer); capTimer = setTimeout(refreshPhoto, 250); });
  document.querySelectorAll(".capPos").forEach(b => b.addEventListener("click", () => {
    capPos = b.dataset.pos;
    document.querySelectorAll(".capPos").forEach(x => x.style.borderColor = x === b ? "var(--gold)" : "");
    refreshPhoto();
  }));
  let orient = null; // "portrait" | "landscape", set from the photo, customer can switch
  let pickedLayout = null; // the layout they chose at the top of the page (pages with P.look)
  const orientWrap = document.getElementById("orientWrap");
  const nominalOrient = o => (o.ratio && o.ratio[0] > o.ratio[1]) ? "landscape" : "portrait";
  function targetRatio(o) {
    if (!o.ratio) return null;
    let [w, h] = o.ratio;
    if (o.blanket && rhymeLines().length) return w > h ? [h, w] : [w, h]; // a rhyme sits under the picture, so it's always tall
    if (o.orient && orient && orient !== nominalOrient(o) && w !== h) [w, h] = [h, w];
    return [w, h];
  }
  // Everything that turns the picture into the exact print file.
  async function finalize(src, words, forPrint) {
    const o = opts[selected];
    let out = src;
    if (o.bandana) return ONJJEM_bandana(out, words, forPrint, o.sku);
    if (o.giftwrap) return ONJJEM_giftwrap(out, words, forPrint, o.giftwrap, o.wrapBg);
    const r = targetRatio(o), paint = painted();
    if (o.blanket) {
      const rhyme = rhymeLines(), note = noteText();
      if (words && !rhyme.length && !paint) out = await ONJJEM_addCaption(await ONJJEM_cropTo(out, r[0], r[1]), words, note ? "top" : capPos); // the note needs the bottom corner
      const art = await ONJJEM_STORY.blanket(out, { w: r[0], h: r[1], painted: paint, rhyme, note }, forPrint ? 4200 : 1200);
      if (!forPrint) return showStory(art, paint || rhyme.length > 0);
      out = art.canvas.toDataURL("image/jpeg", 0.93);
      return (r[0] > r[1]) !== (o.ratio[0] > o.ratio[1]) ? ONJJEM_rotate90(out) : out;
    }
    if (r && !o.wrap) out = paint ? await ONJJEM_padTo(out, r[0], r[1]) : await ONJJEM_cropTo(out, r[0], r[1]);
    out = await ONJJEM_addCaption(out, words, capPos);
    if (o.wrap) out = await ONJJEM_mugWrap(out, o.wrap, paint);
    else if (forPrint && r && r[0] !== r[1] && (r[0] > r[1]) !== (o.ratio[0] > o.ratio[1])) out = await ONJJEM_rotate90(out);
    // Ready-made designs are file links; always send the actual picture.
    if (forPrint && typeof out === "string" && !out.startsWith("data:")) out = await ONJJEM_inlineImage(out);
    return out;
  }
  document.querySelectorAll(".orientBtn").forEach(b => b.addEventListener("click", () => { orient = b.dataset.o; refreshPhoto(); }));

  // ── Bedtime rhyme and Hidden Corner note (blankets) ──
  const sid = id => document.getElementById(id);
  const rhymeLines = () => story && sid("rhymeOn").checked ? sid("rhymeText").value.split(/\n+/).map(l => l.trim()).filter(Boolean).slice(0, 4) : [];
  const noteText = () => story ? sid("cornerNote").value.trim() : "";
  // Turns the design into the blanket picture, and fills in the previews beside the boxes they're typing in.
  let storyTurn = 0, storyHint = () => {};
  async function showStory(art, plain) {
    const turn = storyTurn, pic = await ONJJEM_STORY.asBlanket(art.canvas, plain), flat = document.createElement("canvas"), g = flat.getContext("2d");
    flat.width = pic.width; flat.height = pic.height; g.fillStyle = "#fff"; g.fillRect(0, 0, flat.width, flat.height); g.drawImage(pic, 0, 0);
    const src = flat.toDataURL("image/jpeg", 0.88), big = sid("storyPic"), corner = sid("cornerPic");
    if (turn !== storyTurn) return src;
    big.hidden = !rhymeLines().length; if (!big.hidden) big.src = src;
    corner.hidden = !art.label; if (art.label) corner.src = ONJJEM_STORY.closeUp(pic, art.canvas, art.label).toDataURL("image/jpeg", 0.9);
    return src;
  }
  // Before they've added a photo, show how it looks with one of ours.
  async function storyExample() {
    if (!story || photos.length) return;
    storyTurn++;
    if (!rhymeLines().length && !noteText()) { sid("storyPic").hidden = sid("cornerPic").hidden = true; return; }
    await finalize("/img/home/cartoon-photo.webp", "", false).catch(() => {});
  }
  let storyTimer;
  const storyLater = () => { clearTimeout(storyTimer); storyTimer = setTimeout(() => (photos.length ? refreshPhoto() : storyExample()), 350); };
  if (story) {
    const names = sid("rhymeNames"), go = sid("rhymeGo"), msg = sid("rhymeMsg"), text = sid("rhymeText"), note = sid("cornerNote"), cap = document.getElementById("captionWrap");
    if (cap) cap.after(sid("story"));
    storyHint = () => { sid("storyHint").textContent = photos.length ? "This is exactly how it will print. Blankets with a rhyme are printed tall." : "Shown with one of our photos. Add yours above to see it on your blanket."; };
    sid("rhymeOn").addEventListener("change", e => { sid("rhymeBox").hidden = !e.target.checked; if (e.target.checked) { onjjemGa("event", "blanket_rhyme_open"); names.focus({ preventScroll: true }); } storyLater(); });
    async function write() {
      if (!names.value.trim()) { msg.textContent = "Type a name or two first, like Nana and Leo."; names.focus(); return; }
      go.disabled = true; msg.textContent = "Writing your rhyme…";
      try {
        const lines = await ONJJEM_STORY.rhyme(names.value, text.value);
        text.value = lines.join("\n"); sid("rhymeEdit").hidden = false; msg.textContent = ""; go.textContent = "Try another rhyme"; onjjemGa("event", "blanket_rhyme");
        storyHint(); await (photos.length ? refreshPhoto() : storyExample());
      } catch (e) { msg.textContent = (e && e.say) || "That didn't work. Please try again."; }
      go.disabled = false;
    }
    go.addEventListener("click", write);
    names.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); write(); } });
    text.addEventListener("input", storyLater);
    note.addEventListener("input", () => { const left = 90 - note.value.length; sid("noteLeft").textContent = left < 31 ? left + (left === 1 ? " letter left." : " letters left.") : ""; storyLater(); });
    note.addEventListener("change", () => { if (note.value.trim()) onjjemGa("event", "blanket_note"); });
    if (new URLSearchParams(location.search).get("rhyme")) { sid("rhymeOn").checked = true; sid("rhymeBox").hidden = false; }
  }

  let afterPhoto = () => {};
  async function refreshPhoto() {
    const turn = ++storyTurn, latest = () => !story || turn === storyTurn;
    if (story) storyHint();
    const o0 = opts[selected];
    orientWrap.style.display = photos.length && o0.orient && !o0.wrap && o0.ratio && o0.ratio[0] !== o0.ratio[1] && !(o0.blanket && rhymeLines().length) ? "block" : "none";
    document.querySelectorAll(".orientBtn").forEach(x => x.style.borderColor = x.dataset.o === orient ? "var(--gold)" : "");
    if (!photos.length) document.getElementById("captionWrap").style.display = "none";
    if (!photos.length) { photo = null; box.classList.remove("has-photo", "on-blanket"); box.innerHTML = emptyBox(); tellLook(null); showCartoonBtn(); afterPhoto(); storyExample(); return; }
    if (isMulti() && (photos.length > 1 || opts[selected].jemzi)) {
      box.innerHTML = `<div class="u-text">${opts[selected].jemzi ? "Jemzi is arranging your photos…" : "Building your collage…"}</div>`;
      photo = opts[selected].jemzi ? await ONJJEM_buildJemzi(photos.slice(0, opts[selected].multi), opts[selected].jemzi === "xmas") : await ONJJEM_buildCollage(photos.slice(0, opts[selected].multi), P.look ? targetRatio(opts[selected]) : opts[selected].ratio);
    } else {
      photo = photos[0];
    }
    if (opts[selected].hideJemzi && photo) photo = await ONJJEM_hideJemzi(photo, opts[selected].ratio);
    const n = isMulti() ? Math.min(photos.length, opts[selected].multi) : 1;
    box.classList.add("has-photo");
    document.getElementById("captionWrap").style.display = isTextDesign || (opts[selected].blanket && (painted() || rhymeLines().length)) ? "none" : "block";
    if (!orient) { const im = await ONJJEM_loadImg(photo); orient = im.width > im.height ? "landscape" : "portrait"; document.querySelectorAll(".orientBtn").forEach(x => x.style.borderColor = x.dataset.o === orient ? "var(--gold)" : ""); }
    const o1 = opts[selected];
    if (story) document.querySelectorAll(".capPos").forEach(b => b.style.display = o1.blanket && noteText() ? "none" : ""); // the note has the bottom corner, so words go at the top
    const shown = painted() && earlyOk() ? early.previewSrc : await finalize(photo, isTextDesign ? "" : capText.value, false);
    if (!latest()) return;
    box.classList.toggle("on-blanket", !!o1.blanket);
    const label = o1.wrap ? "This wraps around your " + (P.wrapWord || "mug") + " (your picture shows on both sides)" : (o1.ratio ? "This is exactly how it will print" : "Tap to change");
    box.innerHTML = `<img class="u-preview" src="${shown}" alt="Your photo" style="${o1.wrap ? "max-height:140px" : ""}${P.round ? ";border-radius:50%" : ""}"><div class="u-text">✓ ${isPresetDesign ? "Design chosen" : (n > 1 ? n + " photos added" : "Photo added")}</div><div class="u-hint">${label}${P.designsOnly || label === "Tap to change" ? "" : " · tap to change"}</div>`;
    applySwatch();
    tellLook(shown, n > 1 ? "collage" : isPresetDesign ? "design" : "photo");
    showCartoonBtn();
    afterPhoto();
  }
  let lookSees = null;
  const tellLook = (src, kind) => { if (lookSees) lookSees(src, kind); };

  // "See my FREE cartoon" straight after upload, before any buying.
  let cartoonBtn = null;
  const earlyOk = () => !!(early && photo && early.forPhoto === photos[0] && !isTextDesign && !isPresetDesign && !(isMulti() && photos.length > 1));
  const cartoonFee = () => ONJJEM_cartoonFee(opts[selected].sku, { cartoonFree: !!window.ONJJEM_CARTOON_FREE });
  // The total on the page always matches what checkout will charge, cartoon included.
  function showTotal() {
    const fee = earlyOk() && !addTok ? cartoonFee() : 0;
    document.getElementById("total").textContent = money(opts[selected].price + fee);
    document.getElementById("totalNote").textContent = fee ? `(includes your ${money(fee)} cartoon, ${ONJJEM_deliveryWord()})` : `(${ONJJEM_deliveryWord()})`;
  }
  function showCartoonBtn() {
    if (!P.cartoon || typeof ONJJEM_quickCartoon !== "function") return;
    if (!cartoonBtn) {
      cartoonBtn = document.createElement("button");
      cartoonBtn.type = "button";
      cartoonBtn.id = "cartoonNowBtn";
      box.insertAdjacentElement("afterend", cartoonBtn);
      cartoonBtn.addEventListener("click", async () => {
        if (!photo) { quickMode = true; onjjemGa("event", "quick_cartoon_click", { where: "gift_page" }); input.click(); return; } // choose a photo, then straight to the cartoon
        if (earlyOk()) { if (early.two) { photos = []; orient = pickedLayout; } early = null; await refreshPhoto(); return; }
        const forPhoto = photos[0];
        ONJJEM_quickCartoon(photo, async r => {
          early = { forPhoto, previewId: r.previewId, previewSrc: r.previewSrc, kind: r.kind };
          await refreshPhoto();
          box.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      });
    }
    showTotal();
    const can = !P.designsOnly && (!photo || (!isTextDesign && !isPresetDesign && !(isMulti() && photos.length > 1)));
    cartoonBtn.style.display = can ? "" : "none";
    if (!can) return;
    if (earlyOk()) {
      box.innerHTML = `<img class="u-preview" src="${early.previewSrc}" alt="Your cartoon"><div class="u-text">✓ Your ${painted() ? "painting" : "cartoon"} is on your gift</div><div class="u-hint">The preview mark won't be printed · tap to change photo</div>`;
      // Show the cartoon on the actual gift (wrapping paper, mug, print…), not just the cartoon on its own.
      const shownFor = early.previewSrc, now = storyTurn, latestNow = () => !story || now === storyTurn;
      finalize(shownFor, isTextDesign ? "" : capText.value, false).then(img => {
        const el = box.querySelector("img.u-preview");
        if (el && earlyOk() && early.previewSrc === shownFor && latestNow()) { el.src = img; if (opts[selected].wrap) el.style.maxHeight = "140px"; if (P.round) el.style.borderRadius = "50%"; tellLook(img, "cartoon"); }
      }).catch(() => {});
      cartoonBtn.className = "buy-link";
      cartoonBtn.textContent = early.two ? "Take this picture off" : "Use my original photo instead";
    } else {
      const fee = cartoonFee();
      cartoonBtn.className = "bb bb-cartoon"; cartoonBtn.style.marginTop = ".9rem";
      cartoonBtn.innerHTML = ONJJEM_bubble("🎨", "Turn my photo into a cartoon", addTok ? "Preview free" : fee ? `+${money(fee)}, preview free` : "Included free with this gift", !addTok && !!fee);
    }
  }

  optionEls.forEach(el => el.addEventListener("click", async () => {
    const wasMulti = isMulti();
    selected = Number(el.dataset.i);
    optionEls.forEach(e => e.classList.toggle("selected", e === el));
    el.querySelector("input").checked = true;
    showTotal();
    showVariants();
    showDesigns();
    input.multiple = isMulti();
    if (P.onOption) await P.onOption(opts[selected]);
    showLater();
    await refreshPhoto();
  }));
  input.multiple = isMulti();
  box.innerHTML = emptyBox();
  showCartoonBtn();
  // Came from the free cartoon page (/cartoon)? Bring their photo and cartoon with them.
  (async () => {
    try {
      const pc = JSON.parse(sessionStorage.getItem("onjjem_pending_cartoon") || "null");
      if (!pc || !pc.photo || !P.cartoon || P.designsOnly) return;
      sessionStorage.removeItem("onjjem_pending_cartoon");
      photos = [pc.photo];
      if (pc.previewId && pc.previewSrc) early = { forPhoto: photos[0], previewId: pc.previewId, previewSrc: pc.previewSrc, kind: pc.kind, two: pc.two };
      else photoKind = pc.kind || "";
      await refreshPhoto();
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (e) {}
  })();
  showDesigns();
  // Pages that build their own design (e.g. football shirts) hand it over here.
  window.ONJJEM_setDesign = async (dataUrl) => {
    photos = dataUrl ? [dataUrl] : []; isTextDesign = true; isPresetDesign = true; orient = pickedLayout;
    box.style.display = dataUrl ? "" : (P.designsOnly ? "none" : "");
    await refreshPhoto();
  };
  window.ONJJEM_currentOption = () => opts[selected];

  // Big "See YOUR cartoon FREE" button at the top: straight to the photo picker,
  // then straight to the free cartoon. No scrolling, no product choice first.
  let quickMode = false;
  const qBtn = document.getElementById("quickCartoonBtn");
  if (qBtn) qBtn.addEventListener("click", () => {
    quickMode = true;
    onjjemGa("event", "quick_cartoon_click");
    input.click();
  });

  // Photo upload
  box.addEventListener("click", () => { if (!P.designsOnly) input.click(); });
  box.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") input.click(); });
  input.addEventListener("change", async () => {
    const files = Array.from(input.files || []);
    if (!files.length) return;
    status.textContent = "";
    box.innerHTML = `<div class="u-text">Loading your photo${files.length > 1 ? "s" : ""}…</div>`;
    try {
      const max = isMulti() ? opts[selected].multi : 1;
      if (files.length > max) status.textContent = `We've used your first ${max} photos.`;
      photos = await Promise.all(files.slice(0, max).map(ONJJEM_readPhoto));
      orient = pickedLayout; photoKind = "";
      await refreshPhoto();
      input.value = "";
      if (quickMode) {
        quickMode = false;
        if (cartoonBtn && cartoonBtn.style.display !== "none") { box.scrollIntoView({ behavior: "smooth", block: "center" }); cartoonBtn.click(); }
      }
    } catch (err) {
      photos = []; await refreshPhoto();
      status.textContent = err.message;
    }
  });

  // Typed words / slogans
  document.getElementById("typeBtn")?.addEventListener("click", () => {
    const o = opts[selected];
    const tr = targetRatio(o);
    ONJJEM_openTextMaker(o.wrap ? 1.3 : (tr ? tr[0] / tr[1] : (o.aspect || P.textAspect || 1)), async dataUrl => {
      photos = [dataUrl];
      isTextDesign = true;
      await refreshPhoto();
      box.querySelector(".u-text").textContent = "✓ Your words are ready";
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
  input.addEventListener("change", () => { isTextDesign = false; isPresetDesign = false; if (designWrap) designWrap.querySelectorAll(".design-tile").forEach(x => x.classList.remove("picked")); }, true);

  // Buy
  const buyBtn = document.getElementById("buyBtn");
  const basketBtn = document.getElementById("basketBtn");
  const confirmBox = document.getElementById("confirmBox");
  const confirmRow = document.getElementById("confirmRow");
  // Only people's own photos need the tick, not our ready-made pictures.
  const needConfirm = () => !!confirmBox && !!photo && !isPresetDesign && !isTextDesign;
  const confirmOk = () => !needConfirm() || confirmBox.checked;
  if (confirmBox) confirmBox.addEventListener("change", () => { if (confirmBox.checked) { status.textContent = ""; confirmRow.classList.remove("needs-tick"); } });
  function startFlow(then) {
    if (!chosen()) { status.textContent = P.chooseMsg || "Please choose a size first 👕"; variantWrap.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    if (!photo) { status.textContent = P.needPhotoMsg || (P.designs && opts[selected].designs ? "Please add your photo or pick one of our pictures first 📸" : "Please add your photo first 📸"); (P.designsOnly && designWrap ? designWrap : box).scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    if (!confirmOk()) { status.textContent = "Please tick the box to say you're happy for us to print this photo ☝️"; confirmRow.classList.add("needs-tick"); confirmRow.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    status.textContent = "";
    if (earlyOk()) {
      const e = early;
      status.style.color = "var(--muted)";
      status.textContent = `Preparing your ${painted() ? "painting" : "cartoon"}…`;
      ONJJEM_finalCartoon(photo, e.previewId, e.kind === "storybook")
        .then(c => { status.textContent = ""; then({ addCartoon: true, confirmedCartoonBase64: c }); })
        .catch(err => {
          status.textContent = "";
          if (e.kind !== "storybook") { then({ addCartoon: true }); return; }
          ONJJEM_payWait(false); // a painting can't be made again from here, so never print something else in its place
          status.textContent = err && err.expired ? "Your painting has timed out. Please make it again (it's free), then add it to your gift." : "We couldn't fetch your painting. Please try again in a moment.";
          status.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      return;
    }
    const collage = isMulti() && photos.length > 1; // cartoons are for single photos
    // The photo is already shown on the page and the free cartoon has its own button above,
    // so go straight on (the extra "Looks good" + cartoon pop-ups were losing buyers).
    if (false && P.cartoon && !collage && !isTextDesign && !isPresetDesign && typeof ONJJEM_showPhotoPreview === "function") {
      ONJJEM_showPhotoPreview(photo, cartoonOpts => then(cartoonOpts));
    } else if (opts[selected].jemzi || opts[selected].hideJemzi) {
      // Jemzi designs: show the finished design big, and only continue once they're happy.
      finalize(photo, isTextDesign ? "" : capText.value, false).then(img => {
        const ov = document.createElement("div"); ov.className = "cartoon-preview-overlay";
        ov.innerHTML = `<div class="cartoon-preview-card" style="text-align:center"><div class="cartoon-preview-title">${opts[selected].hideJemzi ? "Here's your Jemzsaw! Can you spot Jemzi? 🦔" : "Here's your Jemzi! 💛"}</div>
          <img src="${img}" alt="Your design" style="width:100%;max-height:62vh;object-fit:contain;border-radius:10px;background:#fff;margin:.4rem 0 .7rem">
          <p class="cartoon-email-note">This is exactly how it will be printed.</p>
          <button class="cartoon-btn-primary" data-a="ok" style="width:100%">Love it, continue →</button>
          <button class="cartoon-btn-secondary" data-a="no" style="width:100%;margin-top:.5rem">Change my photos</button></div>`;
        document.body.appendChild(ov);
        ov.querySelector('[data-a="ok"]').onclick = () => { ov.remove(); then(null); };
        ov.querySelector('[data-a="no"]').onclick = () => { ov.remove(); box.scrollIntoView({ behavior: "smooth", block: "center" }); };
      });
    } else {
      then(null);
    }
  }
  buyBtn.addEventListener("click", () => { if (photo && chosen() && confirmOk() && !(opts[selected].jemzi || opts[selected].hideJemzi)) ONJJEM_payWait(true, earlyOk() ? `Preparing your ${painted() ? "painting" : "cartoon"}…` : "Opening secure checkout…"); startFlow(checkout); });
  basketBtn.addEventListener("click", () => startFlow(addToBasket));

  // Make the exact print file for this gift and put it in the basket.
  async function addToBasket(cartoonOpts) {
    const o = chosen();
    basketBtn.disabled = true; buyBtn.disabled = true;
    status.style.color = "var(--muted)";
    status.textContent = "Adding to your basket…";
    try {
      const words = isTextDesign ? "" : capText.value;
      let source = photo, cartoon = false;
      if (cartoonOpts && cartoonOpts.addCartoon) {
        let c = cartoonOpts.confirmedCartoonBase64;
        if (!c) {
          // Free previews used up: make the final cartoon now.
          status.textContent = "Making your cartoon… this takes a few seconds";
          const r = await fetch(`${API_BASE}/api/cartoonify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ base64Image: photo, mimeType: "image/jpeg", watermark: false, style: window.ONJJEM_CARTOON_STYLE || undefined }) });
          const d = await r.json();
          if (!d.base64Image) throw new Error("the cartoon couldn't be made");
          c = d.base64Image;
        }
        source = c.startsWith("data:") ? c : "data:image/png;base64," + c;
        cartoon = true;
      }
      let print = await finalize(source, words, true);
      print = P.pngMaxPx ? await ONJJEM_toPng(print, P.pngMaxPx) : await ONJJEM_limitSize(print, o.blanket ? 4200 : 2600);
      const preview = await finalize(source, words, false);
      // Mugs print a wide wrap (photo on both sides, blurred middle): show the picture itself in the basket, not the squashed wrap.
      const thumb = await ONJJEM_limitSize(o.wrap ? source : preview, 240);
      await ONJJEM_Basket.add({ sku: o.sku, name: o.name, price: o.price, cartoon, cartoonFree: !!window.ONJJEM_CARTOON_FREE, photo: print, thumb, page: location.pathname });
      onjjemGa("event", "add_to_cart", { currency: ONJJEM_cur(), value: o.price, items: [{ item_id: o.sku, item_name: o.name, price: o.price }] });
      status.textContent = "";
      // UK: offer a matching mug with the same picture on wall art, blankets and cushions.
      let mugOffer = null;
      if (!ONJJEM_isUS() && /^(H-BLA|canvas|cushion|hanger|art-print|poster|CLASSIC-POST)/.test(String(o.sku || ""))) {
        // Laid out to go round the mug, like our other mugs. (On its own the photo would be cut down to a strip.)
        mugOffer = { photo: await ONJJEM_mugWrap(await ONJJEM_limitSize(source, 2000), 2.4, painted()), thumb: await ONJJEM_limitSize(source, 240) };
      }
      ONJJEM_showAddedToast(thumb, o.name, mugOffer, o.sku);
    } catch (err) {
      status.style.color = "#ffb4a8";
      status.textContent = "Sorry, that didn't add (" + (err && err.message ? err.message : "please try again") + ").";
    } finally {
      basketBtn.disabled = false; buyBtn.disabled = false;
    }
  }

  async function checkout(cartoonOpts) {
    if (addTok) return sendLaterPhoto(cartoonOpts);
    const o = chosen();
    buyBtn.disabled = true;
    status.style.color = "var(--muted)";
    status.textContent = "Taking you to secure checkout…";
    onjjemGa("event", "begin_checkout", { currency: ONJJEM_cur(), value: o.price, items: [{ item_id: o.sku, item_name: o.name, price: o.price }] });
    ONJJEM_payWait(true, "Opening secure checkout…");
    try {
      const words = isTextDesign ? "" : capText.value;
      const extra = Object.assign({}, cartoonOpts || {});
      let finalPhoto = painted() && extra.confirmedCartoonBase64 ? null : await finalize(photo, words, true);
      if (extra.confirmedCartoonBase64) {
        // Show the customer the exact cartoon that will be printed, with their words.
        const cartoonUrl = extra.confirmedCartoonBase64.startsWith("data:") ? extra.confirmedCartoonBase64 : "data:image/png;base64," + extra.confirmedCartoonBase64;
        const finalCartoon = await finalize(cartoonUrl, words, true);
        extra.confirmedCartoonBase64 = P.pngMaxPx ? await ONJJEM_toPng(finalCartoon, P.pngMaxPx) : finalCartoon;
        box.innerHTML = `<img class="u-preview" src="${await finalize(cartoonUrl, words, false)}" alt="Your ${painted() ? "painting" : "cartoon"}"><div class="u-text">✓ ${painted() ? "Painting" : "Cartoon"} added — this is what we'll print</div>`;
      }
      if (!finalPhoto) finalPhoto = extra.confirmedCartoonBase64; // a painting of two photos has no single photo behind it
      const photoToSend = P.pngMaxPx ? await ONJJEM_toPng(finalPhoto, P.pngMaxPx) : finalPhoto;
      const res = await fetch(`${API_BASE}/api/stripe/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.assign({
          sku: o.sku,
          photoBase64: photoToSend,
          ...(ONJJEM_remindOn("remindBuy") ? { remindMe: true } : {}),
          ...(ONJJEM_isUS() ? { region: "us" } : {}),
          ...(window.ONJJEM_CARTOON_FREE ? { cartoonFree: true } : {}),
          ...(window.ONJJEM_GW_EMAIL ? { giveawayEmail: window.ONJJEM_GW_EMAIL } : {}),
          successUrl: window.location.origin + ONJJEM_home() + "?order=success&session_id={CHECKOUT_SESSION_ID}",
          cancelUrl: window.location.href.split("#")[0] + "#order"
        }, extra))
      });
      const data = await res.json().catch(() => ({}));
      if (data.url) { window.location.href = data.url; return; }
      throw new Error(data.error || "Checkout didn't start");
    } catch (err) {
      ONJJEM_payWait(false);
      buyBtn.disabled = false;
      status.style.color = "#ffb4a8";
      status.textContent = "Sorry, checkout didn't start (" + (err && err.message ? err.message : "connection problem") + "). Please try again, or email onjjemgifts@gmail.com and we'll sort it.";
    }
  }

  // ── Buy now, add your photo later ─────────────────────────────────────────
  const laterBtn = document.getElementById("laterBtn");
  function showLater() { if (laterBtn) laterBtn.style.display = laterOk(opts[selected]) && !photo ? "block" : "none"; }
  showLater();
  afterPhoto = () => { showLater(); if (confirmRow) confirmRow.style.display = needConfirm() ? "flex" : "none"; };
  afterPhoto();
  if (laterBtn) laterBtn.addEventListener("click", async () => {
    const o = chosen();
    if (!o) { status.textContent = P.chooseMsg || "Please choose a size first 👕"; variantWrap.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    laterBtn.disabled = true; buyBtn.disabled = true;
    status.style.color = "var(--muted)";
    status.textContent = "Taking you to secure checkout…";
    onjjemGa("event", "begin_checkout", { currency: ONJJEM_cur(), value: o.price, items: [{ item_id: o.sku, item_name: o.name, price: o.price }], photo_later: true });
    try {
      const res = await fetch(`${API_BASE}/api/stripe/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: o.sku,
          photoLater: true,
          page: location.pathname,
          ...(ONJJEM_remindOn("remindBuy") ? { remindMe: true } : {}),
          ...(ONJJEM_isUS() ? { region: "us" } : {}),
          successUrl: window.location.origin + ONJJEM_home() + "?order=success&photolater=1&session_id={CHECKOUT_SESSION_ID}",
          cancelUrl: window.location.href.split("#")[0] + "#order"
        })
      });
      const data = await res.json().catch(() => ({}));
      if (data.url) { window.location.href = data.url; return; }
      throw new Error(data.error || "Checkout didn't start");
    } catch (err) {
      laterBtn.disabled = false; buyBtn.disabled = false;
      status.style.color = "#ffb4a8";
      status.textContent = "Sorry, checkout didn't start (" + (err && err.message ? err.message : "connection problem") + "). Please try again.";
    }
  });
  // Hide the "later" link once they've added a photo (they can just buy).
  input.addEventListener("change", () => setTimeout(showLater, 50));

  // Came back from the email link to add the photo for a paid order.
  async function sendLaterPhoto(cartoonOpts) {
    buyBtn.disabled = true;
    status.style.color = "var(--muted)";
    status.textContent = "Sending your photo…";
    try {
      const words = isTextDesign ? "" : capText.value;
      const finalPhoto = await finalize(photo, words, true);
      const extra = Object.assign({}, cartoonOpts || {});
      const payload = { photoBase64: P.pngMaxPx ? await ONJJEM_toPng(finalPhoto, P.pngMaxPx) : finalPhoto };
      if (extra.confirmedCartoonBase64) {
        const cartoonUrl = extra.confirmedCartoonBase64.startsWith("data:") ? extra.confirmedCartoonBase64 : "data:image/png;base64," + extra.confirmedCartoonBase64;
        const finalCartoon = await finalize(cartoonUrl, words, true);
        payload.confirmedCartoonBase64 = P.pngMaxPx ? await ONJJEM_toPng(finalCartoon, P.pngMaxPx) : finalCartoon;
        if (painted()) payload.photoBase64 = payload.confirmedCartoonBase64;
      }
      const res = await fetch(`${API_BASE}/api/photo-later/${addTok}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "it didn't send");
      onjjemGa("event", "photo_later_sent", { item_id: addInfo && addInfo.sku });
      const ob = app.querySelector(".order-box");
      ob.innerHTML = `<div style="text-align:center;padding:1.5rem 0.5rem"><div style="font-size:3rem">🎉</div><h2 style="margin:0.4rem 0">Thank you, we've got your photo!</h2><p style="color:var(--muted);line-height:1.6">Your ${esc(addInfo ? addInfo.productName : "gift")} is now being made. We've emailed you a confirmation, and we'll let you know when it's on its way.</p><a class="btn" href="${ONJJEM_home()}" style="margin-top:0.8rem">Back to the shop</a></div>`;
      ob.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      buyBtn.disabled = false;
      status.style.color = "#ffb4a8";
      status.textContent = (err && err.message ? err.message : "Sorry, that didn't send.") + " If it keeps happening, just reply to your order email.";
    }
  }

  if (addTok) (async () => {
    const ob = app.querySelector(".order-box");
    const banner = document.createElement("div");
    banner.style.cssText = "background:rgba(243,208,120,.12);border:1.5px solid var(--gold,#F3D078);border-radius:12px;padding:0.9rem 1rem;margin:0 0 1rem;text-align:center;line-height:1.5";
    banner.textContent = "Loading your order…";
    ob.prepend(banner);
    // Only the photo step is needed: hide the product choices, basket and prices.
    const hide = el => { if (el) el.style.display = "none"; };
    [document.getElementById("options"), variantWrap, basketBtn, document.getElementById("remindBuy") && document.getElementById("remindBuy").closest("label"), ob.querySelector(".order-total"), ob.querySelector(".order-total") && ob.querySelector(".order-total").nextElementSibling, document.getElementById("stickyBuy")].forEach(hide);
    ob.querySelectorAll(".order-label").forEach(l => { if (/Choose/.test(l.textContent)) hide(l); });
    buyBtn.className = "btn";
    buyBtn.textContent = "Send my photo ✓";
    buyBtn.disabled = true;
    try {
      const r = await fetch(`${API_BASE}/api/photo-later/${addTok}`);
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "We couldn't find this order.");
      if (d.status !== "waiting") {
        banner.innerHTML = d.status === "refunded"
          ? "This order was refunded because no photo arrived within 14 days. You're welcome to order again below. 💛"
          : "🎉 We've already got the photo for this order, and your gift is being made.";
        hide(buyBtn); hide(box);
        return;
      }
      addInfo = d;
      const pat = o => o.skuPattern && new RegExp("^" + o.skuPattern.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{(size|colour)\}/g, ".+") + "$").test(d.sku);
      let i = opts.findIndex(o => o.sku === d.sku);
      if (i < 0) i = opts.findIndex(pat);
      if (i >= 0 && i !== selected) optionEls[i].click();
      banner.innerHTML = `<strong>${d.firstName ? "Hi " + esc(d.firstName) + "! " : ""}Your ${esc(d.productName)} is paid ✓</strong><br>Add your photo below, check it looks right, then tap <b>Send my photo</b>.`;
      buyBtn.disabled = false;
      ob.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      banner.textContent = (err && err.message ? err.message : "We couldn't load your order.") + " Please reply to your order email and we'll sort it.";
      hide(buyBtn);
    }
  })();

  // Sticky buy bar on mobile until the order box is on screen
  const sticky = document.getElementById("stickyBuy");
  const orderBox = document.getElementById("order");
  document.body.classList.add("has-sticky");
  if (P.look && !addTok && window.ONJJEM_look) {
    ONJJEM_look(P, {
      app, opts, fee: cartoonFee, photoShape: async () => { if (!photos.length || (isMulti() && photos.length > 1)) return null; const im = await ONJJEM_loadImg(photos[0]); return im.width / im.height; },
      selected: () => selected, select: i => { if (i !== selected) optionEls[i].click(); },
      orient: () => orient, layout: (o, keep) => { pickedLayout = keep ? o : null; orient = o; return photos.length ? refreshPhoto() : null; },
      watch: f => { lookSees = f; }, count: () => photos.length
    });
  } else if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      sticky.classList.toggle("show", !entries[0].isIntersecting && window.scrollY > 200);
    }).observe(orderBox);
    window.addEventListener("scroll", () => {
      const r = orderBox.getBoundingClientRect();
      const visible = r.top < window.innerHeight && r.bottom > 0;
      sticky.classList.toggle("show", !visible && window.scrollY > 200);
    }, { passive: true });
  }

  onjjemGa("event", "view_item", { currency: ONJJEM_cur(), value: fromPrice, items: opts.map(o => ({ item_id: o.sku, item_name: o.name, price: o.price })) });
}

// ── Basket ───────────────────────────────────────────────────────────────────
// Kept in the browser (IndexedDB, which can hold pictures) so it survives
// moving between pages. Checkout sends every gift with its own picture.
async function ONJJEM_limitSize(dataUrl, maxPx) {
  const img = await ONJJEM_loadImg(dataUrl);
  const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
  if (scale === 1 && dataUrl.startsWith("data:image/jpeg")) return dataUrl;
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
  const cx = c.getContext("2d");
  cx.fillStyle = window.ONJJEM_THUMB_BG || "#ffffff"; cx.fillRect(0, 0, c.width, c.height);
  cx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.9);
}

const ONJJEM_Basket = (() => {
  let memory = [];
  function db() {
    return new Promise((resolve, reject) => {
      try {
        const req = indexedDB.open("onjjem", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("basket");
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      } catch (e) { reject(e); }
    });
  }
  async function load() {
    try {
      const d = await db();
      return await new Promise(res => {
        const r = d.transaction("basket").objectStore("basket").get(ONJJEM_isUS() ? "items-us" : "items");
        r.onsuccess = () => res(r.result || []);
        r.onerror = () => res(memory);
      });
    } catch (e) { return memory; }
  }
  async function save(items) {
    memory = items;
    try {
      const d = await db();
      await new Promise(res => { const t = d.transaction("basket", "readwrite"); t.objectStore("basket").put(items, ONJJEM_isUS() ? "items-us" : "items"); t.oncomplete = res; t.onerror = res; });
    } catch (e) {}
    ONJJEM_updateBasketButton(items);
  }
  return {
    load,
    async add(item) {
      const items = await load();
      if (items.length >= 8) throw new Error("your basket is full (8 gifts max)");
      item.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      items.push(item); await save(items); return items;
    },
    async remove(id) { const items = (await load()).filter(i => i.id !== id); await save(items); return items; },
    async clear() { await save([]); }
  };
})();

function ONJJEM_bundlePercent(n) { return 0; } // multi-buy discount switched off

function ONJJEM_updateBasketButton(items) {
  const bag = document.querySelector(".lh-bag");
  if (bag) { // UK pages: the bag in the top row, instead of a floating button covering the page
    const n = bag.querySelector(".lh-n"); n.textContent = items.length; n.hidden = !items.length;
    bag.setAttribute("aria-label", `Basket, ${items.length} ${items.length === 1 ? "gift" : "gifts"}`);
    return;
  }
  let btn = document.getElementById("basketFab");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "basketFab"; btn.type = "button"; btn.className = "basket-fab";
    btn.addEventListener("click", ONJJEM_openBasket);
    document.body.appendChild(btn);
  }
  btn.innerHTML = `🧺<span class="basket-count">${items.length}</span>`;
  btn.style.display = items.length ? "flex" : "none";
  document.body.classList.toggle("has-basket", items.length > 0);
}

function ONJJEM_showAddedToast(thumb, name, mugOffer, sku) {
  const t = document.createElement("div");
  t.className = "cartoon-preview-overlay";
  ONJJEM_Basket.load().then(items => {
    const n = items.filter(i => i.sku !== "mug-addon").length, next = ONJJEM_bundlePercent(n + 1), now = ONJJEM_bundlePercent(n);
    const nudge = next > now ? `Add ${n === 1 ? "one more gift to save 10%" : "one more gift to save 12%"} on everything 🎁` : `You're saving ${now}% on your whole basket 🎉`;
    // Face wrapping paper: guide the customer through 3 rolls, each with its own picture, for £39.99.
    const rolls = items.filter(i => i.sku === "giftwrap-roll2").length, rollsLeft = (3 - (rolls % 3)) % 3;
    const rollMode = false; // 3-roll deal ended 19 Dec
    const rollNudge = rollMode ? (rollsLeft ? `Roll ${3 - rollsLeft} of 3 added. Add ${rollsLeft === 1 ? "1 more roll" : "2 more rolls"}, each with a different picture, and all 3 rolls are just £39.99 🎄` : `🎉 3 rolls for £39.99 applied in your basket`) : "";
    t.innerHTML = `
      <div class="cartoon-preview-card" style="text-align:center">
        <img src="${thumb}" alt="" style="max-height:130px;margin:0 auto 0.6rem;border-radius:10px">
        <div class="cartoon-preview-title">Added to your basket 🧺</div>
        <p class="cartoon-email-note">${esc(name)}</p>
        ${(rollNudge || (next > now || now > 0)) ? `<p class="cartoon-email-note" style="font-weight:700;color:#F3D078">${rollNudge || nudge}</p>` : ""}
        ${rollMode && rollsLeft ? `<button class="cartoon-btn-primary" data-a="roll" style="width:100%;margin:0.4rem 0">➕ Add roll ${4 - rollsLeft} with a different picture</button>` : ""}
        ${mugOffer ? `<div style="border:1px solid rgba(243,208,120,.5);border-radius:12px;padding:10px;margin:0.4rem 0 0.6rem">
          <div style="font-weight:800">☕ Add a matching mug with the same picture?</div>
          <div class="cartoon-email-note" style="margin:4px 0 8px">£11.99 (normally £12.99), in the same parcel</div>
          <button class="cartoon-btn-primary" data-a="mug" style="width:100%">Yes, add the mug</button>
        </div>` : ""}
        <button type="button" class="bb bb-basket bb-main" data-a="basket" style="margin-top:.6rem">${ONJJEM_bubble("", "My basket", `${items.length} ${items.length === 1 ? "gift" : "gifts"} inside`)}</button>
        <button class="${/^XSWEAT/.test(String(sku||"")) ? "cartoon-btn-primary" : "cartoon-btn-secondary"}" data-a="more" style="width:100%;margin-top:0.5rem">${/^XSWEAT/.test(String(sku||"")) ? "➕ Add another family member" : "Keep shopping"}</button>
      </div>`;
    document.body.appendChild(t);
    t.querySelector('[data-a="more"]').onclick = () => { t.remove(); if (/^XSWEAT/.test(String(sku || ""))) { const o = document.getElementById("order"); if (o) o.scrollIntoView({ behavior: "smooth", block: "start" }); } };
    const rb = t.querySelector('[data-a="roll"]');
    if (rb) rb.onclick = () => { location.href = "/giftwrap?deal=3"; };
    t.querySelector('[data-a="basket"]').onclick = () => { t.remove(); ONJJEM_openBasket(); };
    const mb = t.querySelector('[data-a="mug"]');
    if (mb) mb.onclick = async () => {
      mb.disabled = true; mb.textContent = "Adding…";
      try {
        await ONJJEM_Basket.add({ sku: "mug-addon", name: "Matching Photo Mug (11oz)", price: 11.99, cartoon: false, photo: mugOffer.photo, thumb: mugOffer.thumb, page: location.pathname });
        try { onjjemGa("event", "add_to_cart", { currency: "GBP", value: 11.99, items: [{ item_id: "mug-addon", item_name: "Matching mug", price: 11.99 }] }); } catch (e) {}
        t.remove(); ONJJEM_openBasket();
      } catch (e) { mb.textContent = "Sorry, try again"; mb.disabled = false; }
    };
  });
}

async function ONJJEM_openBasket() {
  const items = await ONJJEM_Basket.load();
  const old = document.getElementById("basketPanel"); if (old) old.remove();
  const panel = document.createElement("div");
  panel.id = "basketPanel"; panel.className = "cartoon-preview-overlay";
  const sub = items.reduce((a, i) => a + i.price + (i.cartoon ? ONJJEM_cartoonFee(i.sku, i) : 0), 0);
  const pct = ONJJEM_bundlePercent(items.filter(i => i.sku !== "mug-addon").length);
  // Low-margin gifts (golf balls) count towards the deal but aren't discounted themselves.
  const eligibleSub = items.filter(i => !/^(US-(GOLF|CANDLE|TOTE)|xmas-sack$|trick-bag|FTEE-|mug-addon$|cosy-bundle$|santa-sack-surprise$|jemzi-surprise-sack$)/.test(String(i.sku || ""))).reduce((a, i) => a + i.price + (i.cartoon ? ONJJEM_cartoonFee(i.sku, i) : 0), 0);
  const BF_ON = false;
  const bfOk = sku => /^(canvas-|mug-11oz$|mug-15oz$|magic-mug$|art-print-|poster-|cushion-|CLASSIC-POST)/.test(String(sku || ""));
  const bfSub = BF_ON ? items.filter(i => bfOk(i.sku)).reduce((a, i) => a + i.price, 0) : 0;
  const bfDisc = Math.round(bfSub * 15) / 100;
  const disc = bfDisc ? bfDisc + Math.round(items.filter(i => !bfOk(i.sku) && !/^(US-(GOLF|CANDLE|TOTE)|xmas-sack$|trick-bag|FTEE-|mug-addon$|cosy-bundle$|santa-sack-surprise$|jemzi-surprise-sack$)/.test(String(i.sku || ""))).reduce((a, i) => a + i.price + (i.cartoon ? ONJJEM_cartoonFee(i.sku, i) : 0), 0) * pct) / 100 : Math.round(eligibleSub * pct) / 100;
  const nextPct = ONJJEM_bundlePercent(items.length + 1);
  // 3 rolls of face wrapping paper (each with its own picture) = £39.99. Those rolls skip the bundle %.
  const rollDealK = 0; // 3 rolls for £39.99 deal ended 19 Dec
  const rollDealDisc = Math.round(rollDealK * 1998) / 100;
  const rollDealSub = Math.round(rollDealK * 3 * 1999) / 100;
  const rollEligible = rollDealK ? Math.max(0, eligibleSub - rollDealSub) : eligibleSub;
  const discAll = rollDealK && !bfDisc ? Math.round(rollEligible * pct) / 100 : disc;
  panel.innerHTML = `
    <div class="cartoon-preview-card basket-card">
      <div class="cartoon-preview-title">Your basket 🧺</div>
      ${items.length ? items.map(i => `
        <div class="basket-row">
          <img src="${i.thumb}" alt="">
          <div class="basket-info"><strong>${esc(i.name)}</strong>${i.cartoon ? (ONJJEM_cartoonFee(i.sku, i) ? "<small>+ cartoon £1.99</small>" : "<small>+ FREE cartoon</small>") : ""}</div>
          <div class="basket-price">${money(i.price + (i.cartoon ? ONJJEM_cartoonFee(i.sku, i) : 0))}</div>
          <button type="button" class="basket-remove" data-id="${i.id}" aria-label="Remove">✕</button>
        </div>`).join("") : `<p class="cartoon-email-note">Your basket is empty.</p>`}
      ${items.length ? `
        <div class="basket-sum"><span>Subtotal</span><span>${money(sub)}</span></div>
        
        ${rollDealK ? `<div class="basket-sum" style="color:#7ee2a0"><span>🎄 3 rolls for £39.99${rollDealK > 1 ? " ×" + rollDealK : ""}</span><span>−${money(rollDealDisc)}</span></div>` : ""}
        ${pct && !bfDisc && discAll > 0 ? `<div class="basket-sum" style="color:#7ee2a0"><span>Bundle discount (${pct}%${eligibleSub < sub ? " off eligible gifts" : ""})</span><span>−${money(discAll)}</span></div>` : ""}
        <div class="basket-sum"><span>${ONJJEM_isUS() ? "US shipping" : "UK delivery"}</span><span>FREE</span></div>
        <div class="basket-sum basket-total"><span>Total</span><span>${money(sub - discAll - rollDealDisc)}</span></div>
        ${!ONJJEM_isUS() && Date.now() < Date.parse("2026-12-13T00:00:00Z") ? `<p class="cartoon-email-note" style="color:#F3D078;font-weight:700;text-align:center">🎁 Order by 12 December and we'll email you a code for 10% off your next order</p>` : ""}
        ${nextPct > pct ? `<p class="cartoon-email-note" style="color:#F3D078;font-weight:700">Add ${items.length === 1 ? "1 more gift to save 10%" : "1 more gift to save 12%"} 🎁</p>` : ""}
        ${ONJJEM_nyNote() ? `<p class="cartoon-email-note" style="margin:.5rem 0 0">${ONJJEM_nyNote()}</p>` : ""}
        <button type="button" class="bb bb-pay" id="basketCheckout" style="margin-top:.8rem">${ONJJEM_bubble("", "Checkout", ONJJEM_payWords())}</button>
        ${ONJJEM_remindHtml("remindBasket")}
        <div id="basketStatus" class="cartoon-email-note" style="min-height:1.2em;margin-top:0.4rem"></div>
        <p class="cartoon-email-note" style="margin:0.5rem 0 0;font-size:0.82rem;color:#cfc6b4">🔒 Secure checkout by Stripe. Damaged? Replaced free.</p>` : ""}
      <button class="cartoon-btn-secondary" id="basketMore" style="width:100%;margin-top:0.5rem">Keep shopping</button>
      ${items.length ? `<button type="button" id="basketEmpty" style="display:block;margin:0.8rem auto 0;background:none;border:none;color:#bbb;text-decoration:underline;font-size:0.9rem;cursor:pointer">🗑️ Empty basket</button>` : ""}
    </div>`;
  document.body.appendChild(panel);
  panel.addEventListener("click", e => { if (e.target === panel) panel.remove(); });
  panel.querySelector("#basketMore").onclick = () => { panel.remove(); if (!window.PAGE && !/^\/(us\/)?(index\.html)?$/.test(location.pathname)) location.href = ONJJEM_isUS() ? "/us/" : "/"; };
  const emptyBtn = panel.querySelector("#basketEmpty");
  if (emptyBtn) emptyBtn.onclick = async () => {
    // No confirm(): in-app browsers (TikTok, Instagram, Facebook) block pop-ups, so ask with a second tap instead.
    if (!emptyBtn.dataset.sure) { emptyBtn.dataset.sure = "1"; emptyBtn.textContent = "Tap again to empty your basket"; emptyBtn.style.color = "#ffb4a8"; return; }
    await ONJJEM_Basket.clear(); ONJJEM_openBasket();
  };
  panel.querySelectorAll(".basket-remove").forEach(b => b.onclick = async () => { await ONJJEM_Basket.remove(b.dataset.id); ONJJEM_openBasket(); });
  const go = panel.querySelector("#basketCheckout");
  if (go) go.onclick = async () => {
    const st = panel.querySelector("#basketStatus");
    go.disabled = true; st.textContent = "Taking you to secure checkout…";
    onjjemGa("event", "begin_checkout", { currency: ONJJEM_cur(), value: sub - disc, items: items.map(i => ({ item_id: i.sku, item_name: i.name, price: i.price })) });
    try {
      const res = await fetch(`${API_BASE}/api/stripe/cart-checkout`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(i => ({ sku: i.sku, photoBase64: i.photo, cartoon: !!i.cartoon, cartoonFree: !!i.cartoonFree })),
          ...(ONJJEM_isUS() ? { region: "us" } : {}),
          ...(window.ONJJEM_GW_EMAIL ? { giveawayEmail: window.ONJJEM_GW_EMAIL } : {}),
          ...(ONJJEM_remindOn("remindBasket") ? { remindMe: true } : {}),
          successUrl: location.origin + ONJJEM_home() + "?order=success&basket=1&session_id={CHECKOUT_SESSION_ID}",
          cancelUrl: location.href.split("#")[0]
        })
      });
      const data = await res.json().catch(() => ({}));
      if (data.url) { location.href = data.url; return; }
      throw new Error(data.error || "checkout didn't start");
    } catch (err) {
      go.disabled = false;
      st.style.color = "#ffb4a8";
      st.textContent = "Sorry, checkout didn't start (" + (err.message || "connection problem") + "). Please try again or email onjjemgifts@gmail.com.";
    }
  };
}

document.addEventListener("DOMContentLoaded", async () => {
  const q = new URLSearchParams(location.search);
  if (q.get("order") === "success" && q.get("basket") === "1") await ONJJEM_Basket.clear();
  ONJJEM_updateBasketButton(await ONJJEM_Basket.load());
});

if (window.PAGE) {
  document.addEventListener("DOMContentLoaded", () => ONJJEM_renderLanding(window.PAGE));
}

// Reliable in-page jumps ("Make my blanket", category links). On phones the page keeps growing
// while images and fonts load, so a single smooth scroll can stop short on the first tap, and iOS
// can swallow the first tap while the toolbar is moving. Jump straight to the target on touch end
// (or click), then re-check as the layout settles.
(function () {
  let lastJump = 0, startX = 0, startY = 0, startT = 0;
  function jump(a, e) {
    const id = decodeURIComponent((a.getAttribute("href") || "").slice(1));
    const t = id && document.getElementById(id);
    if (!t) return false;
    if (e && e.cancelable) e.preventDefault();
    if (Date.now() - lastJump < 700) return true; // already handled by touchend
    lastJump = Date.now();
    const root = document.documentElement;
    const off = () => parseFloat(getComputedStyle(t).scrollMarginTop) || 0;
    const go = () => {
      const prev = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, Math.max(0, t.getBoundingClientRect().top + window.pageYOffset - off()));
      root.style.scrollBehavior = prev;
    };
    go();
    [100, 350, 800, 1600].forEach(ms => setTimeout(() => { if (Math.abs(t.getBoundingClientRect().top - off()) > 3) go(); }, ms));
    try { history.replaceState(null, "", "#" + id); } catch (err) {}
    return true;
  }
  const link = e => e.target && e.target.closest && e.target.closest('a[href^="#"]');
  document.addEventListener("touchstart", e => { const t = e.touches && e.touches[0]; if (t) { startX = t.clientX; startY = t.clientY; startT = Date.now(); } }, { passive: true });
  document.addEventListener("touchend", e => {
    const a = link(e); const t = e.changedTouches && e.changedTouches[0];
    if (!a || !t) return;
    if (Math.abs(t.clientX - startX) > 10 || Math.abs(t.clientY - startY) > 10 || Date.now() - startT > 600) return; // a scroll or long press, not a tap
    jump(a, e);
  });
  document.addEventListener("click", e => { const a = link(e); if (a) jump(a, e); });
})();


(function(){function mark(){try{var p=location.pathname.replace(/\/$/,"").replace(/\.html$/,"");document.querySelectorAll(".cat-bar a").forEach(function(a){var h=a.getAttribute("href").replace(/\/$/,"");if(h===p||(h==="/christmas"&&0)){a.classList.add("on");a.setAttribute("aria-current","page")}})}catch(e){}}
if(document.readyState!=="loading")mark();else document.addEventListener("DOMContentLoaded",mark);setTimeout(mark,400);})();

// Slide-out category menu (UK header)
(function(){
  function el(s){return document.querySelector(s)}
  function set(open){var d=el(".cat-drawer"),s=el(".cat-shade"),b=el(".cat-open,.lh-menu");if(!d)return;
    if(open){d.hidden=false;s.hidden=false;requestAnimationFrame(function(){d.classList.add("on");s.classList.add("on")});document.documentElement.style.overflow="hidden"}
    else{d.classList.remove("on");s.classList.remove("on");setTimeout(function(){d.hidden=true;s.hidden=true},250);document.documentElement.style.overflow=""}
    if(b)b.setAttribute("aria-expanded",open?"true":"false");
    if(open){try{gtag("event","menu_open")}catch(e){}}}
  document.addEventListener("click",function(e){
    if(e.target.closest(".cat-open,.lh-menu")){e.preventDefault();set(true)}
    else if(e.target.closest(".lh-bag")){ONJJEM_openBasket()}
    else if(e.target.closest(".lh-find")){var f=el("#lhSearch"),fb=el(".lh-find");f.hidden=!f.hidden;fb.setAttribute("aria-expanded",f.hidden?"false":"true");if(!f.hidden){var gi=el("#gsearch");if(gi)gi.focus()}}
    else if(e.target.closest(".cd-x")||e.target.closest(".cat-shade")){set(false)}});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")set(false)});
})();
