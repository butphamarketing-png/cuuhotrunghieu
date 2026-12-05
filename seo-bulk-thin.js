/**
 * Mở rộng bài tin-tuc mỏng (<180 từ), áp meta từ seo-con-lai.txt, cập nhật schema + sitemap.
 */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const BASE = "https://www.cuuhotrunghieu.com";
const TODAY = "2026-12-05";
const MIN_WORDS = 180;
const MARKER = "<!-- seo-expand -->";

const PRIORITY = new Set(
  [
    "cuu-ho-binh-phuoc",
    "cuu-ho-binh-long",
    "cuu-ho-24-7-binh-phuoc",
    "cuu-ho-24-7-binh-long",
    "bao-gia-cuu-ho-binh-phuoc",
    "bao-gia-cuu-ho-binh-long",
    "goi-cuu-ho-binh-phuoc",
    "goi-cuu-ho-binh-long",
    "dich-vu-cuu-ho-binh-long",
    "cuu-ho-o-to-binh-long",
    "cuu-ho-o-to-binh-phuoc",
    "cuu-ho-xe-may-binh-phuoc",
    "cuu-ho-xe-may-binh-long",
    "keo-xe-binh-long",
    "keo-xe-binh-phuoc",
  ].map((s) => s + ".html")
);

const ORDER = [
  "an-loc",
  "phu-thuan",
  "binh-long",
  "chon-thanh",
  "minh-hung",
  "dong-xoai",
  "binh-phuoc",
  "bu-dop",
  "loc-ninh",
  "tan-khai",
];
const MATCH = [...ORDER].sort((a, b) => b.length - a.length);

