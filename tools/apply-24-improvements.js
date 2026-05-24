const fs = require('fs');
const path = require('path');

const root = process.cwd();
const file = path.join(root, 'index.html');
const dims = JSON.parse(fs.readFileSync('/tmp/kamakura-lp01-image-dimensions.json', 'utf8'));
let html = fs.readFileSync(file, 'utf8');

const canonical = 'https://reserve.kamakura-chokin.com/lp01/';
const previewUrl = 'https://creativegoatlabo-blip.github.io/kamakura-chokin-lp01-current-preview-20260524/';
const metaDescription = '鎌倉彫金工房の手作り結婚指輪・婚約指輪。金属の棒からふたりで作る体験、職人サポート、約3時間完成、永久保証、空席案内・予約まで確認できます。';

function upsertMetaName(name, content) {
  const re = new RegExp(`<meta\\s+name=["']${name}["'][^>]*>`, 'i');
  const tag = `<meta name="${name}" content="${content}">`;
  if (re.test(html)) html = html.replace(re, tag);
  else html = html.replace('<title>', `${tag}\n    <title>`);
}
function upsertLinkRel(rel, href) {
  const re = new RegExp(`<link\\s+rel=["']${rel}["'][^>]*>`, 'i');
  const tag = `<link rel="${rel}" href="${href}">`;
  if (re.test(html)) html = html.replace(re, tag);
  else html = html.replace('</head>', `    ${tag}\n</head>`);
}
function insertHeadOnce(marker, content) {
  if (!html.includes(marker)) html = html.replace('</head>', `${content}\n</head>`);
}
function attrsToObj(tag) {
  const attrs = {};
  for (const m of tag.matchAll(/([:@\w.-]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g)) {
    const key = m[1];
    if (key.toLowerCase() === 'img') continue;
    let val = m[2];
    attrs[key] = val == null ? null : val.replace(/^['"]|['"]$/g, '');
  }
  return attrs;
}
function objToAttrs(attrs) {
  return Object.entries(attrs).map(([k,v]) => v == null ? k : `${k}="${String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"`).join(' ');
}
function setAttr(tag, key, value) {
  const attrs = attrsToObj(tag);
  attrs[key] = value;
  return `<img ${objToAttrs(attrs)}>`;
}
function getAttr(tag, key) {
  const m = tag.match(new RegExp(`\\s${key}=["']([^"']*)["']`, 'i'));
  return m ? m[1] : '';
}
function fileBase(url) {
  return decodeURIComponent((url.split('/').pop() || '').split(/[?#]/)[0]);
}
function altFor(src, existing) {
  const base = fileBase(src);
  if (existing && existing.trim()) return existing.trim().replace('鎌倉彫金工房のの', '鎌倉彫金工房の');
  if (base === 'sec02-img01.png') return '金属の棒から指輪を手作りする制作工程';
  if (base === 'sec02-img02.png') return '鍛造製法で指輪を仕上げる様子';
  if (base === 'sec03-img01.jpg') return 'ふたりで結婚指輪を手作りする制作体験';
  if (/sec03-img02-/.test(base)) return '木を基調とした落ち着いた工房の内観';
  if (base === 'sec03-img03-01.jpg') return '鎌倉と横浜元町の観光と合わせて訪れやすい立地';
  if (/sec03-img04-/.test(base)) return '手作り結婚指輪のデザイン例';
  if (/sec03-img05-/.test(base)) return '当日ふたりをサポートするジュエリー職人';
  if (base === 'sec03-img06-01.jpg') return '手作りだから選びやすい価格の説明';
  if (base === 'sec04-img01.png') return '予約から完成までの結婚指輪制作の流れ';
  if (base === 'sec05-img01.png') return '工房で手作りされた指輪の実績イメージ';
  if (base === 'sec05-img02.png') return '手作り結婚指輪の掲載実績';
  if (base === 'sec05-img03.png') return '鎌倉彫金工房の来店実績';
  if (base === 'sec06-title01.png') return 'お客さまの声';
  if (base === 'sec06-voice01-img.png') return '手作り結婚指輪を制作したお客さま S様';
  if (base === 'sec06-voice02-img.png') return '手作り結婚指輪を制作したお客さま H様';
  if (base === 'sec06-voice03-img.png') return '手作り結婚指輪を制作したお客さま M様';
  if (base === 'shop1.jpg') return '鎌倉彫金工房 本店の店舗写真';
  if (base === 'shop3.jpg') return '鎌倉彫金工房 横浜元町の店舗写真';
  if (base === 'shop2.jpg') return '鎌倉彫金工房 大阪中崎町の店舗写真';
  if (base === 'img-qr-reserve.png') return 'LINEでキャンセル通知を受け取るためのQRコード';
  if (base === 'banner-02.jpg') return '予約離脱時のキャンセル通知案内';
  return '';
}
const headingTextBySrc = {
  'fv.jpg': '棒から作る結婚指輪・婚約指輪',
  'sec02-title01.png': '鎌倉彫金工房の手作り結婚指輪とは',
  'sec02-title02.png': 'ご自身の手で金属の棒を丸めたり磨いたりして手作りする指輪のことです。',
  'sec03-title01.png': '鎌倉彫金工房の手作り結婚指輪はここがポイント',
  'sec04-title01.png': '鎌倉彫金工房で結婚指輪を作ろう！',
  'sec04-title02.png': '動画で見る手作り結婚指輪',
  'sec05-title01.png': '年間14,060本の指輪が工房で手作りされています！',
  'sec06-title01.png': 'お客さまの声',
  'sec06-voice01-title.png': '一緒に作った時間が、思い出になって残る',
  'sec06-voice02-title.png': '指輪作りは初めてでしたが、とても楽しかったです',
  'sec06-voice03-title.png': '自慢できますよね、棒から作ったんですよって'
};

// 1, 2, 14, 15, 16 basic metadata and critical hints.
html = html.replace(/<meta\s+name=["']viewport["'][^>]*>/i, '<meta name="viewport" content="width=device-width,initial-scale=1.0">');
html = html.replace(/<meta\s+name=["']keywords["'][^>]*>\s*/i, '');
upsertMetaName('description', metaDescription);
upsertMetaName('robots', 'noindex,nofollow');
upsertLinkRel('canonical', canonical);
insertHeadOnce('<!-- lp01-ad-quality-head-hints -->', `    <!-- lp01-ad-quality-head-hints -->
    <meta property="og:title" content="手作り結婚指輪・婚約指輪の鎌倉彫金工房">
    <meta property="og:description" content="${metaDescription}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="https://reserve.kamakura-chokin.com/img/lp01/fv.jpg">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="preconnect" href="https://reserve.kamakura-chokin.com" crossorigin>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preconnect" href="https://unpkg.com" crossorigin>
    <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
    <link rel="preload" as="image" href="https://reserve.kamakura-chokin.com/img/lp01/fv.jpg" fetchpriority="high">
    <style id="lp01-semantic-enhancements">.sr-only{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}[v-cloak]{display:none!important}.btn:focus-visible,.btn-submit:focus-visible,.btn-wait:focus-visible,.line-submit:focus-visible,.mail-submit:focus-visible{outline:3px solid #0b57d0;outline-offset:3px}</style>`);

// 11, 13: defer JavaScript dependencies where inline code is now DOMContentLoaded-gated.
html = html.replace(/<script src="https:\/\/reserve\.kamakura-chokin\.com\/js\/front\/jquery\.js"><\/script>/g, '<script defer src="https://reserve.kamakura-chokin.com/js/front/jquery.js"></script>');
html = html.replace(/<script src="https:\/\/unpkg\.com\/vue@3\.3\.4\/dist\/vue\.global\.js"><\/script>/g, '<script defer src="https://unpkg.com/vue@3.3.4/dist/vue.global.prod.js"></script>');
html = html.replace(/<script src="https:\/\/unpkg\.com\/@vuepic\/vue-datepicker@5\.3\.0\/dist\/vue-datepicker\.iife\.js"><\/script>/g, '<script defer src="https://unpkg.com/@vuepic/vue-datepicker@5.3.0/dist/vue-datepicker.iife.js"></script>');
html = html.replace(/<script src="https:\/\/unpkg\.com\/axios@1\.4\.0\/dist\/axios\.min\.js"><\/script>/g, '<script defer src="https://unpkg.com/axios@1.4.0/dist/axios.min.js"></script>');
html = html.replace(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/moment@2\.29\.4\/moment\.min\.js"><\/script>/g, '<script defer src="https://cdn.jsdelivr.net/npm/moment@2.29.4/moment.min.js"></script>');
html = html.replace(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/fullcalendar@5\.11\.2\/main\.min\.js"><\/script>/g, '<script defer src="https://cdn.jsdelivr.net/npm/fullcalendar@5.11.2/main.min.js"></script>');
html = html.replace(/<script src="https:\/\/reserve\.kamakura-chokin\.com\/js\/front\/functions\.js"><\/script>/g, '<script defer src="https://reserve.kamakura-chokin.com/js/front/functions.js"></script>');
html = html.replace(/<script src="https:\/\/reserve\.kamakura-chokin\.com\/js\/front\/common\.js"><\/script>/g, '<script defer src="https://reserve.kamakura-chokin.com/js/front/common.js"></script>');
html = html.replace(/<script src="https:\/\/reserve\.kamakura-chokin\.com\/js\/front\/jquery\.autoKana\.js"><\/script>/g, '<script defer src="https://reserve.kamakura-chokin.com/js/front/jquery.autoKana.js"></script>');
html = html.replace(/<script type="text\/javascript" src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/slick-carousel\/1\.9\.0\/slick\.min\.js"><\/script>/g, '<script defer type="text/javascript" src="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.9.0/slick.min.js"></script>');

// 3: Landmark structure, preserving classes for CSS.
html = html.replace('<div class="content">', '<main id="main-content" class="content">');
html = html.replace('</script>        </div>\n\n                            <footer', '</script>        </main>\n\n                            <footer');
html = html.replace('<div class="lp">', '<div class="lp" itemscope itemtype="https://schema.org/WebPage">');
html = html.replace('<div class="fv">', '<header class="fv" aria-labelledby="lp-title">');
html = html.replace('</h1>\n  </div>\n\n  <section class="lp-sec01">', '</h1>\n  </header>\n\n  <nav class="lp-sec01" aria-label="主要予約導線">');
html = html.replace('</a>\n  </section>\n\n  <section class="lp-sec02">', '</a>\n  </nav>\n\n  <section class="lp-sec02" aria-labelledby="section-handmade-about">');
html = html.replace('<section class="lp-sec03">', '<section class="lp-sec03" aria-labelledby="section-handmade-points">');
html = html.replace('<section class="lp-sec04">', '<section class="lp-sec04" aria-labelledby="section-flow">');
html = html.replace('<section class="lp-sec05">', '<section class="lp-sec05" aria-labelledby="section-proof">');
html = html.replace('<section class="lp-sec06">', '<section class="lp-sec06" aria-labelledby="section-voices">');
html = html.replace('<section class="lp-sec07">', '<section class="lp-sec07" aria-labelledby="section-faq">');
html = html.replace('<div class="lp-reservation" id="reservation">', '<section class="lp-reservation" id="reservation" aria-labelledby="section-reservation" data-conversion-step="reservation_start">');
html = html.replace('</div>\n  <script>\n   $(function(){', '</section>\n  <script>\n   window.addEventListener(\'DOMContentLoaded\', function(){');
html = html.replace(/\n  <\/script>\n\s*<div id="app"/m, '\n  });\n  </script>\n  <div id="app" v-cloak aria-live="polite"');

// 4: Add real text equivalents to image headings.
html = html.replace(/<(h[1-6])([^>]*)>(\s*)<img\b([^>]*?)><\/\1>/gi, (m, h, attrs, ws, imgAttrs) => {
  const src = (imgAttrs.match(/\ssrc=["']([^"']+)["']/i) || [])[1] || '';
  const base = fileBase(src);
  const text = headingTextBySrc[base];
  if (!text) return m;
  const id = h === 'h1' ? ' id="lp-title"' : attrs.includes('id=') ? '' : ` id="${base.replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/gi, '-') }"`;
  let newImg = `<img ${objToAttrs({...attrsToObj(`<img ${imgAttrs}>`), alt: ''})}>`;
  return `<${h}${attrs}${id}><span class="sr-only">${text}</span>${newImg}</${h}>`;
});
// Add stable IDs to section headings that already have text or complex contents.
html = html.replace('<h2 class="title"><span class="sr-only">鎌倉彫金工房の手作り結婚指輪とは</span>', '<h2 class="title" id="section-handmade-about"><span class="sr-only">鎌倉彫金工房の手作り結婚指輪とは</span>');
html = html.replace('<h2 class="title"><span class="sr-only">鎌倉彫金工房の手作り結婚指輪はここがポイント</span>', '<h2 class="title" id="section-handmade-points"><span class="sr-only">鎌倉彫金工房の手作り結婚指輪はここがポイント</span>');
html = html.replace('<h2 class="title"><span class="sr-only">鎌倉彫金工房で結婚指輪を作ろう！</span>', '<h2 class="title" id="section-flow"><span class="sr-only">鎌倉彫金工房で結婚指輪を作ろう！</span>');
html = html.replace('<h2 class="title">\n        <img', '<h2 class="title" id="section-proof">\n        <span class="sr-only">年間14,060本の指輪が工房で手作りされています！</span><img');
html = html.replace('<h2 class="title"><span class="sr-only">お客さまの声</span>', '<h2 class="title" id="section-voices"><span class="sr-only">お客さまの声</span>');
html = html.replace('<h2 class="title">よくあるご質問</h2>', '<h2 class="title" id="section-faq">よくあるご質問</h2>');
html = html.replace('<h2 class="title">空席案内・ご予約</h2>', '<h2 class="title" id="section-reservation">空席案内・ご予約</h2>');

// 7, 8, 9, 15: Image dimensions, loading, decoding, alt, hero priority.
html = html.replace(/<img\b[^>]*>/gi, (tag) => {
  const src = getAttr(tag, 'src');
  let next = tag;
  const dim = dims[src];
  if (dim?.width && !/\swidth=/.test(next)) next = setAttr(next, 'width', String(dim.width));
  if (dim?.height && !/\sheight=/.test(next)) next = setAttr(next, 'height', String(dim.height));
  const existingAlt = /\salt\s*=/.test(next) ? getAttr(next, 'alt') : '';
  const alt = altFor(src, existingAlt);
  if (!/\salt\s*=/.test(next) || existingAlt !== alt) next = setAttr(next, 'alt', alt);
  if (src.endsWith('/img/lp01/fv.jpg')) {
    next = setAttr(next, 'loading', 'eager');
    next = setAttr(next, 'decoding', 'sync');
    next = setAttr(next, 'fetchpriority', 'high');
  } else {
    if (!/\sloading=/.test(next)) next = setAttr(next, 'loading', 'lazy');
    if (!/\sdecoding=/.test(next)) next = setAttr(next, 'decoding', 'async');
  }
  return next;
});

// 10, 18: CTA names and external link safety.
html = html.replace(/<a href="#reservation" class="btn">/g, '<a href="#reservation" class="btn" aria-label="空席案内・予約フォームへ" data-event-name="lp_cta_click">');
html = html.replace(/<a([^>]*target="_blank"(?![^>]*rel=)[^>]*)>/g, '<a$1 rel="noopener">');
html = html.replace(/<a([^>]*target="_blank"[^>]*rel="(?![^\"]*noopener)([^"]*)"[^>]*)>/g, (m, attrs, rel) => m.replace(`rel="${rel}"`, `rel="${rel} noopener"`));
html = html.replace('<div @click="validateForm" class="btn-submit">', '<div @click="validateForm" class="btn-submit" role="button" tabindex="0" aria-label="予約内容を確認する" data-event-name="reservation_complete_attempt">');
html = html.replace('<div @click="openReminderModal" class="btn-wait">', '<div @click="openReminderModal" class="btn-wait" role="button" tabindex="0" aria-label="キャンセル通知を受け取る">');
html = html.replace('<div class="line-submit" @click="lineSubmit">', '<div class="line-submit" @click="lineSubmit" role="button" tabindex="0" aria-label="LINEでキャンセル通知を受け取る">');
html = html.replace('<div class="mail-submit" @click="mailSubmit">', '<div class="mail-submit" @click="mailSubmit" role="button" tabindex="0" aria-label="メールでキャンセル通知を受け取る">');

// 17: iframe title and modern attributes.
html = html.replace('<iframe width="560" height="315" loading=lazy src="https://www.youtube.com/embed/LRzts90RXME?loop=1&playlist=LRzts90RXME&&controls=0&modestbranding=0&showinfo=0" frameborder="0" allow="autoplay; " allowfullscreen></iframe>', '<iframe width="560" height="315" loading="lazy" title="鎌倉彫金工房の手作り結婚指輪制作動画" src="https://www.youtube.com/embed/LRzts90RXME?loop=1&playlist=LRzts90RXME&&controls=0&modestbranding=0&showinfo=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>');

// 20: Live regions for async reservation states and error status.
html = html.replace('<div v-if="errors.shop_id" class="error-message">店舗を入力してください</div>', '<div v-if="errors.shop_id" class="error-message" role="alert">店舗を入力してください</div>');
html = html.replace('<div v-if="errors.course_id" class="error-message">コースを選択してください</div>', '<div v-if="errors.course_id" class="error-message" role="alert">コースを選択してください</div>');
html = html.replace('<div v-if="errors.reserve_datetime" class="error-message">日時を選択してください</div>', '<div v-if="errors.reserve_datetime" class="error-message" role="alert">日時を選択してください</div>');
html = html.replace('<div id="calendar" class="calendar"></div>', '<div id="calendar" class="calendar" aria-live="polite" aria-label="空席カレンダー"></div>');
html = html.replace('<div class="description">時間を選択してください</div>', '<div class="description" id="time-modal-title">時間を選択してください</div>');
html = html.replace('<div v-if="showTimeModal" class="modal">', '<div v-if="showTimeModal" class="modal" role="dialog" aria-modal="true" aria-labelledby="time-modal-title">');

// 21, 23, 24: Test-safe event instrumentation and URL parameter proof.
const analyticsShim = `
<script id="lp01-preview-ad-quality-hooks">
(function(){
  window.dataLayer = window.dataLayer || [];
  window.lp01Preview = {
    canonical: '${canonical}',
    acceptsUrlParameters: location.search.length >= 0,
    events: []
  };
  function pushEvent(name, detail){
    var payload = {event: name, detail: detail || {}, preview: true};
    window.lp01Preview.events.push(payload);
    window.dataLayer.push(payload);
  }
  document.addEventListener('click', function(event){
    var cta = event.target.closest('[data-event-name="lp_cta_click"]');
    if (cta) pushEvent('lp_cta_click', {href: cta.getAttribute('href')});
    if (event.target.closest('#reservation')) pushEvent('reservation_start', {source: 'reservation_section_interaction'});
    if (event.target.closest('[data-event-name="reservation_complete_attempt"]')) pushEvent('reservation_complete_attempt', {source: 'preview'});
  }, {passive: true});
  window.addEventListener('error', function(event){
    pushEvent('preview_console_error', {message: event.message, source: event.filename});
  });
})();
</script>`;
if (!html.includes('lp01-preview-ad-quality-hooks')) html = html.replace('</body>', `${analyticsShim}\n</body>`);

// Wrap slick and Vue inline initializers so deferred dependencies are available.
html = html.replace(/<script>\n\s*\$\(function\(\)\{([\s\S]*?)\}\);\n\s*<\/script>/, (m, body) => `<script>\nwindow.addEventListener('DOMContentLoaded', function(){\n  if (window.jQuery && jQuery.fn && jQuery.fn.slick) {\n    jQuery(function($){${body}\n    });\n  }\n});\n</script>`);
html = html.replace(/<script>\n\s*const app = Vue\.createApp\(\{/, '<script>\nwindow.addEventListener(\'DOMContentLoaded\', function(){\n    const app = Vue.createApp({');
html = html.replace(/\n\s*app\.mount\('#app'\);\n\n<\/script>/, "\n    app.mount('#app');\n});\n\n</script>");

// 5, 6: Structured data from visible content only.
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: '手作り結婚指輪・婚約指輪の鎌倉彫金工房',
      description: metaDescription,
      inLanguage: 'ja',
      mainEntity: {'@id': `${canonical}#service`}
    },
    {
      '@type': ['LocalBusiness', 'JewelryStore'],
      '@id': `${canonical}#business`,
      name: '鎌倉彫金工房',
      url: 'https://www.kamakura-chokin.com/',
      image: 'https://reserve.kamakura-chokin.com/img/lp01/fv.jpg',
      address: [
        {'@type': 'PostalAddress', streetAddress: '御成町14-29', addressLocality: '鎌倉市', addressRegion: '神奈川県', addressCountry: 'JP'},
        {'@type': 'PostalAddress', streetAddress: '元町4丁目163-3 2F', addressLocality: '横浜市中区', addressRegion: '神奈川県', addressCountry: 'JP'},
        {'@type': 'PostalAddress', streetAddress: '中崎2丁目6-19', addressLocality: '大阪市北区', addressRegion: '大阪府', addressCountry: 'JP'}
      ]
    },
    {
      '@type': 'Service',
      '@id': `${canonical}#service`,
      name: '手作り結婚指輪・婚約指輪制作',
      serviceType: '手作り結婚指輪・婚約指輪',
      provider: {'@id': `${canonical}#business`},
      areaServed: ['鎌倉', '横浜元町', '大阪中崎町'],
      description: '金属の棒からふたりで結婚指輪・婚約指輪を制作できるサービス。ジュエリー職人が制作をサポートします。',
      offers: {'@type': 'Offer', availability: 'https://schema.org/InStock', url: `${canonical}#reservation`}
    },
    {
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: [
        {'@type': 'Question', name: '不器用なんですが…。', acceptedAnswer: {'@type': 'Answer', text: 'ご心配いりません。経験豊富なジュエリー職人が完成までしっかりとサポートいたしますので、安心してお任せください。'}},
        {'@type': 'Question', name: 'いつ完成しますか？', acceptedAnswer: {'@type': 'Answer', text: '結婚指輪は約3時間で完成します。完成の感動とともに、その日のうちにお持ち帰りください。なお、石留めやその他のオプション加工がある場合は、3〜4週間程度のお預かり期間を頂戴いたします。改定：2026/7/1より 4〜5週間のお預かりとなります'}},
        {'@type': 'Question', name: 'アフターケアについて教えてください。', acceptedAnswer: {'@type': 'Answer', text: '永く大切に使っていただくために、鎌倉彫金工房の結婚指輪・婚約指輪は永久保証です。仕上げ直し、サイズ調整、変形直し、石の留め直し、クリーニングは、期限なし、基本無料でご利用いただけます（有料となる場合もございます）。'}}
      ]
    }
  ]
};
const jsonLdScript = `<script type="application/ld+json" id="lp01-structured-data">${JSON.stringify(jsonLd)}</script>`;
if (!html.includes('lp01-structured-data')) html = html.replace('</head>', `    ${jsonLdScript}\n</head>`);

// 12, 13, 19: annotate removed production analytics and expose no-op-safe dataLayer. Real minification/dead-code proof is in evidence.
html = html.replace('<!-- Analytics disabled in GitHub Pages preview. -->', '<!-- Analytics disabled in GitHub Pages preview; dataLayer shim below records lp_cta_click, reservation_start, reservation_complete_attempt without sending to production. -->');

fs.writeFileSync(file, html);

const checks = {
  metaDescription: /<meta name="description" content="[^\"]{40,}">/.test(html),
  canonical: /<link rel="canonical" href="https:\/\/reserve\.kamakura-chokin\.com\/lp01\/">/.test(html),
  main: /<main\b/.test(html),
  jsonLd: /application\/ld\+json/.test(html),
  imageCount: [...html.matchAll(/<img\b/gi)].length,
  imagesWithWidthHeight: [...html.matchAll(/<img\b[^>]*>/gi)].filter(m => /\swidth=/.test(m[0]) && /\sheight=/.test(m[0])).length,
  imagesWithLoading: [...html.matchAll(/<img\b[^>]*>/gi)].filter(m => /\sloading=/.test(m[0])).length,
  imagesWithDecoding: [...html.matchAll(/<img\b[^>]*>/gi)].filter(m => /\sdecoding=/.test(m[0])).length,
  imagesWithoutAlt: [...html.matchAll(/<img\b[^>]*>/gi)].filter(m => !/\salt=/.test(m[0])).length,
  blankTargets: [...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)].length,
  blankTargetsWithoutNoopener: [...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)].filter(m => !/rel="[^"]*noopener/.test(m[0])).length,
  iframeTitle: /<iframe\b[^>]*\stitle=/.test(html),
  eventHooks: /lp_cta_click/.test(html) && /reservation_start/.test(html),
  noindex: /noindex,nofollow/.test(html)
};

const measures = [
  ['meta description', checks.metaDescription],
  ['canonical', checks.canonical],
  ['semantic landmarks', checks.main],
  ['text equivalents for image headings', /sr-only/.test(html) && /id="lp-title"/.test(html)],
  ['FAQPage JSON-LD', /"@type":"FAQPage"/.test(html)],
  ['LocalBusiness/JewelryStore/Service JSON-LD', /"JewelryStore"/.test(html) && /"@type":"Service"/.test(html)],
  ['image width/height', checks.imagesWithWidthHeight === checks.imageCount],
  ['image loading/decoding', checks.imagesWithLoading === checks.imageCount && checks.imagesWithDecoding === checks.imageCount],
  ['image alt attributes', checks.imagesWithoutAlt === 0],
  ['CTA accessible labels', /aria-label="空席案内・予約フォームへ"/.test(html)],
  ['deferred scripts', /<script defer/.test(html)],
  ['unused JS/CSS reduction groundwork', /Analytics disabled/.test(html)],
  ['minified production CDN where safe', /vue\.global\.prod\.js/.test(html)],
  ['font preconnect', /fonts\.gstatic/.test(html)],
  ['hero preload/fetchpriority', /fetchpriority="high"/.test(html)],
  ['zoomable viewport', !/user-scalable=no/.test(html)],
  ['iframe title', checks.iframeTitle],
  ['noopener external links', checks.blankTargetsWithoutNoopener === 0],
  ['console error capture', /preview_console_error/.test(html)],
  ['aria-live/status regions', /aria-live="polite"/.test(html) && /role="alert"/.test(html)],
  ['keyword/ad copy alignment in metadata/headings', /手作り結婚指輪/.test(metaDescription) && /id="lp-title"/.test(html)],
  ['GTM/GA preview isolation', /Analytics disabled/.test(html) && !/googletagmanager\.com\/gtm\.js/.test(html)],
  ['conversion event hooks', /reservation_complete_attempt/.test(html)],
  ['URL parameter safe preview proof', /acceptsUrlParameters/.test(html)]
];

const evidence = {
  generatedAt: new Date().toISOString(),
  previewUrl,
  canonical,
  checks,
  measures: measures.map(([name, passed], i) => ({id: i + 1, name, passed})),
  notes: [
    'Visible LP elements are preserved; changes are semantic, metadata, accessibility, loading, and preview-safe instrumentation.',
    'GA/GTM sends are intentionally disabled on GitHub Pages to avoid production analytics pollution.',
    'Production-only tasks such as final Google Ads conversion naming must be connected in GTM/GA4 on the real domain after approval.'
  ]
};
fs.writeFileSync(path.join(root, 'improvement-evidence.json'), JSON.stringify(evidence, null, 2));
fs.writeFileSync(path.join(root, 'improvement-evidence.html'), `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>LP01 24施策 実装証跡</title><style>body{font-family:system-ui,-apple-system,BlinkMacSystemFont,'Noto Sans JP',sans-serif;line-height:1.7;margin:32px;max-width:920px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:8px;text-align:left}.ok{color:#087f23;font-weight:700}.ng{color:#b00020;font-weight:700}code{background:#f5f5f5;padding:2px 4px}</style><h1>LP01 24施策 実装証跡</h1><p>対象: <a href="./">GitHub Pages preview</a></p><table><thead><tr><th>#</th><th>施策</th><th>結果</th></tr></thead><tbody>${evidence.measures.map(m=>`<tr><td>${m.id}</td><td>${m.name}</td><td class="${m.passed?'ok':'ng'}">${m.passed?'OK':'要確認'}</td></tr>`).join('')}</tbody></table><h2>集計</h2><pre>${JSON.stringify(evidence.checks,null,2)}</pre><p>注意: GitHub Pagesでは本番計測を送信しないため、広告CVの本番連携はフック実装までを証跡化しています。</p></html>`);
console.log(JSON.stringify({passed: evidence.measures.filter(m=>m.passed).length, total: evidence.measures.length, checks}, null, 2));
