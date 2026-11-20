const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const BASE = "https://www.cuuhotrunghieu.com";
const TODAY = "2026-11-20";

function walk(d, a = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (["adminbp", "node_modules", ".git", ".vercel"].includes(e.name)) continue;
      walk(p, a);
    } else if (e.name.endsWith(".html") && e.name !== "404.html" && e.name !== "admin.html") {
      a.push(p);
    }
  }
  return a;
}

function publicUrl(file) {
  let rel = path.relative(ROOT, file).replace(/\\/g, "/");
  if (rel === "index.html") return BASE + "/";
  return BASE + "/" + rel.replace(/\.html$/, "");
}

function priority(loc) {
  const p = loc.replace(BASE, "") || "/";
  if (p === "/") return "1.0";
  if (["/dich-vu", "/khu-vuc", "/tin-tuc"].includes(p)) return "0.9";
  if (["/lien-he", "/bang-gia"].includes(p)) return "0.85";
  if (p === "/hinh-anh") return "0.6";
  const slug = p.split("/").pop();
  if (
    /^(cuu-ho-(an-loc|binh-long|bu-dop|binh-phuoc|loc-ninh|tan-khai|phu-thuan|chon-thanh|minh-hung|dong-xoai)|cuu-ho-o-to-an-loc|cuu-ho-xe-hoi|keo-xe-an-loc|goi-cuu-ho-an-loc|bao-gia-cuu-ho-an-loc|bao-gia-cuu-ho-binh-long|bao-gia-cuu-ho-binh-phuoc|cuu-ho-24-7-binh-long|cuu-ho-24-7-binh-phuoc|dich-vu-cuu-ho-binh-long|goi-cuu-ho-binh-long|goi-cuu-ho-binh-phuoc)$/.test(
      slug
    )
  ) {
    return "0.85";
  }
  return "0.7";
}

const oldSm = fs.existsSync(path.join(ROOT, "sitemap.xml"))
  ? fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8")
  : "";
const oldLast = {};
for (const m of oldSm.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)) {
  oldLast[m[1]] = m[2];
}

const boost = new Set([
  BASE + "/",
  BASE + "/khu-vuc",
  BASE + "/tin-tuc/cuu-ho-binh-phuoc",
  BASE + "/tin-tuc/cuu-ho-binh-long",
  BASE + "/tin-tuc/cuu-ho-24-7-binh-phuoc",
  BASE + "/tin-tuc/cuu-ho-24-7-binh-long",
  BASE + "/tin-tuc/bao-gia-cuu-ho-binh-phuoc",
  BASE + "/tin-tuc/bao-gia-cuu-ho-binh-long",
  BASE + "/tin-tuc/goi-cuu-ho-binh-phuoc",
  BASE + "/tin-tuc/goi-cuu-ho-binh-long",
  BASE + "/tin-tuc/dich-vu-cuu-ho-binh-long",
]);

const urls = [];
for (const file of walk(ROOT)) {
  const loc = publicUrl(file);
  let last = oldLast[loc] || "2026-10-16";
  if (!oldLast[loc] || boost.has(loc)) last = TODAY;
  urls.push([loc, last, priority(loc)]);
}
urls.sort((a, b) => a[0].localeCompare(b[0], "en"));
const home = urls.findIndex((u) => u[0] === BASE + "/");
if (home > 0) {
  const [h] = urls.splice(home, 1);
  urls.unshift(h);
}
const body = urls
  .map(
    ([loc, last, prio]) =>
      `  <url><loc>${loc}</loc><lastmod>${last}</lastmod><changefreq>weekly</changefreq><priority>${prio}</priority></url>`
  )
  .join("\n");
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
);

const prevCount = (oldSm.match(/<loc>/g) || []).length;
console.log(
  JSON.stringify({ before: prevCount, after: urls.length, added: urls.length - prevCount, today: TODAY }, null, 2)
);