const AREA = {
  "an-loc": {
    label: "An Lộc",
    hub: "cuu-ho-an-loc.html",
    note: "Trụ sở Tổ 5 Phú Thuận ngay trong phường nên ca nội An Lộc thường tới nhanh.",
  },
  "phu-thuan": {
    label: "Khu phố Phú Thuận",
    hub: "cuu-ho-phu-thuan.html",
    note: "Ngõ hẹp, xe kéo lớn đôi khi phải gặp ở đầu hẻm — gửi Maps hoặc mốc cổng.",
  },
  "binh-long": {
    label: "Bình Long",
    hub: "cuu-ho-binh-long.html",
    note: "Nhiều ca gần cổng khu; gửi số cổng còn hơn chỉ nói tên phường. Không nhầm Long Bình (Biên Hòa).",
  },
  "chon-thanh": {
    label: "Chơn Thành",
    hub: "cuu-ho-chon-thanh.html",
    note: "Km từ An Lộc dài hơn nội phường — chốt điểm kéo về trước.",
  },
  "minh-hung": {
    label: "Minh Hưng",
    hub: "cuu-ho-minh-hung.html",
    note: "Hay gặp ca công nhân kẹt cổng khu công nghiệp, không phải ‘trung tâm phường’.",
  },
  "dong-xoai": {
    label: "Đồng Xoài",
    hub: "cuu-ho-dong-xoai.html",
    note: "Không có đội sẵn tại Đồng Xoài; xe đi từ An Lộc, chốt giờ và km khi gọi.",
  },
  "binh-phuoc": {
    label: "phường Bình Phước",
    hub: "cuu-ho-binh-phuoc.html",
    note: "Đúng phường lân cận An Lộc, không phải nhận cả tỉnh Bình Phước cũ.",
  },
  "bu-dop": {
    label: "Bù Đốp",
    hub: "cuu-ho-bu-dop.html",
    note: "Trong vùng hoạt động từ An Lộc — báo km và thời gian dự kiến.",
  },
  "loc-ninh": {
    label: "Lộc Ninh",
    hub: "cuu-ho-loc-ninh.html",
    note: "Xe xuất phát An Lộc; gửi link Maps để tính đường đi chính xác.",
  },
  "tan-khai": {
    label: "Tân Khai",
    hub: "cuu-ho-tan-khai.html",
    note: "Cùng hướng từ An Lộc, chốt giá theo km và loại việc.",
  },
};

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function strip(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function articleWords(html) {
  const art = (html.match(/<article[\s\S]*?<\/article>/) || [""])[0];
  const t = strip(art);
  return t ? t.split(/\s+/).length : 0;
}

function fixDescCase(desc) {
  if (!desc) return desc;
  let s = desc.trim();
  s = s.charAt(0).toLocaleUpperCase("vi") + s.slice(1);
  s = s.replace(/([.!?])\s+([a-zà-ỹ])/g, (_, end, c) => end + " " + c.toLocaleUpperCase("vi"));
  return s;
}

function parseSeoConLai() {
  const txt = fs.readFileSync(path.join(ROOT, "seo-con-lai.txt"), "utf8");
  const byTitle = new Map();
  const byKw = new Map();
  const parts = txt.split(/\n(?=\d+\. Từ khóa:)/);
  for (const part of parts) {
    const kw = (part.match(/Từ khóa:\s*(.+)/) || [])[1];
    const title = (part.match(/Tiêu đề:\s*(.+)/) || [])[1];
    const desc = (part.match(/Mô tả:\s*(.+)/) || [])[1];
    if (!kw || !title || !desc) continue;
    const t = title.trim();
    const d = fixDescCase(desc.trim());
    byTitle.set(t.split("|")[0].trim().toLowerCase(), { kw: kw.trim(), title: t, desc: d });
    byKw.set(kw.trim().toLowerCase(), { kw: kw.trim(), title: t, desc: d });
  }
  return { byTitle, byKw };
}

function areaOf(basename) {
  const base = basename.replace(/\.html$/, "");
  const id = MATCH.find((a) => base.endsWith("-" + a) || base === a);
  if (id) return AREA[id];
  if (base === "cuu-ho-xe-hoi" || base === "cuu-ho-trung-hieu") return AREA["an-loc"];
  return null;
}

function lookupEntry(html, _basename, maps) {
  const title = ((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "").trim();
  if (!title) return null;
  for (const [, e] of maps.byTitle) {
    if (e.title === title) return e;
  }
  return null;
}

/** Tiêu đề chuẩn trang hub / lệch sau gán meta nhầm */
const TITLE_REPAIR = {
  "cuu-ho-chon-thanh.html": {
    title: "Cứu hộ Chơn Thành | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ phường Chơn Thành: kéo xe máy, ô tô, thay lốp, câu bình. Báo thời gian và giá trước. Gọi 0343 387 868.",
  },
  "cuu-ho-24-7-chon-thanh.html": {
    title: "Cứu hộ 24/7 Chơn Thành | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ Chơn Thành 24/7: kéo xe, thay lốp, câu bình. Xe từ An Lộc, báo km. Gọi 0343 387 868.",
  },
  "cuu-ho-dong-xoai.html": {
    title: "Cứu hộ Đồng Xoài | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ phường Đồng Xoài: kéo xe, cứu hộ 24/7. Báo thời gian và chi phí km trước khi đi. Gọi 0343 387 868.",
  },
  "cuu-ho-24-7-dong-xoai.html": {
    title: "Cứu hộ 24/7 Đồng Xoài | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ Đồng Xoài 24/7 từ An Lộc: kéo xe, thay lốp, câu bình. Không có đội sẵn tại chỗ — chốt giờ và km. Gọi 0343 387 868.",
  },
  "cuu-ho-minh-hung.html": {
    title: "Cứu hộ Minh Hưng | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ phường Minh Hưng: cổng khu công nghiệp, xe máy ca, ô tô. Gửi số cổng trên Zalo. Gọi 0343 387 868.",
  },
  "cuu-ho-24-7-minh-hung.html": {
    title: "Cứu hộ 24/7 Minh Hưng | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ Minh Hưng 24/7 từ An Lộc: kéo xe, thay lốp, câu bình. Ca cổng khu — gửi số cổng Zalo. Gọi 0343 387 868, báo giá trước.",
  },
  "cuu-ho-phu-thuan.html": {
    title: "Cứu hộ Phú Thuận | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ Khu phố Phú Thuận, An Lộc: ngõ hẹp, xe máy và ô tô. Tổ 5 ngay khu phố. Gọi 0343 387 868.",
  },
  "cuu-ho-24-7-an-loc.html": {
    title: "Cứu hộ 24/7 An Lộc | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ An Lộc 24/7 từ Tổ 5 Phú Thuận: kéo xe, thay lốp, câu bình. Gọi 0343 387 868, báo giá trước.",
  },
  "cuu-ho-24-7-phu-thuan.html": {
    title: "Cứu hộ 24/7 Khu phố Phú Thuận | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ 24/7 Khu phố Phú Thuận: ngõ hẹp, xe máy và ô tô. Tổ 5 ngay khu phố. Gọi 0343 387 868.",
  },
  "trung-hieu-cuu-ho-binh-long.html": {
    title: "Trung Hiếu nhận cứu hộ Bình Long | Cứu Hộ Trung Hiếu",
    desc: "Trung Hiếu nhận cứu hộ Bình Long từ An Lộc: kéo xe máy, ô tô, thay lốp, câu bình. Báo giá trước. Gọi 0343 387 868.",
  },
  "cuu-ho-trung-hieu.html": {
    title: "Cứu hộ Trung Hiếu An Lộc | Nguyễn Trung Hiếu",
    desc: "Cứu hộ Trung Hiếu — Nguyễn Trung Hiếu, Tổ 5 Phú Thuận An Lộc. Kéo xe, cứu hộ 24/7. Gọi 0343 387 868.",
  },
  "cuu-ho-xe-hoi.html": {
    title: "Cứu hộ xe hơi An Lộc 24/7 | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ xe hơi và ô tô tại An Lộc: kéo, thay lốp, câu bình. Báo giá trước. Gọi 0343 387 868.",
  },
  "thay-lop-tan-noi-an-loc.html": {
    title: "Thay lốp tận nơi An Lộc | Cứu Hộ Trung Hiếu",
    desc: "Thay lốp tận nơi An Lộc 24/7 từ Tổ 5 Phú Thuận: xe máy, ô tô. Báo giá trước khi đi. Gọi 0343 387 868 hoặc Zalo.",
  },
  "cuu-ho-xe-hoi-an-loc.html": {
    title: "Cứu hộ xe hơi phường An Lộc 24/7 | Cứu Hộ Trung Hiếu",
    desc: "Cứu hộ xe hơi tại phường An Lộc: kéo, thay lốp, câu bình. Xe từ Tổ 5 Phú Thuận. Gọi 0343 387 868, báo giá trước.",
  },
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

function expandArticle(html, keyword, area) {
  if (html.includes(MARKER)) return html;
  const kw = keyword || area.label;
  const hub = area.hub;
  const block = `${MARKER}
<h2>Trung Hiếu nhận ${kw} tại ${area.label}</h2>
<p>Xe cứu hộ xuất phát <strong>Tổ 5, Khu phố Phú Thuận, An Lộc</strong>. ${area.note} Xem tổng quan: <a href="${hub}">cứu hộ ${area.label.replace(/^phường /, "")}</a> · <a href="../khu-vuc.html">khu vực phục vụ</a> · <a href="../bang-gia.html">bảng giá tham khảo</a>.</p>
<h2>Gọi nhanh — cần nói gì</h2>
<ul>
<li>Vị trí: link <a href="https://maps.app.goo.gl/oDM8HWbHmq7ijzN36" target="_blank" rel="noopener">Google Maps</a> hoặc Zalo (cổng khu + mốc nếu trong KCN).</li>
<li>Loại xe và tình trạng (không nổ máy, xẹp lốp, hết xăng, cần kéo…).</li>
<li>Muốn xử lý tại chỗ hay kéo về nhà / gara (để báo giá km từ An Lộc).</li>
</ul>
<p>Gọi <a href="tel:0343387868">0343 387 868</a> hoặc <a href="https://zalo.me/0343387868" target="_blank" rel="noopener">Zalo</a>. <strong>Báo giá trước khi xe đi</strong> — không đội giá dọc đường.</p>`;

  const faq = "<h2>Câu hỏi thường gặp</h2>";
  const i = html.indexOf(faq);
  if (i >= 0) {
    return html.slice(0, i) + block + html.slice(i);
  }
  return html.replace(/<\/article>/, `${block}</article>`);
}

function ensureHubRelated(html, area) {
  if (!area || !html.includes('class="seo-related"')) return html;
  if (html.includes(`href="${area.hub}"`)) return html;
  const li = `<li><a href="${area.hub}">Cứu hộ ${area.label.replace(/^phường /, "")}</a></li>`;
  return html.replace(/(<ul class="seo-related">)/, `$1${li}`);
}

function patchFaqSchema(html) {
  const mark = "<h2>Câu hỏi thường gặp</h2>";
  const i = html.indexOf(mark);
  if (i < 0) return html;
  if (html.includes('"@type":"FAQPage"')) return html;
  let rest = html.slice(i + mark.length);
  const end = rest.search(/<nav |<\/article>/);
  if (end >= 0) rest = rest.slice(0, end);
  const faqs = [];
  const re = /<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g;
  let m;
  while ((m = re.exec(rest))) {
    const q = strip(m[1]);
    const a = strip(m[2]);
    if (q && a) faqs.push([q, a]);
  }
  if (!faqs.length) return html;
  return html.replace(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    (full, raw) => {
      try {
        const data = JSON.parse(raw.trim());
        const graph = data["@graph"];
        if (!Array.isArray(graph) || graph.some((n) => n["@type"] === "FAQPage")) return full;
        graph.push({
          "@type": "FAQPage",
          mainEntity: faqs.map(([q, a]) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        });
        return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
      } catch {
        return full;
      }
    }
  );
}

function publicUrl(file) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  if (rel === "index.html") return BASE + "/";
  return BASE + "/" + rel.replace(/\.html$/, "");
}

const maps = parseSeoConLai();
const dir = path.join(ROOT, "tin-tuc");
const stats = { scanned: 0, expanded: 0, meta: 0, faqSchema: 0, related: 0, skipped: 0, wordsBefore: 0, wordsAfter: 0 };
const touched = new Set();

for (const name of fs.readdirSync(dir).filter((f) => f.endsWith(".html"))) {
  const file = path.join(dir, name);
  stats.scanned++;
  let html = fs.readFileSync(file, "utf8");
  const before = html;
  const w0 = articleWords(html);

  const area = areaOf(name);
  if (!area) {
    stats.skipped++;
    continue;
  }

  const repair = TITLE_REPAIR[name];
  if (repair) {
    html = setMeta(html, repair.title, fixDescCase(repair.desc));
    stats.meta++;
  } else {
    const entry = lookupEntry(html, name, maps);
    if (entry && !PRIORITY.has(name)) {
      const curTitle = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
      if (curTitle !== entry.title) {
        html = setMeta(html, entry.title, entry.desc);
        stats.meta++;
      }
    }
  }

  if (w0 < MIN_WORDS && !html.includes(MARKER)) {
    const kw =
      (repair && repair.title.split("|")[0]) ||
      (lookupEntry(before, name, maps) || {}).kw ||
      strip((html.match(/<h1>([^<]*)<\/h1>/) || [])[1] || name);
    html = expandArticle(html, kw, area);
    stats.expanded++;
  }

  const withRel = ensureHubRelated(html, area);
  if (withRel !== html) {
    html = withRel;
    stats.related++;
  }

  const withFaq = patchFaqSchema(html);
  if (withFaq !== html) {
    html = withFaq;
    stats.faqSchema++;
  }

  if (html !== before) {
    if (w0 < MIN_WORDS) {
      html = html.replace(/"dateModified":"[^"]+"/g, `"dateModified":"${TODAY}"`);
      html = html.replace(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
        (full, raw) => {
          try {
            const data = JSON.parse(raw.trim());
            const graph = data["@graph"];
            if (Array.isArray(graph)) {
              for (const n of graph) {
                if (n["@type"] === "Article") n.dateModified = TODAY;
              }
            }
            return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
          } catch {
            return full;
          }
        }
      );
    }
    fs.writeFileSync(file, html);
    touched.add(publicUrl(file));
    stats.wordsBefore += w0;
    stats.wordsAfter += articleWords(html);
  }
}

let sm = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
for (const loc of touched) {
  sm = sm.replace(
    new RegExp(`(<loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</loc><lastmod>)[^<]+(</lastmod>)`),
    `$1${TODAY}$2`
  );
}
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sm);

stats.touched = touched.size;
console.log(JSON.stringify(stats, null, 2));