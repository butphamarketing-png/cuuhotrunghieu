/**
 * Tối ưu meta + schema + hub link cho URL ưu tiên (urls-yeu-cau-lap-chi-muc.txt)
 */
const fs = require("fs");
const path = require("path");
const ROOT = __dirname;
const TODAY = "2026-12-05";

const SEO = {
  "cuu-ho-binh-phuoc": {
    title: "Cứu hộ Bình Phước 24/7, kéo xe ô tô từ An Lộc | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ Bình Phước tại phường lân cận An Lộc: kéo xe máy, ô tô, thay lốp, câu bình 24/7. Báo giá km trước. Gọi 0343 387 868.",
    hub: null,
  },
  "cuu-ho-binh-long": {
    title: "Cứu hộ Bình Long 24/7 | kéo xe máy, ô tô | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ Bình Long 24/7 phường sát An Lộc: kéo xe máy, ô tô, thay lốp, câu bình. Báo giá km trước. Gọi 0343 387 868.",
    hub: null,
  },
  "cuu-ho-24-7-binh-phuoc": {
    title: "Cứu hộ Bình Phước 24/7, phường sát An Lộc | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ Bình Phước 24/7 tại phường lân cận An Lộc: kéo xe, thay lốp, câu bình. Không nhầm tỉnh cũ. Gọi 0343 387 868.",
    hub: "cuu-ho-binh-phuoc.html",
  },
  "cuu-ho-24-7-binh-long": {
    title: "Cứu hộ 24/7 Bình Long — ca đêm, cổng khu | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ Bình Long 24/7: kéo xe, thay lốp, câu bình tại phường sát An Lộc. Gửi Maps hoặc số cổng khu. Gọi 0343 387 868.",
    hub: "cuu-ho-binh-long.html",
  },
  "bao-gia-cuu-ho-binh-phuoc": {
    title: "Báo giá cứu hộ Bình Phước 24/7, minh bạch | Cứu Hộ Trung Hiếu",
    desc: "Báo giá cứu hộ Bình Phước theo km từ An Lộc, loại xe và việc cần làm. Chốt giá trước khi đi. Gọi 0343 387 868.",
    hub: "cuu-ho-binh-phuoc.html",
  },
  "bao-gia-cuu-ho-binh-long": {
    title: "Báo giá cứu hộ Bình Long 24/7, chốt giá trước | Cứu Hộ Trung Hiếu",
    desc: "Báo giá cứu hộ Bình Long: kéo xe, thay lốp, câu bình. Tính km từ An Lộc, nói rõ trước khi xuất phát. Gọi 0343 387 868.",
    hub: "cuu-ho-binh-long.html",
  },
  "goi-cuu-ho-binh-phuoc": {
    title: "Gọi cứu hộ Bình Phước 24/7 — 0343 387 868 | Cứu Hộ Trung Hiếu",
    desc: "Gọi cứu hộ Bình Phước: 0343 387 868 hoặc Zalo. Gửi Maps phường lân cận An Lộc, báo loại xe. Báo giá trước khi đi.",
    hub: "cuu-ho-binh-phuoc.html",
  },
  "goi-cuu-ho-binh-long": {
    title: "Gọi cứu hộ Bình Long 24/7 — 0343 387 868 | Cứu Hộ Trung Hiếu",
    desc: "Gọi cứu hộ Bình Long: 0343 387 868, Zalo cùng số. Gửi cổng khu hoặc Maps. Báo giá trước khi xe xuất phát từ An Lộc.",
    hub: "cuu-ho-binh-long.html",
  },
  "dich-vu-cuu-ho-binh-long": {
    title: "Dịch vụ cứu hộ Bình Long 24/7 | Cứu Hộ Trung Hiếu",
    desc: "Dịch vụ cứu hộ Bình Long: kéo xe máy, ô tô, thay lốp, câu bình, giao xăng. Một đội từ An Lộc. Gọi 0343 387 868.",
    hub: "cuu-ho-binh-long.html",
  },
  "cuu-ho-o-to-binh-long": {
    title: "Cứu hộ ô tô Bình Long 24/7, kéo an toàn | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ ô tô Bình Long: kéo sedan, SUV, thay lốp, câu bình. Xe từ An Lộc, báo giá trước. Gọi 0343 387 868.",
    hub: "cuu-ho-binh-long.html",
  },
  "cuu-ho-o-to-binh-phuoc": {
    title: "Cứu hộ ô tô Bình Phước 24/7 | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ ô tô Bình Phước tại phường lân cận An Lộc: kéo, thay lốp, câu bình. Báo giá km trước. Gọi 0343 387 868.",
    hub: "cuu-ho-binh-phuoc.html",
  },
  "cuu-ho-xe-may-binh-phuoc": {
    title: "Cứu hộ xe máy Bình Phước 24/7 | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ xe máy Bình Phước: hết bình, nổ lốp, kéo về nhà. Phường sát An Lộc. Gọi 0343 387 868, báo giá trước.",
    hub: "cuu-ho-binh-phuoc.html",
  },
  "cuu-ho-xe-may-binh-long": {
    title: "Cứu hộ xe máy Bình Long 24/7 | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ xe máy Bình Long: hết bình, nổ lốp, giao xăng, kéo xe. Gửi cổng khu hoặc Maps. Gọi 0343 387 868.",
    hub: "cuu-ho-binh-long.html",
  },
  "keo-xe-binh-long": {
    title: "Kéo xe Bình Long 24/7, ô tô và xe máy | Cứu Hộ Trung Hiếu",
    desc: "Kéo xe Bình Long từ An Lộc về nhà hoặc gara. Chốt điểm đón và trả trước. Gọi 0343 387 868, báo giá trước.",
    hub: "cuu-ho-binh-long.html",
  },
  "keo-xe-binh-phuoc": {
    title: "Kéo xe Bình Phước 24/7 | Cứu Hộ Trung Hiếu",
    desc: "Kéo xe Bình Phước (phường lân cận An Lộc): xe máy, ô tô. Báo km và giá trước khi đi. Gọi 0343 387 868.",
    hub: "cuu-ho-binh-phuoc.html",
  },
};

