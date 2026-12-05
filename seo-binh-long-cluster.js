/**
 * Tối ưu cụm từ khóa "cứu hộ Bình Long": hub, sửa meta lệch slug, internal link, sitemap.
 */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const BASE = "https://www.cuuhotrunghieu.com";
const TODAY = "2026-12-05";
const HUB = "cuu-ho-binh-long.html";

const BINH_LONG_PRIORITY = [
  "cuu-ho-binh-long",
  "cuu-ho-24-7-binh-long",
  "bao-gia-cuu-ho-binh-long",
  "goi-cuu-ho-binh-long",
  "dich-vu-cuu-ho-binh-long",
  "cuu-ho-o-to-binh-long",
  "cuu-ho-xe-may-binh-long",
  "keo-xe-binh-long",
  "cuu-ho-dem-binh-long",
  "cuu-ho-cong-khu-binh-long",
  "so-cuu-ho-binh-long",
  "cuu-ho-24h-binh-long",
];

const HUB_SEO = {
  title: "Cứu hộ Bình Long 24/7 | kéo xe máy, ô tô | Cứu Hộ Trung Hiếu",
  desc: "Cứu hộ Bình Long 24/7 phường sát An Lộc: kéo xe máy, ô tô, thay lốp, câu bình. Báo giá km trước. Gọi 0343 387 868.",
};

/** Canonical slug ≠ title (ảnh hưởng SEO Bình Long vs An Lộc) */
const SLUG_META_FIX = {
  "bao-gia-cuu-ho-an-loc.html": {
    title: "Báo giá cứu hộ An Lộc | Cứu Hộ Trung Hiếu",
    desc: "Báo giá cứu hộ An Lộc: km, loại xe, kéo hay sửa tại chỗ. Chốt trước khi xe đi từ Tổ 5 Phú Thuận. Gọi 0343 387 868.",
  },
  "cuu-ho-o-to-an-loc.html": {
    title: "Cứu hộ ô tô An Lộc 24/7 | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ ô tô An Lộc: kéo, thay lốp, câu bình. Xe từ Tổ 5 Phú Thuận. Báo giá trước. Gọi 0343 387 868.",
  },
  "cuu-ho-xe-may-an-loc.html": {
    title: "Cứu hộ xe máy An Lộc 24/7 | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ xe máy An Lộc: hết bình, nổ lốp, giao xăng, kéo xe. Gọi 0343 387 868, báo giá trước.",
  },
};

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function setMeta(html, title, desc) {
  const t = esc(title);
  const d = esc(desc);
  const headline = title.split("|")[0].trim();
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`);
  html = html.replace(/(<meta name="description" content=")[^"]*(")/, `$1${d}$2`);
  html = html.replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${t}$2`);
  html = html.replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${d}$2`);
  html = html.replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${t}$2`);
  html = html.replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${d}$2`);
  html = html.replace(/"dateModified":"[^"]+"/g, `"dateModified":"${TODAY}"`);
  html = html.replace(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    (full, raw) => {
      try {
        const data = JSON.parse(raw.trim());
        const graph = data["@graph"];
        if (Array.isArray(graph)) {
          for (const n of graph) {
            if (n["@type"] === "Article") {
              n.headline = headline;
              n.description = desc;
              n.dateModified = TODAY;
            }
            if (n["@type"] === "BreadcrumbList" && n.itemListElement) {
              const last = n.itemListElement[n.itemListElement.length - 1];
              if (last) last.name = headline;
            }
          }
        }
        return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
      } catch {
        return full;
      }
    }
  );
  return html;
}

function fixTinTucSchema() {
  const file = path.join(ROOT, "tin-tuc.html");
  let html = fs.readFileSync(file, "utf8");
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "Tin tức cứu hộ An Lộc, Bình Long, Bình Phước",
        url: BASE + "/tin-tuc",
        isPartOf: { "@id": BASE + "/#website" },
        about: { "@id": BASE + "/#business" },
        inLanguage: "vi",
      },
      {
        "@type": "ItemList",
        name: "Bài cứu hộ theo khu vực",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Cứu hộ An Lộc", url: BASE + "/tin-tuc/cuu-ho-an-loc" },
          { "@type": "ListItem", position: 2, name: "Cứu hộ Bình Long", url: BASE + "/tin-tuc/cuu-ho-binh-long" },
          { "@type": "ListItem", position: 3, name: "Cứu hộ Bình Phước", url: BASE + "/tin-tuc/cuu-ho-binh-phuoc" },
          { "@type": "ListItem", position: 4, name: "Cứu hộ Bù Đốp", url: BASE + "/tin-tuc/cuu-ho-bu-dop" },
          { "@type": "ListItem", position: 5, name: "Gọi cứu hộ Bình Long", url: BASE + "/tin-tuc/goi-cuu-ho-binh-long" },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: BASE + "/" },
          { "@type": "ListItem", position: 2, name: "Tin tức cứu hộ", item: BASE + "/tin-tuc" },
        ],
      },
    ],
  };
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${JSON.stringify(graph)}</script>`
  );
  fs.writeFileSync(file, html);
}

