// Writes sitemap.xml: the list of pages Google should show. Run: node tools/build-sitemap.js
// UK pages: every page people can click to from the homepage. US pages: every page that isn't hidden or moved.
const fs = require("fs"), path = require("path"), { execSync } = require("child_process");
const ROOT = path.join(__dirname, ".."), SITE = "https://onjjem.com";
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const moved = new Set(read("_redirects").split("\n").filter(l => l.startsWith("/")).map(l => l.split(/\s+/)[0].replace(/\.html$/, "")));
const NOT_SOLD = new Set(["/jembox"]);
const hidden = h => /name="robots"[^>]*noindex/.test(h);
const fileOf = u => u === "/" ? "index.html" : u === "/us/" ? "us/index.html" : u.slice(1) + ".html";
const links = h => [...h.matchAll(/href="(\/[^"?#]*)/g)].map(m => m[1].replace(/\.html$/, "")).filter(u => u === "/us/" || !u.startsWith("/us"));
const menu = links(read("landing.js"));
const seen = new Set(), queue = ["/", "/kids", ...menu]; // Kids has no link in the menu but is worth finding
while (queue.length) {
  const u = queue.pop();
  if (seen.has(u) || !fs.existsSync(path.join(ROOT, fileOf(u))) || moved.has(u) || u.startsWith("/us")) continue;
  seen.add(u); queue.push(...links(read(fileOf(u))));
}
const us = fs.readdirSync(path.join(ROOT, "us")).filter(f => f.endsWith(".html")).map(f => f === "index.html" ? "/us/" : "/us/" + f.slice(0, -5)).filter(u => !moved.has(u));
const pages = [...seen].sort().concat(us.sort()).filter(u => {
  const h = read(fileOf(u)); if (hidden(h) || NOT_SOLD.has(u)) return false;
  const c = (h.match(/rel="canonical" href="([^"]+)"/) || [])[1];
  if (c && c !== SITE + u) { console.log("left out, it points at another page:", u, "->", c); return false; }
  return true;
});
const date = u => { try { return execSync(`git log -1 --format=%cs -- "${fileOf(u)}"`, { cwd: ROOT }).toString().trim(); } catch (e) { return ""; } };
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${date(u) || new Date().toISOString().slice(0, 10)}</lastmod></url>`).join("\n")}
</urlset>
`);
console.log(pages.length, "pages:", pages.filter(u => !u.startsWith("/us")).length, "UK and", pages.filter(u => u.startsWith("/us")).length, "US");
