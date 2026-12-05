/**
 * Pass 2: cắt meta dài, trang tin-tuc, meta ngắn, sitemap lastmod.
 */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const BASE = "https://www.cuuhotrunghieu.com";
const TODAY = "2026-12-05";

function walk(d, a = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if ([".git", "node_modules", "adminbp", ".vercel"].includes(e.name)) continue;
      walk(p, a);
    } else if (e.name.endsWith(".html") && e.name !== "404.html") a.push(p);
  }
  return a;
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function clipDesc(s, max = 158) {
  s = s.replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  let cut = s.slice(0, max);
  const sp = cut.lastIndexOf(" ");
  if (sp > 80) cut = cut.slice(0, sp);
  cut = cut.replace(/[,:;–—-]\s*$/, "");
  if (!/[.!?]$/.test(cut)) cut += ".";
  return cut;
}

const TITLE_FIX = {
  "index.html": "Cứu hộ ô tô An Lộc 24/7, kéo xe | Cứu Hộ Trung Hiếu",
  "tin-tuc/cau-binh-ac-quy-an-loc.html": "Câu bình ắc quy An Lộc 24/7 | Cứu Hộ Trung Hiếu",
  "tin-tuc/cuu-ho-loc-ninh.html": "Cứu hộ Lộc Ninh 24/7, kéo xe | Cứu Hộ Trung Hiếu",
  "tin-tuc/giao-xang-an-loc.html": "Giao xăng An Lộc 24/7 | Cứu Hộ Trung Hiếu",
  "tin-tuc/goi-cuu-ho-an-loc.html": "Gọi cứu hộ An Lộc 24/7 — 0343 387 868 | Cứu Hộ Trung Hiếu",
};

const DESC_FIX = {
  "tin-tuc/trung-hieu-cuu-ho-binh-long.html":
    "Trung Hiếu nhận cứu hộ Bình Long từ An Lộc: kéo xe máy, ô tô, thay lốp, câu bình. Báo giá trước. Gọi 0343 387 868.",
};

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

function publicUrl(file) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  if (rel === "index.html") return BASE + "/";
  return BASE + "/" + rel.replace(/\.html$/, "");
}