function fixKhuVuc() {
  const file = path.join(ROOT, "khu-vuc.html");
  let html = fs.readFileSync(file, "utf8");
  const note =
    '<p class="sub"><strong>Cứu hộ Bình Long 24/7:</strong> <a href="tin-tuc/cuu-ho-binh-long.html">trang tổng hợp</a> · <a href="tin-tuc/bao-gia-cuu-ho-binh-long.html">báo giá</a> · <a href="tin-tuc/goi-cuu-ho-binh-long.html">gọi cứu hộ</a> · <a href="tin-tuc/keo-xe-binh-long.html">kéo xe</a>. Xe từ An Lộc, không nhầm Long Bình Biên Hòa.</p>';
  if (!html.includes("Cứu hộ Bình Long 24/7:")) {
    html = html.replace(
      /(<p>Có mặt 24\/7 tại phường An Lộc[\s\S]*?Không nhận Biên Hòa\.<\/p>)/,
      `$1\n      ${note}`
    );
  }
  fs.writeFileSync(file, html);
}

function ensureRelatedHub(html) {
  if (!html.includes('class="seo-related"')) return html;
  if (html.includes(`href="${HUB}"`)) return html;
  const li = `<li><a href="${HUB}">Cứu hộ Bình Long (hub)</a></li>`;
  return html.replace(/(<ul class="seo-related">)/, `$1${li}`);
}

function fixTrungHieuExpand(file, html) {
  if (!file.endsWith("trung-hieu-cuu-ho-binh-long.html")) return html;
  return html.replace(
    /<h2>Trung Hiếu nhận Trung Hiếu cứu hộ Bình Long tại Bình Long<\/h2>/,
    "<h2>Trung Hiếu nhận ca cứu hộ Bình Long</h2>"
  );
}

function publicUrl(rel) {
  if (rel === "index.html") return BASE + "/";
  return BASE + "/" + rel.replace(/\.html$/, "").replace(/\\/g, "/");
}

const stats = { slugFix: 0, hub: 0, binhLong: 0, touched: new Set() };
const dir = path.join(ROOT, "tin-tuc");

const hubFile = path.join(dir, HUB);
if (fs.existsSync(hubFile)) {
  let html = fs.readFileSync(hubFile, "utf8");
  const before = html;
  html = setMeta(html, HUB_SEO.title, HUB_SEO.desc);
  if (!html.includes('"@type":"Service"')) {
    html = html.replace(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      (full, raw) => {
        try {
          const data = JSON.parse(raw.trim());
          const graph = data["@graph"];
          if (Array.isArray(graph)) {
            graph.push({
              "@type": "Service",
              name: "Cứu hộ Bình Long 24/7",
              description: HUB_SEO.desc,
              provider: { "@id": BASE + "/#business" },
              areaServed: "Phường Bình Long",
              url: BASE + "/tin-tuc/cuu-ho-binh-long",
            });
          }
          return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
        } catch {
          return full;
        }
      }
    );
  }
  if (html !== before) {
    fs.writeFileSync(hubFile, html);
    stats.hub++;
    stats.touched.add(BASE + "/tin-tuc/cuu-ho-binh-long");
  }
}

for (const [name, meta] of Object.entries(SLUG_META_FIX)) {
  const file = path.join(dir, name);
  if (!fs.existsSync(file)) continue;
  let html = fs.readFileSync(file, "utf8");
  const n = setMeta(html, meta.title, meta.desc);
  if (n !== html) {
    fs.writeFileSync(file, n);
    stats.slugFix++;
    stats.touched.add(publicUrl("tin-tuc/" + name));
  }
}

for (const f of fs.readdirSync(dir).filter((x) => x.endsWith("-binh-long.html"))) {
  const file = path.join(dir, f);
  let html = fs.readFileSync(file, "utf8");
  const before = html;
  html = ensureRelatedHub(html);
  html = fixTrungHieuExpand(f, html);
  if (html !== before) {
    fs.writeFileSync(file, html);
    stats.binhLong++;
    stats.touched.add(publicUrl("tin-tuc/" + f));
  }
}

fixTinTucSchema();
fixKhuVuc();
stats.touched.add(BASE + "/tin-tuc");
stats.touched.add(BASE + "/khu-vuc");

let sm = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
for (const slug of BINH_LONG_PRIORITY) {
  const loc = `${BASE}/tin-tuc/${slug}`;
  sm = sm.replace(
    new RegExp(
      `(<url><loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</loc><lastmod>)[^<]+(</lastmod><changefreq>weekly</changefreq><priority>)0\\.7(</priority></url>)`
    ),
    `$1${TODAY}$20.85$3`
  );
}
for (const loc of stats.touched) {
  sm = sm.replace(
    new RegExp(`(<loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</loc><lastmod>)[^<]+(</lastmod>)`),
    `$1${TODAY}$2`
  );
}
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sm);

// seo-priority-rank sync hub title
const prPath = path.join(ROOT, "seo-priority-rank.js");
let pr = fs.readFileSync(prPath, "utf8");
pr = pr.replace(
  /"cuu-ho-binh-long":\s*\{[\s\S]*?hub: null,/,
  `"cuu-ho-binh-long": {
    title: "${HUB_SEO.title}",
    desc: "${HUB_SEO.desc}",
    hub: null,`
);
fs.writeFileSync(prPath, pr);

console.log(JSON.stringify({ ...stats, touched: stats.touched.size }, null, 2));