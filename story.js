// New features on trial: on for anyone who opens a page with ?try=new (on that phone until ?try=off), and for everyone
// once ONJJEM_NEW_FOR_EVERYONE is switched to true. landing.js and cartoonify-shared.js use the same switch.
var ONJJEM_NEW_FOR_EVERYONE = false;
if (window.ONJJEM_NEW === undefined) window.ONJJEM_NEW = (function () { try { var t = new URLSearchParams(location.search).get("try"); if (t === "new") localStorage.setItem("onjjem_try", "1"); if (t === "off") localStorage.removeItem("onjjem_try"); return ONJJEM_NEW_FOR_EVERYONE || localStorage.getItem("onjjem_try") === "1"; } catch (e) { return ONJJEM_NEW_FOR_EVERYONE; } })();

// Storybook words and pictures: the bedtime rhyme and Hidden Corner note on blankets, and the pet diary
// calendar. Each design is drawn here once, for the preview and for the print file, so what people see
// is what gets printed.
var ONJJEM_STORY = (function () {
  "use strict";
  var CREAM = "#fbf6ec", INK = "#4a3a2e", ROSE = "#c4897b"; // cream matches storybook.ts on the server
  var STORY = '"ONJJEM Story", Georgia, "Times New Roman", serif', NOTE = '"ONJJEM Note", Georgia, "Times New Roman", serif';

  // Exact print areas from the printer (31 Dec 2026). UK blankets print wide, US ones print tall. The outer
  // few per cent can go into the hem, so words stay well inside it.
  var BLANKETS = {
    "H-BLA-PBMWHITE": [5910, 3840], "H-BLA-PBMPINK": [5910, 3840], "H-BLA-PBLWHITE": [8625, 5700], "H-BLA-PBLPINK": [8625, 5700], "H-BLA-MINK-LARGE": [19370, 16417],
    "US-BLANKET-S": [4875, 6375], "US-BLANKET-M": [7875, 9375], "US-BLANKET-L": [9375, 12375]
  };

  // ── Bits and pieces ──
  var pics = {};
  function load(src) { return new Promise(function (ok, bad) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { bad(new Error("picture didn't load")); }; i.src = src; }); }
  function keep(src) { return (pics[src] = pics[src] || load(src).catch(function (e) { delete pics[src]; throw e; })); }
  var ready = null;
  function fonts() {
    if (!ready) ready = Promise.all([["ONJJEM Story", "/fonts/story.woff2"], ["ONJJEM Note", "/fonts/story-note.woff2"]].map(function (f) { return new FontFace(f[0], "url(" + f[1] + ")").load().then(function (x) { document.fonts.add(x); }); })).catch(function () { ready = null; });
    return ready;
  }
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  // Proper printer's quotes and dashes
  function neat(t) {
    return String(t || "").replace(/\s+/g, " ").trim().replace(/(^|[\s(\u2014-])"/g, "$1\u201c").replace(/"/g, "\u201d").replace(/(^|[\s(\u201c])'/g, "$1\u2018").replace(/'/g, "\u2019").replace(/\s--?\s/g, " \u2014 ");
  }
  function wrap(g, text, max) {
    var out = [], line = "";
    neat(text).split(" ").forEach(function (w) {
      var t = line ? line + " " + w : w;
      if (g.measureText(t).width > max && line) { out.push(line); line = w; } else line = t;
    });
    if (line) out.push(line);
    return out;
  }
  // A last line with one short word on it looks like a mistake, so even the lines out.
  function evenWrap(g, text, max) {
    var lines = wrap(g, text, max), n = lines.length, w = max;
    for (var i = 0; n > 1 && i < 24; i++) { var next = wrap(g, text, w * .97); if (next.length > n) break; w *= .97; lines = next; }
    return lines;
  }
  function letters(g, t, x, y, size, weight) { // a hair thicker than on paper, so thin strokes don't sink into the fleece
    g.lineJoin = "round"; g.lineWidth = size * weight; g.strokeStyle = g.fillStyle; if (weight) g.strokeText(t, x, y); g.fillText(t, x, y);
  }
  function heart(g, x, y, s, colour) {
    g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, .38); g.bezierCurveTo(-.62, -.02, -.5, -.5, -.22, -.5); g.bezierCurveTo(-.08, -.5, 0, -.4, 0, -.3); g.bezierCurveTo(0, -.4, .08, -.5, .22, -.5); g.bezierCurveTo(.5, -.5, .62, -.02, 0, .38); g.closePath(); g.fillStyle = colour; g.fill(); g.restore();
  }
  function box(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function edgeColour(im) { // the plain paper colour in the corner of a painted picture
    try { var c = canvas(8, 8), g = c.getContext("2d"); g.drawImage(im, 0, 0, Math.max(1, im.width * .012), Math.max(1, im.height * .012), 0, 0, 8, 8); var d = g.getImageData(3, 3, 1, 1).data; return "rgb(" + d[0] + "," + d[1] + "," + d[2] + ")"; } catch (e) { return CREAM; }
  }

  // ── Hidden Corner: a little stitched label ──
  function label(g, W, H, note, onPaper, room) { // room = the widest it may be, when it has to fit beside a picture
    var S = Math.min(W, H), edge = S * .075, pad = S * .024, max = room ? room - pad * 2.5 : Math.min(W * (W > H ? .29 : .46), S * .5), size = S * .029, lines;
    for (; ; size *= .96) { g.font = size + "px " + NOTE; lines = evenWrap(g, note, max); if (lines.length <= 5 || size < S * .019) break; }
    var lh = size * 1.3, tw = Math.max.apply(null, lines.map(function (l) { return g.measureText(l).width; })), hs = size * .78;
    var w = tw + pad * 2.5, h = lines.length * lh + hs * 1.25 + pad * 1.7, x = W - edge - w, y = H - edge - h, r = S * .012;
    g.save();
    if (!onPaper) { g.shadowColor = "rgba(30,20,10,.28)"; g.shadowBlur = S * .014; g.shadowOffsetY = S * .003; }
    box(g, x, y, w, h, r); g.fillStyle = onPaper ? "#fffdf8" : "#fdf9f1"; g.fill(); g.restore();
    g.save(); var i = S * .0075; box(g, x + i, y + i, w - i * 2, h - i * 2, r * .6); g.setLineDash([S * .0095, S * .0065]); g.lineCap = "round"; g.lineWidth = S * .0024; g.strokeStyle = ROSE; g.stroke(); g.restore();
    heart(g, x + w / 2, y + pad * .85 + hs * .5, hs, ROSE);
    g.save(); g.font = size + "px " + NOTE; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = INK;
    lines.forEach(function (l, n) { letters(g, l, x + w / 2, y + pad * .85 + hs * 1.25 + lh * (n + .76), size, .02); });
    g.restore();
    return { x: x, y: y, w: w, h: h };
  }

  // Someone's own photo above a rhyme: same soft painted edge as the Storybook pictures.
  function softPhoto(im, edge) {
    var a = Math.max(.86, Math.min(1.3, im.width / im.height)), sw = Math.min(im.width, im.height * a), sh = sw / a, k = Math.min(1, 2600 / Math.max(sw, sh)), c = canvas(sw * k, sh * k), g = c.getContext("2d");
    g.drawImage(im, (im.width - sw) / 2, (im.height - sh) * .35, sw, sh, 0, 0, c.width, c.height);
    if (edge) { g.globalCompositeOperation = "destination-in"; g.imageSmoothingQuality = "high"; g.drawImage(edge, 0, 0, c.width, c.height); }
    return c;
  }

  // o = { w, h: the print area the way round they chose, painted: a Storybook picture, rhyme: [lines], note }
  async function blanket(src, o, px) {
    await fonts();
    var im = await load(src), k = px / Math.max(o.w, o.h), W = Math.round(o.w * k), H = Math.round(o.h * k), S = Math.min(W, H), c = canvas(W, H), g = c.getContext("2d"), spot = null, room = 0;
    var rhyme = (o.rhyme || []).map(neat).filter(Boolean).slice(0, 4), note = neat(o.note);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    if (!rhyme.length && !o.painted) { // the photo fills the whole blanket
      var f = Math.max(W / im.width, H / im.height), sw = W / f, sh = H / f; g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 0, 0, W, H);
    } else {
      g.fillStyle = o.painted ? edgeColour(im) : CREAM; g.fillRect(0, 0, W, H);
      if (rhyme.length) {
        var foot = note ? label(g, W, H, note, true).y - S * .03 : H - S * .1, slim = H > W * 1.35, size = S * (slim ? .066 : .053), least = S * .044, wide = W * .86;
        var fits = function () { g.font = size + "px " + STORY; return Math.max.apply(null, rhyme.map(function (l) { return g.measureText(l).width; })) <= wide; };
        while (!fits() && size > least) size *= .97;
        // Long names: carry a line over instead of shrinking everything until nobody can read it.
        if (!fits()) { wide = W * .9; rhyme = rhyme.reduce(function (all, l) { return all.concat(evenWrap(g, l, wide)); }, []); }
        var lh = size * (slim ? 1.46 : 1.38), th = lh * rhyme.length, art = o.painted ? im : softPhoto(im, await keep("/img/soft-edge.webp").catch(function () { return null; }));
        var low = foot - th - S * .1, top = S * (o.painted ? .035 : .06), q = Math.min((W * (o.painted ? .97 : .88)) / art.width, (low - top) / art.height), aw = art.width * q, ah = art.height * q, spare = Math.max(0, low - top - ah);
        g.drawImage(art, (W - aw) / 2, top + spare * .42, aw, ah);
        var ty = top + ah + spare * .72; heart(g, W / 2, ty + S * .032, S * .026, ROSE);
        g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = INK; g.font = size + "px " + STORY;
        rhyme.forEach(function (l, n) { letters(g, l, W / 2, ty + S * .078 + lh * (n + .74), size, .014); });
      } else {
        // A painted picture on its own. With a note, the label goes beside it if there's space, or underneath.
        var m = S * .02, z = Math.min((W - m * 2) / im.width, (H - m * 2) / im.height), side = (W - im.width * z) / 2, beside = side > S * .28;
        if (note && beside) room = side + im.width * z * .05 - S * .075;
        else if (note) { var l = label(g, W, H, note, true); z = Math.min(z, (l.y - S * .015 - m) / im.height); }
        var pw = im.width * z, ph = im.height * z;
        if (note) { g.fillStyle = edgeColour(im); g.fillRect(0, 0, W, H); }
        g.drawImage(im, (W - pw) / 2, note && !beside ? Math.max(m, (l.y - S * .02 - ph) * .46) : (H - ph) / 2, pw, ph);
      }
    }
    if (note) spot = label(g, W, H, note, !!(rhyme.length || o.painted), room); // last, so nothing covers it
    return { canvas: c, label: spot };
  }

  // The finished design as a blanket: rounded corners, a stitched hem and soft folds.
  async function asBlanket(art, plain) { // plain = mostly cream, which shows every fold, so go gently
    var pad = Math.round(Math.max(art.width, art.height) * .028), W = art.width, H = art.height, S = Math.min(W, H), c = canvas(W + pad * 2, H + pad * 2), g = c.getContext("2d"), r = S * .03;
    var folds = await keep("/img/blanket-folds.webp").catch(function () { return null; });
    g.save(); g.shadowColor = "rgba(60,40,20,.34)"; g.shadowBlur = pad * .95; g.shadowOffsetY = pad * .4; box(g, pad, pad, W, H, r); g.fillStyle = "#efe7d9"; g.fill(); g.restore();
    g.save(); box(g, pad, pad, W, H, r); g.clip(); g.drawImage(art, pad, pad); if (folds) { g.globalAlpha = plain ? .34 : .7; g.drawImage(folds, pad, pad, W, H); g.globalAlpha = 1; }
    g.lineWidth = S * .036; g.strokeStyle = "rgba(255,252,245,.30)"; box(g, pad, pad, W, H, r); g.stroke(); g.lineWidth = S * .0035; g.strokeStyle = "rgba(70,50,30,.24)"; box(g, pad + S * .019, pad + S * .019, W - S * .038, H - S * .038, r * .7); g.stroke();
    g.lineWidth = S * .003; g.setLineDash([S * .011, S * .008]); g.strokeStyle = "rgba(255,255,255,.62)"; box(g, pad + S * .0135, pad + S * .0135, W - S * .027, H - S * .027, r * .8); g.stroke(); g.restore();
    return c;
  }
  // The corner on its own, big enough to read. pic = the blanket picture from asBlanket.
  function closeUp(pic, art, l) {
    var pad = (pic.width - art.width) / 2, S = Math.min(art.width, art.height), x = Math.max(0, pad + l.x - S * .07), y = Math.max(0, pad + l.y - S * .06), w = pic.width - pad * .4 - x, h = pic.height - pad * .4 - y, k = 760 / w, c = canvas(760, h * k), g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high"; g.drawImage(pic, x, y, w, h, 0, 0, c.width, c.height); return c;
  }

  // ── Bedtime rhymes ──
  function people(raw) { // "Nana, Leo & Barnaby the cockapoo" → ["Nana", "Leo", "Barnaby the cockapoo"]
    return String(raw || "").split(/\s*(?:,|&|\+|\band\b)\s*/i).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 3);
  }
  function join(a) { return a.length < 2 ? a[0] || "" : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
  // Our own verses, used straight away if the rhyme writer is busy. {n} = the names, {is} = is or are.
  var VERSES = [
    ["For {n} at the end of the day,", "When the books are all read and the toys put away,", "Here's a hug you can hold till the morning is new,", "Stitched up with the love that we're sending to you."],
    ["When {n} snuggle in tight,", "The stars all lean closer to whisper goodnight.", "A story, a cuddle, a soft place to land,", "And somebody's love always close at hand."],
    ["There's a spot on the sofa that's cosy and warm", "For {n}, safe from the storm.", "So pull this one up till it's under your chin:", "It's the best kind of hug, and it tucks you all in."],
    ["Once upon a bedtime, all cosy and deep,", "{n} drifted off gently to sleep,", "Wrapped up in a story, wrapped up in the light", "Of somebody's love saying sleep well, goodnight."],
    ["Hush now, the day has gone quiet and slow,", "The lamp by the bed has a honey-gold glow.", "{n}, this one's for you:", "A blanket of cuddles to last the night through."],
    ["Here's to {n}, the best of the bunch,", "To rainy-day cuddles and biscuits for lunch,", "To stories at bedtime and kisses goodnight,", "And love that stays on when we turn out the light."],
    ["The curtains are drawn and the lamp's burning low,", "And {n} {is} all snuggled below.", "So close your eyes gently and dream something new,", "We'll be here in the morning, still loving you too."],
    ["Dear {n}, when the day's nearly done,", "And sleepy clouds gather to tuck in the sun,", "Remember this blanket was made out of love,", "With a wish from below and the stars up above."]
  ];
  var turn = Math.floor(Math.random() * VERSES.length);
  function verse(names) {
    var a = people(names), n = join(a) || "everyone here", v = VERSES[turn++ % VERSES.length];
    return v.map(function (l) { l = l.replace("{n}", n).replace("{is}", a.length > 1 ? "are" : "is"); return l.charAt(0).toUpperCase() + l.slice(1); });
  }
  async function rhyme(names, before) {
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 12000);
    try {
      var r = await fetch((typeof API_BASE === "string" ? API_BASE : "") + "/api/story-rhyme", { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ names: names, before: before || undefined }) }), d = await r.json().catch(function () { return {}; });
      if (r.status === 400) throw { say: d.error };
      if (r.ok && Array.isArray(d.lines) && d.lines.length === 4) return d.lines;
    } catch (e) { if (e && e.say) throw e; } finally { clearTimeout(t); }
    return verse(names);
  }

  // ── Pet's Secret Diary pages (calendar.html). The page is 3507 × 2480 at print size; the words sit in the band
  // across the top, the picture in its box below. The server lays the same page out for print (calendarPages.ts).
  var PAGE_GEOM = { W: 3507, H: 2480, BAND: 330, X: 220, Y: 380, BW: 3067, BH: 1900 };
  async function diaryBand(text, k) {
    await fonts(); k = k || 1;
    var W = Math.round(PAGE_GEOM.W * k), H = Math.round(PAGE_GEOM.BAND * k), c = canvas(W, H), g = c.getContext("2d");
    g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
    var t = neat(text);
    if (!t) return c;
    var max = (PAGE_GEOM.W - 440) * k, size = 104 * k, lines = [];
    for (; ; size *= .96) { g.font = size + "px " + NOTE; lines = evenWrap(g, "\u201c" + t + "\u201d", max); if (lines.length <= 2 || size < 40 * k) break; }
    var lh = size * 1.3, y0 = (H - lh * lines.length) / 2 + size * .82;
    g.save(); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = INK; g.font = size + "px " + NOTE;
    lines.forEach(function (l, n) { letters(g, l, W / 2, y0 + lh * n, size, .012); });
    g.restore();
    return c;
  }
  // One page as it will print, scaled down to width W (the preview on the calendar page).
  async function diaryPreview(lookSrc, text, W) {
    await fonts();
    var k = (W || 1200) / PAGE_GEOM.W, H = Math.round(PAGE_GEOM.H * k), c = canvas(W || 1200, H), g = c.getContext("2d");
    g.fillStyle = CREAM; g.fillRect(0, 0, c.width, H);
    if (text) g.drawImage(await diaryBand(text, k), 0, 0, c.width, Math.round(PAGE_GEOM.BAND * k));
    if (lookSrc) {
      var im = await load(lookSrc), bw = PAGE_GEOM.BW * k, bh = PAGE_GEOM.BH * k, f = Math.min(bw / im.width, bh / im.height), pw = im.width * f, ph = im.height * f;
      g.drawImage(im, PAGE_GEOM.X * k + (bw - pw) / 2, PAGE_GEOM.Y * k + (bh - ph) / 2, pw, ph);
    }
    return c;
  }

  return { BLANKETS: BLANKETS, CREAM: CREAM, fonts: fonts, diaryBand: diaryBand, diaryPreview: diaryPreview, neat: neat, blanket: blanket, asBlanket: asBlanket, closeUp: closeUp, rhyme: rhyme, verse: verse, people: people, _: { load: load, canvas: canvas, wrap: wrap, evenWrap: evenWrap, letters: letters, heart: heart, box: box, edgeColour: edgeColour, softPhoto: softPhoto, keep: keep, STORY: STORY, NOTE: NOTE, INK: INK, ROSE: ROSE } };
})();