function polishTinTuc() {
  const file = path.join(ROOT, "tin-tuc.html");
  let html = fs.readFileSync(file, "utf8");
  const title = "Tin tức cứu hộ An Lộc, Bình Long, Bình Phước | Cứu Hộ Trung Hiếu";
  const desc =
    "Bài cứu hộ theo khu vực và việc: nổ lốp, hết bình, kéo xe tại An Lộc, Bình Long, Bình Phước. Hotline 0343 387 868, báo giá trước.";
  html = setMeta(html, title, desc);
  html = html.replace(
    /<h1>Tin tức cứu hộ An Lộc, Bình Long, Bù Đốp<\/h1>/,
    "<h1>Tin tức cứu hộ An Lộc, Bình Long, Bình Phước</h1>"
  );
  html = html.replace(
    /<p>Kinh nghiệm nổ lốp, hết bình, ngập nước và bài theo khu vực\. Gọi 0343 387 868 khi xe nằm đường\.<\/p>/,
    "<p>Bài theo phường và theo việc (kéo xe, câu bình, giao xăng). Ưu tiên <a href=\"tin-tuc/cuu-ho-binh-long.html\">cứu hộ Bình Long</a> và <a href=\"tin-tuc/cuu-ho-binh-phuoc.html\">cứu hộ Bình Phước</a>. Gọi 0343 387 868.</p>"
  );
  const intro = `    <article class="prose-block seo-post">
      <p>Trang <strong>tin tức cứu hộ</strong> tổng hợp bài theo <a href="khu-vuc.html">khu vực</a> và tình huống thường gặp: hết bình, nổ lốp, hết xăng, xe ngập. Xe Trung Hiếu xuất phát <strong>Tổ 5, Khu phố Phú Thuận, An Lộc</strong>; nhận Bình Long, Bình Phước, Bù Đốp và vùng lân cận (báo km trước).</p>
      <h2>Hub cứu hộ đang tối ưu</h2>
      <ul>
        <li><a href="tin-tuc/cuu-ho-binh-long.html">Cứu hộ Bình Long 24/7</a> · <a href="tin-tuc/bao-gia-cuu-ho-binh-long.html">báo giá</a> · <a href="tin-tuc/goi-cuu-ho-binh-long.html">gọi cứu hộ</a></li>
        <li><a href="tin-tuc/cuu-ho-binh-phuoc.html">Cứu hộ Bình Phước</a> · <a href="tin-tuc/bao-gia-cuu-ho-binh-phuoc.html">báo giá</a> · <a href="tin-tuc/goi-cuu-ho-binh-phuoc.html">gọi cứu hộ</a></li>
        <li><a href="tin-tuc/cuu-ho-an-loc.html">Cứu hộ An Lộc</a> · <a href="tin-tuc/cuu-ho-24-7-an-loc.html">24/7</a></li>
      </ul>
      <p>Khi cần gấp: <a href="tel:0343387868">0343 387 868</a> hoặc Zalo — gửi Maps, loại xe, muốn kéo về đâu. <a href="bang-gia.html">Bảng giá</a> tham khảo; số cuối chốt khi gọi.</p>
    </article>
`;
  if (!html.includes("Hub cứu hộ đang tối ưu")) {
    html = html.replace(
      /(\s*<section class="prose-block">\s*<h2>Bài cứu hộ theo khu vực<\/h2>)/,
      `\n${intro}$1`
    );
  }
  html = html.replace(
    /"name":"Tin tức cứu hộ An Lộc, Bình Long, Bù Đốp"/,
    '"name":"Tin tức cứu hộ An Lộc, Bình Long, Bình Phước"'
  );
  const extraList =
    ',{"@type":"ListItem","position":5,"name":"Cứu hộ Bình Phước","url":"https://www.cuuhotrunghieu.com/tin-tuc/cuu-ho-binh-phuoc"}';
  if (!html.includes("tin-tuc/cuu-ho-binh-phuoc")) {
    // already in page body
  }
  if (!html.includes('"name":"Cứu hộ Bình Phước"')) {
    html = html.replace(
      /"name":"Cứu hộ Bù Đốp","url":"https:\/\/www\.cuuhotrunghieu\.com\/tin-tuc\/cuu-ho-bu-dop"/,
      `"name":"Cứu hộ Bù Đốp","url":"https://www.cuuhotrunghieu.com/tin-tuc/cuu-ho-bu-dop"${extraList.replace(
        '"position":5',
        '"position":5'
      )}`
    );
  }
  // Insert Bình Phước in ItemList after Bình Long if missing in schema
  if (!html.includes('"tin-tuc/cuu-ho-binh-phuoc"')) {
    html = html.replace(
      /"name":"Cứu hộ Bình Long","url":"https:\/\/www\.cuuhotrunghieu\.com\/tin-tuc\/cuu-ho-binh-long"\}/,
      '"name":"Cứu hộ Bình Long","url":"https://www.cuuhotrunghieu.com/tin-tuc/cuu-ho-binh-long"},{"@type":"ListItem","position":3,"name":"Cứu hộ Bình Phước","url":"https://www.cuuhotrunghieu.com/tin-tuc/cuu-ho-binh-phuoc"}'
    );
    html = html.replace(
      /"position":3,"name":"Cứu hộ Bù Đốp"/,
      '"position":4,"name":"Cứu hộ Bù Đốp"'
    );
    html = html.replace(/"position":4,"name":"Cứu hộ xe hơi"/, '"position":5,"name":"Cứu hộ xe hơi"');
  }
  fs.writeFileSync(file, html);
  return publicUrl(file);
}

const stats = { clip: 0, title: 0, descFix: 0, touched: new Set() };

const tinUrl = polishTinTuc();
stats.touched.add(tinUrl);

for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  let html = fs.readFileSync(file, "utf8");
  const before = html;
  const fixTitle = TITLE_FIX[rel];
  const fixDesc = DESC_FIX[rel];
  let title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  let desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";

  if (fixTitle) title = fixTitle;
  if (fixDesc) desc = fixDesc;
  if (desc.length > 165) {
    desc = clipDesc(desc);
    stats.clip++;
  }
  if (fixTitle || fixDesc || desc !== (html.match(/<meta name="description" content="([^"]*)"/) || [])[1]) {
    html = setMeta(html, title || (html.match(/<title>([^<]*)<\/title>/) || [])[1], desc);
    if (fixTitle) stats.title++;
    if (fixDesc) stats.descFix++;
  }

  if (html !== before) {
    fs.writeFileSync(file, html);
    stats.touched.add(publicUrl(file));
  }
}

let sm = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
for (const loc of stats.touched) {
  sm = sm.replace(
    new RegExp(`(<loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</loc><lastmod>)[^<]+(</lastmod>)`),
    `$1${TODAY}$2`
  );
}
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sm);

console.log(JSON.stringify({ ...stats, touched: stats.touched.size }, null, 2));