const KHU_VUC = {
  title: "Khu vực cứu hộ An Lộc, Bình Long, Bình Phước | Cứu Hộ Trung Hiếu",
  desc: "Cứu hộ 24/7 tại An Lộc, Bình Long, Bình Phước, Chơn Thành, Đồng Xoài, Bù Đốp. Xe từ An Lộc, báo km. Gọi 0343 387 868.",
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
    /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/,
    (full, a, json, c) => {
      try {
        const data = JSON.parse(json.trim());
        const graph = data["@graph"];
        if (Array.isArray(graph)) {
          for (const n of graph) {
            if (n["@type"] === "Article") {
              n.headline = headline;
              n.description = desc;
              n.dateModified = TODAY;
            }
          }
        }
        return a + JSON.stringify(data) + c;
      } catch {
        return full;
      }
    }
  );
  return html;
}

function ensureHub(html, hub) {
  if (!hub || html.includes(`href="${hub}"`)) return html;
  const simple =
    hub === "cuu-ho-binh-long.html"
      ? `<p>Hub: <a href="cuu-ho-binh-long.html">cứu hộ Bình Long</a> · <a href="bao-gia-cuu-ho-binh-long.html">báo giá</a> · <a href="goi-cuu-ho-binh-long.html">gọi cứu hộ</a>.</p>`
      : `<p>Hub: <a href="cuu-ho-binh-phuoc.html">cứu hộ Bình Phước</a> · <a href="bao-gia-cuu-ho-binh-phuoc.html">báo giá</a> · <a href="goi-cuu-ho-binh-phuoc.html">gọi cứu hộ</a>.</p>`;
  if (html.includes("cuu-ho-binh-long.html") || html.includes("cuu-ho-binh-phuoc.html")) return html;
  return html.replace(
    /(<article class="prose-block seo-post">[\s\S]*?<\/p>)/,
    `$1\n${simple}`
  );
}

function fixRelated(html, hub) {
  if (!hub) return html;
  const old = hub === "cuu-ho-binh-long.html" ? "cuu-ho-24-7-binh-long.html" : "cuu-ho-24-7-binh-phuoc.html";
  if (html.includes(`href="${hub}"`)) return html;
  return html.replace(
    new RegExp(`<li><a href="${old.replace(/\./g, "\\.")}">[^<]*</a></li>`),
    `<li><a href="${hub}">${hub.includes("long") ? "Cứu hộ Bình Long (hub)" : "Cứu hộ Bình Phước (hub)"}</a></li>`
  );
}

let n = 0;
for (const [slug, cfg] of Object.entries(SEO)) {
  const file = path.join(ROOT, "tin-tuc", slug + ".html");
  if (!fs.existsSync(file)) {
    console.warn("missing", slug);
    continue;
  }
  let html = fs.readFileSync(file, "utf8");
  const before = html;
  html = setMeta(html, cfg.title, cfg.desc);
  html = ensureHub(html, cfg.hub);
  html = fixRelated(html, cfg.hub);
  if (html !== before) {
    fs.writeFileSync(file, html);
    n++;
  }
}

const kv = path.join(ROOT, "khu-vuc.html");
if (fs.existsSync(kv)) {
  let html = fs.readFileSync(kv, "utf8");
  const before = html;
  html = setMeta(html, KHU_VUC.title, KHU_VUC.desc);
  if (html !== before) {
    fs.writeFileSync(kv, html);
    n++;
  }
}

// sitemap lastmod for priority URLs
const BASE = "https://www.cuuhotrunghieu.com";
const smPath = path.join(ROOT, "sitemap.xml");
let sm = fs.readFileSync(smPath, "utf8");
const locs = [
  `${BASE}/`,
  ...Object.keys(SEO).map((s) => `${BASE}/tin-tuc/${s}`),
  `${BASE}/khu-vuc`,
];
for (const loc of locs) {
  sm = sm.replace(
    new RegExp(`(<loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</loc><lastmod>)[^<]+(</lastmod>)`),
    `$1${TODAY}$2`
  );
}
fs.writeFileSync(smPath, sm);

console.log("Updated", n, "files; sitemap lastmod for", locs.length, "URLs");