/* 共好 Wiki 閱讀器
 * - 預設讀 data/wiki-bundle.js（網站內建版本）；config.js 的 WIKI_SOURCE 改成 "online" 則從 GitHub 讀
 * - 目錄依 wiki/index.md 的分類產生；log 不放主要目錄
 * - [[頁名]] → 站內連結；[S1] → 可點的來源標記（資料來自 raw/ 來源卡）
 * - 網址 wiki.html#頁名 可直接連到單頁；#sources 來源清單；#source/S4 單張來源卡；#search/關鍵字 搜尋結果
 */
(function () {
  'use strict';
  var cfg = window.GONGHAO_CONFIG || {};
  var params = new URLSearchParams(location.search);
  var SOURCE = (params.get('source') || cfg.WIKI_SOURCE || 'bundle').toLowerCase() === 'online' ? 'online' : 'bundle';
  var REPO = cfg.WIKI_REPO || 'wenyen0318/gonghao-wiki';
  var BRANCH = cfg.WIKI_BRANCH || 'main';
  var RAW_BASE = 'https://raw.githubusercontent.com/' + REPO + '/' + BRANCH + '/';
  var GH_BASE = 'https://github.com/' + REPO + '/blob/' + BRANCH + '/';
  var BUNDLE = window.WIKI_BUNDLE || null;
  var HIDDEN_FROM_TOC = { log: true, index: true };
  var TYPE_LABEL = { official: '官方文件', international: '國際文件', news: '新聞報導' };

  var state = {
    pages: {},      // slug -> { ok, md, meta, body, title, error }
    sources: {},    // S4 -> { meta, body, file }
    toc: [],        // [{ name, items: [{ slug, summary }] }]
    order: [],      // 目錄順序（給上一頁／下一頁）
    catOf: {},      // slug -> 分類名稱
    fatal: null,
    loaded: false
  };
  var pendingHighlight = '';

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var view = $('#view');

  /* ---------------- 小工具 ---------------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ghPage(slug) { return GH_BASE + 'wiki/' + encodeURIComponent(slug) + '.md'; }
  function ghFolder() { return 'https://github.com/' + REPO + '/tree/' + BRANCH + '/wiki'; }
  function normalize(s) { return String(s).toLowerCase().replace(/台/g, '臺'); }

  function parseFront(text) {
    var m = String(text).replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?/);
    if (!m) return { meta: {}, body: String(text).replace(/\r\n/g, '\n') };
    var meta = {};
    m[1].split('\n').forEach(function (line) {
      var i = line.indexOf(':');
      if (i < 0) return;
      var k = line.slice(0, i).trim(), v = line.slice(i + 1).trim();
      if (/^".*"$/.test(v)) v = v.slice(1, -1);
      meta[k] = v;
    });
    return { meta: meta, body: String(text).replace(/\r\n/g, '\n').slice(m[0].length) };
  }

  function firstH1(body) {
    var m = body.match(/^#\s+(.+)$/m);
    return m ? m[1].trim() : '';
  }

  function addPage(slug, md) {
    var f = parseFront(md);
    state.pages[slug] = { ok: true, md: md, meta: f.meta, body: f.body, title: firstH1(f.body) || f.meta.title || slug };
  }
  function addSource(file, md) {
    var f = parseFront(md);
    var id = f.meta.id || (file.match(/^(S\d+)/) || [])[1];
    if (id) state.sources[id] = { meta: f.meta, body: f.body, file: file };
  }

  function titleOf(slug) {
    var p = state.pages[slug];
    return p && p.ok ? p.title : slug;
  }

  /* ---------------- Markdown 轉 HTML ---------------- */
  function inline(s) {
    var codes = [];
    var t = esc(s).replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    // [[頁名]] 或 [[頁名|文字]]
    t = t.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (_, slug, text) {
      slug = slug.trim();
      var exists = !!state.pages[slug];
      var label = text || (exists ? esc(titleOf(slug)) : slug);
      if (!exists) return '<span class="wikilink broken" title="這一頁不存在">' + label + '</span>';
      return '<a class="wikilink" href="#' + encodeURIComponent(slug) + '">' + label + '</a>';
    });
    // [文字](網址)
    t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, function (_, text, url) {
      return '<a href="' + url + '" target="_blank" rel="noopener">' + text + '</a>';
    });
    // [S1] 來源標記
    t = t.replace(/\[(S\d+)\]/g, function (_, id) {
      return '<button type="button" class="cite" data-src="' + id + '" aria-haspopup="dialog" aria-expanded="false" aria-label="來源 ' + id + '">' + id + '</button>';
    });
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/\u0000(\d+)\u0000/g, function (_, i) { return '<code>' + codes[+i] + '</code>'; });
    return t;
  }

  function splitRow(line) {
    var s = line.trim();
    if (s.charAt(0) === '|') s = s.slice(1);
    if (s.charAt(s.length - 1) === '|') s = s.slice(0, -1);
    return s.split('|').map(function (c) { return c.trim(); });
  }

  var reList = /^(\s*)([-*+]|\d+\.)\s+(.*)$/;
  var reTableSep = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

  function renderList(lines) {
    // lines: [{indent, ordered, text}]
    var html = '', i = 0;
    function build(level) {
      var first = lines[i];
      var tag = first.ordered ? 'ol' : 'ul';
      var out = '<' + tag + '>';
      while (i < lines.length && lines[i].indent >= level) {
        var it = lines[i];
        if (it.indent > level) { out = out.replace(/<\/li>$/, '') + build(it.indent) + '</li>'; continue; }
        i++;
        out += '<li>' + inline(it.text) + '</li>';
      }
      return out + '</' + tag + '>';
    }
    while (i < lines.length) html += build(lines[i].indent);
    return html;
  }

  function renderMarkdown(src) {
    var lines = src.split('\n'), out = [], i = 0;
    function isBlockStart(l, next) {
      return /^#{1,6}\s/.test(l) || reList.test(l) || /^>\s?/.test(l) || /^```/.test(l) ||
        (l.trim().charAt(0) === '|' && next !== undefined && reTableSep.test(next)) || /^\s*(---|\*\*\*)\s*$/.test(l);
    }
    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) { i++; continue; }
      var h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) { out.push('<h' + h[1].length + '>' + inline(h[2]) + '</h' + h[1].length + '>'); i++; continue; }
      if (/^```/.test(line)) {
        var code = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
        i++;
        out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>');
        continue;
      }
      if (/^\s*(---|\*\*\*)\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
      if (line.trim().charAt(0) === '|' && i + 1 < lines.length && reTableSep.test(lines[i + 1])) {
        var head = splitRow(line); i += 2;
        var rows = [];
        while (i < lines.length && lines[i].trim().charAt(0) === '|') rows.push(splitRow(lines[i++]));
        var cols = head.length;
        var t = '<div class="table-wrap' + (cols >= 3 ? ' wide' : '') + '" tabindex="0" role="region" aria-label="表格"><table><thead><tr>' +
          head.map(function (c) { return '<th scope="col">' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          rows.map(function (r) {
            var cells = [];
            for (var k = 0; k < cols; k++) cells.push('<td>' + inline(r[k] || '') + '</td>');
            return '<tr>' + cells.join('') + '</tr>';
          }).join('') + '</tbody></table></div><p class="scroll-hint muted">← 表格較寬，可以左右滑動看完整內容 →</p>';
        out.push(t);
        continue;
      }
      if (/^>\s?/.test(line)) {
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
        out.push('<blockquote>' + renderMarkdown(q.join('\n')) + '</blockquote>');
        continue;
      }
      if (reList.test(line)) {
        var items = [];
        while (i < lines.length) {
          var m = lines[i].match(reList);
          if (m) { items.push({ indent: m[1].replace(/\t/g, '    ').length, ordered: /\d/.test(m[2]), text: m[3] }); i++; continue; }
          // 縮排的續行併入上一項
          if (lines[i].trim() && /^\s+/.test(lines[i]) && items.length) { items[items.length - 1].text += ' ' + lines[i].trim(); i++; continue; }
          break;
        }
        out.push(renderList(items));
        continue;
      }
      var para = [];
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i], lines[i + 1])) para.push(lines[i++].trim());
      if (!para.length) { para.push(lines[i++].trim()); }
      out.push('<p>' + inline(para.join('\n')).replace(/\n/g, '<br>') + '</p>');
    }
    return out.join('\n');
  }

  function plainText(body) {
    return body
      .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (_, s, t) { return t || titleOf(s.trim()); })
      .replace(/\[(S\d+)\]/g, ' ')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^\s*\|?\s*:?-{2,}.*$/gm, '')
      .replace(/[*`>|]/g, ' ')
      .replace(/^\s*([-+]|\d+\.)\s+/gm, '')
      .replace(/[ \t]+/g, ' ');
  }

  /* ---------------- 讀取資料 ---------------- */
  function parseIndex(md) {
    var body = parseFront(md).body, toc = [], cur = null;
    body.split('\n').forEach(function (line) {
      var h = line.match(/^##\s+(.+)$/);
      if (h) { cur = { name: h[1].trim(), items: [] }; toc.push(cur); return; }
      var it = line.match(/^\s*[-*]\s+\[\[([^\]|]+)\]\]\s*[：:]?\s*(.*)$/);
      if (it && cur) cur.items.push({ slug: it[1].trim(), summary: it[2].trim() });
    });
    return toc.filter(function (c) { return c.items.length; });
  }

  function fetchText(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    });
  }

  function loadBundle() {
    if (!BUNDLE || !BUNDLE.pages) throw new Error('找不到網站內建的 Wiki 資料檔（data/wiki-bundle.js）');
    Object.keys(BUNDLE.pages).forEach(function (slug) { addPage(slug, BUNDLE.pages[slug]); });
    Object.keys(BUNDLE.raw || {}).forEach(function (file) { addSource(file, BUNDLE.raw[file]); });
    if (!BUNDLE.pages.index) throw new Error('內建資料裡沒有 index.md');
    state.toc = parseIndex(BUNDLE.pages.index);
    return Promise.resolve();
  }

  function loadOnline() {
    return fetchText(RAW_BASE + 'wiki/index.md').then(function (indexMd) {
      addPage('index', indexMd);
      state.toc = parseIndex(indexMd);
      var slugs = ['log'];
      state.toc.forEach(function (c) { c.items.forEach(function (it) { if (slugs.indexOf(it.slug) < 0) slugs.push(it.slug); }); });
      var pageJobs = slugs.map(function (slug) {
        return fetchText(RAW_BASE + 'wiki/' + encodeURIComponent(slug) + '.md')
          .then(function (md) { addPage(slug, md); })
          .catch(function (e) { state.pages[slug] = { ok: false, error: e.message, title: slug }; });
      });
      // 來源卡清單：先問 GitHub API，失敗就用內建資料的檔名
      var rawJob = fetch('https://api.github.com/repos/' + REPO + '/contents/raw?ref=' + BRANCH)
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(function (list) { return list.map(function (x) { return x.name; }).filter(function (n) { return /\.md$/.test(n); }); })
        .catch(function () { return BUNDLE && BUNDLE.raw ? Object.keys(BUNDLE.raw) : []; })
        .then(function (files) {
          return Promise.all(files.map(function (file) {
            return fetchText(RAW_BASE + 'raw/' + encodeURIComponent(file)).then(function (md) { addSource(file, md); }).catch(function () {});
          }));
        });
      return Promise.all(pageJobs.concat([rawJob]));
    });
  }

  function buildOrder() {
    state.order = []; state.catOf = {};
    state.toc.forEach(function (c) {
      c.items.forEach(function (it) {
        if (HIDDEN_FROM_TOC[it.slug]) return;
        state.order.push(it.slug); state.catOf[it.slug] = c.name;
      });
    });
  }

  /* ---------------- 目錄 ---------------- */
  function isHowtoCat(c) { return c.items.length && c.items.every(function (it) { return /^howto-/.test(it.slug); }); }

  function renderToc() {
    var html = '<p style="margin:0 0 4px"><a href="#" data-home style="font-weight:700">Wiki 首頁</a></p>';
    state.toc.forEach(function (c) {
      var items = c.items.filter(function (it) { return !HIDDEN_FROM_TOC[it.slug]; });
      if (!items.length) return;
      var howto = isHowtoCat(c);
      html += '<div class="' + (howto ? 'group-howto' : 'group') + '">';
      html += '<h2>' + esc(c.name) + (howto ? ' <span class="badge">第二章撰寫指引</span>' : '') + '</h2><ul>';
      items.forEach(function (it) {
        var start = it.slug === 'what-is-oecm' ? ' <span class="badge calm start-here">新手從這裡開始</span>' : '';
        html += '<li><a href="#' + encodeURIComponent(it.slug) + '" data-slug="' + esc(it.slug) + '" title="' + esc(it.summary) + '">' +
          esc(titleOf(it.slug)) + start + '</a></li>';
      });
      html += '</ul></div>';
    });
    html += '<div class="minor"><h2>其他</h2><ul>' +
      '<li><a href="#sources" data-slug="sources">來源清單（S1～S' + Object.keys(state.sources).length + '）</a></li>' +
      (state.pages.log ? '<li><a href="#log" data-slug="log">操作紀錄（維護用）</a></li>' : '') +
      '</ul></div>';
    $('#toc').innerHTML = html;
  }

  function markToc(slug) {
    document.querySelectorAll('#toc a[data-slug]').forEach(function (a) {
      if (a.getAttribute('data-slug') === slug) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  /* ---------------- 畫面 ---------------- */
  function show(html, title) {
    closePopover();
    view.className = '';
    view.innerHTML = html;
    document.title = (title ? title + '｜' : '') + '共好 Wiki';
    afterRender();
  }

  function afterRender() {
    // 表格太寬時顯示滑動提示
    view.querySelectorAll('.table-wrap').forEach(function (w) {
      w.classList.toggle('is-scrollable', w.scrollWidth > w.clientWidth + 2);
    });
  }

  function fallbackButton() {
    if (SOURCE !== 'online' || !cfg.OFFER_BUNDLE_FALLBACK || !BUNDLE) return '';
    return '<p><a class="btn secondary" href="?source=bundle' + esc(location.hash) + '">改看網站內建版本' +
      (BUNDLE.builtAt ? '（' + esc(BUNDLE.builtAt) + ' 打包）' : '') + '</a></p>';
  }

  function errorBox(title, reasonHtml, slug) {
    var link = slug ? ghPage(slug) : ghFolder();
    return '<div class="error-box" role="alert"><h1>' + esc(title) + '</h1>' + reasonHtml +
      '<p>你可以直接到 GitHub 看原始內容：<br><a href="' + link + '" target="_blank" rel="noopener">' + esc(link) + '</a></p>' +
      fallbackButton() + '<p><a href="#">回 Wiki 首頁</a>　<a href="index.html">回網站首頁</a></p></div>';
  }

  // 整個 Wiki 讀不到時，若網址指定了某一頁（例如 #howto-2-1-site），GitHub 連結直接指向該頁
  function fatalSlug() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ''));
    return /^[a-z0-9][a-z0-9-]*$/i.test(h) ? h : null;
  }

  function renderFatal(err) {
    show(errorBox('Wiki 暫時讀不到',
      '<p>網站沒有成功讀到 Wiki 內容' + (SOURCE === 'online' ? '（目前設定是從 GitHub 線上讀取）' : '（目前設定是讀網站內建資料）') + '。</p>' +
      '<p>可能的原因：</p><ul>' +
      (SOURCE === 'online'
        ? '<li>網路沒有連上，或 GitHub 暫時連不到。</li><li>gonghao-wiki 的 GitHub repo 還沒公開、改了名字，或分支不是 ' + esc(BRANCH) + '。</li>'
        : '<li>網站資料夾裡少了 <code>data/wiki-bundle.js</code>，或檔案損壞。</li>') +
      '</ul><p class="muted">技術訊息：' + esc(err && err.message || err) + '</p>', fatalSlug()), '讀取失敗');
    $('#toc').innerHTML = '<p class="muted">目錄讀取失敗。</p>';
  }

  function renderWelcome() {
    var howtos = [];
    state.toc.forEach(function (c) { if (isHowtoCat(c)) howtos = c.items; });
    var html = '<div class="md welcome"><p class="crumb">Wiki</p><h1>Wiki 知識庫</h1>' +
      '<p>這裡用白話整理保育共生地的資料。每一句事實後面都有來源標記，例如 ' +
      (state.sources.S4 ? '<button type="button" class="cite" data-src="S4" aria-haspopup="dialog" aria-expanded="false" aria-label="來源 S4">S4</button>' : '[S4]') +
      '，點一下就能看到資料出自哪份文件。</p>' +
      '<div class="grid cols-3">' +
      '<div class="card"><h3>新手從這裡開始</h3><p>建議閱讀順序：</p><ol>' +
      ['what-is-oecm', 'protected-area-vs-oecm', 'certification-criteria', 'application-process'].filter(function (s) { return state.pages[s]; })
        .map(function (s) { return '<li><a class="wikilink" href="#' + s + '">' + esc(titleOf(s)) + '</a></li>'; }).join('') +
      '</ol></div>' +
      '<div class="card span-2"><h3>第二章撰寫指引 <span class="badge">5 頁</span></h3>' +
      '<p>經營計畫書第二章「場域環境說明」的每一節，各有一頁指引。</p><ul class="howto-links">' +
      howtos.map(function (it) { return '<li><a href="#' + it.slug + '"><strong>' + esc(titleOf(it.slug)) + '</strong><br><span class="muted">' + esc(it.summary) + '</span></a></li>'; }).join('') +
      '</ul></div></div>' +
      '<h2>全部目錄</h2>' +
      state.toc.map(function (c) {
        var items = c.items.filter(function (it) { return !HIDDEN_FROM_TOC[it.slug]; });
        if (!items.length) return '';
        return '<h3>' + esc(c.name) + '</h3><ul>' + items.map(function (it) {
          return '<li><a class="wikilink" href="#' + it.slug + '">' + esc(titleOf(it.slug)) + '</a>：' + esc(it.summary) + '</li>';
        }).join('') + '</ul>';
      }).join('') +
      '<p class="note">手機上，點最上方的「目錄與搜尋」可以打開目錄。來源標記的完整清單在 <a href="#sources">來源清單</a>。</p></div>';
    show(html, 'Wiki 知識庫');
    markToc('');
  }

  function pageMeta(slug, p) {
    var srcs = (p.meta.sources || '').match(/S\d+/g) || [];
    return '<p class="page-meta">' +
      (p.meta.updated ? '<span>Wiki 更新日期：' + esc(p.meta.updated) + '</span>' : '') +
      (srcs.length ? '<span>來源：' + srcs.join('、') + '</span>' : '') +
      '<a href="' + ghPage(slug) + '" target="_blank" rel="noopener">在 GitHub 看這頁原始檔</a></p>';
  }

  function sourcesBlock(p) {
    var ids = [];
    ((p.meta.sources || '').match(/S\d+/g) || []).concat(p.body.match(/S\d+(?=\])/g) || []).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    ids.sort(function (a, b) { return +a.slice(1) - +b.slice(1); });
    if (!ids.length) return '';
    return '<section class="page-sources" aria-label="本頁使用的來源"><h2>本頁使用的來源</h2><ul>' + ids.map(function (id) {
      var s = state.sources[id];
      return '<li><button type="button" class="cite" data-src="' + id + '" aria-haspopup="dialog" aria-expanded="false" aria-label="來源 ' + id + '">' + id + '</button> ' +
        (s ? esc(s.meta.title || '') + (s.meta.publisher ? '｜' + esc(s.meta.publisher) : '') : '（來源卡讀不到）') + '</li>';
    }).join('') + '</ul></section>';
  }

  function pager(slug) {
    var i = state.order.indexOf(slug);
    if (i < 0) return '';
    var prev = state.order[i - 1], next = state.order[i + 1];
    return '<nav class="pager" aria-label="上一頁與下一頁">' +
      (prev ? '<a href="#' + prev + '"><span class="dir">← 上一頁</span>' + esc(titleOf(prev)) + '</a>' : '<span></span>') +
      (next ? '<a class="next" href="#' + next + '"><span class="dir">下一頁 →</span>' + esc(titleOf(next)) + '</a>' : '<span></span>') +
      '</nav>';
  }

  function renderPage(slug) {
    var p = state.pages[slug];
    if (!p) {
      show(errorBox('找不到這一頁', '<p>Wiki 裡沒有名為「' + esc(slug) + '」的頁面。可能是網址打錯，或這一頁已經改名、刪除。</p>' +
        '<p>可以用左側（手機版在上方「目錄與搜尋」）的目錄或搜尋找找看。</p>', null), '找不到頁面');
      markToc(''); return;
    }
    if (!p.ok) {
      show(errorBox('這一頁暫時讀不到', '<p>「' + esc(slug) + '」這一頁沒有成功從 GitHub 讀到。可能是網路不穩、GitHub 暫時連不到，或這一頁已改名。</p>' +
        '<p class="muted">技術訊息：' + esc(p.error || '') + '</p>', slug), '讀取失敗');
      markToc(slug); return;
    }
    var cat = state.catOf[slug] || (slug === 'log' ? '維護' : '');
    var html = '<article class="md">' +
      '<p class="crumb"><a href="#">Wiki</a>' + (cat ? ' › ' + esc(cat) : '') + '</p>' +
      renderMarkdown(p.body).replace(/<\/h1>/, '</h1>' + pageMeta(slug, p)) +
      sourcesBlock(p) + pager(slug) + '</article>';
    show(html, p.title);
    markToc(slug);
  }

  function renderSourceList() {
    var ids = Object.keys(state.sources).sort(function (a, b) { return +a.slice(1) - +b.slice(1); });
    var html = '<div class="md"><p class="crumb"><a href="#">Wiki</a> › 來源</p><h1>來源清單</h1>' +
      '<p>Wiki 每一句事實後面的 [S1]、[S4] 等標記，對應下面的來源卡。來源卡是作者讀完原始文件後，用自己的話寫的重點。</p>' +
      (ids.length ? '<div class="table-wrap wide" tabindex="0" role="region" aria-label="來源清單"><table><thead><tr><th>編號</th><th>來源</th><th>發布單位</th><th>日期</th><th>類型</th></tr></thead><tbody>' +
        ids.map(function (id) {
          var m = state.sources[id].meta;
          return '<tr><td><a href="#source/' + id + '">' + id + '</a></td><td><a href="#source/' + id + '">' + esc(m.title || '') + '</a></td><td>' + esc(m.publisher || '') +
            '</td><td>' + esc(m.date || '') + '</td><td>' + esc(TYPE_LABEL[m.type] || m.type || '') + '</td></tr>';
        }).join('') + '</tbody></table></div><p class="scroll-hint muted">← 表格較寬，可以左右滑動看完整內容 →</p>'
        : '<p class="note warn">來源卡讀不到。可以到 GitHub 的 <a href="https://github.com/' + REPO + '/tree/' + BRANCH + '/raw" target="_blank" rel="noopener">raw 資料夾</a> 查看。</p>') +
      '</div>';
    show(html, '來源清單');
    markToc('sources');
  }

  function urlLine(label, u) {
    if (!u) return '';
    return '<p><strong>' + label + '：</strong>' + (Gonghao.isHttp(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u) + '</a>' : esc(u)) + '</p>';
  }

  function citingPages(id) {
    return state.order.concat(['open-questions']).filter(function (slug, i, arr) {
      var p = state.pages[slug];
      return arr.indexOf(slug) === i && p && p.ok && p.body.indexOf('[' + id + ']') >= 0;
    });
  }

  function renderSource(id) {
    var s = state.sources[id];
    if (!s) {
      show(errorBox('找不到來源 ' + id, '<p>來源卡讀不到，或沒有這個編號。</p>', null), '找不到來源');
      return;
    }
    var m = s.meta, users = citingPages(id);
    var html = '<article class="md"><p class="crumb"><a href="#">Wiki</a> › <a href="#sources">來源清單</a></p>' +
      '<h1>' + id + '｜' + esc(m.title || '') + '</h1>' +
      '<div class="card">' +
      (m.publisher ? '<p><strong>發布單位：</strong>' + esc(m.publisher) + '</p>' : '') +
      (m.date ? '<p><strong>日期：</strong>' + esc(m.date) + '</p>' : '') +
      (m.type ? '<p><strong>類型：</strong>' + esc(TYPE_LABEL[m.type] || m.type) + '</p>' : '') +
      urlLine('網址', m.url) + urlLine('其他網址', m.url_alt) +
      '<p><a href="' + GH_BASE + 'raw/' + encodeURIComponent(s.file) + '" target="_blank" rel="noopener">在 GitHub 看這張來源卡</a></p></div>' +
      renderMarkdown(s.body) +
      (users.length ? '<h2>哪些頁用到這個來源</h2><ul>' + users.map(function (slug) { return '<li><a class="wikilink" href="#' + slug + '">' + esc(titleOf(slug)) + '</a></li>'; }).join('') + '</ul>' : '') +
      '</article>';
    show(html, id + ' 來源卡');
    markToc('sources');
  }

  /* ---------------- 搜尋 ---------------- */
  function searchAll(q) {
    var terms = normalize(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    var docs = [];
    Object.keys(state.pages).forEach(function (slug) {
      var p = state.pages[slug];
      if (!p.ok || slug === 'index') return;
      docs.push({ kind: 'page', key: slug, title: p.title, text: plainText(p.body), where: state.catOf[slug] || (slug === 'log' ? '維護' : '') });
    });
    Object.keys(state.sources).forEach(function (id) {
      var s = state.sources[id];
      docs.push({ kind: 'source', key: id, title: id + '｜' + (s.meta.title || ''), text: plainText(s.body) + ' ' + (s.meta.publisher || ''), where: '來源卡' });
    });
    var res = [];
    docs.forEach(function (d) {
      var hay = normalize(d.title + ' ' + d.text), score = 0;
      for (var k = 0; k < terms.length; k++) {
        var n = hay.split(terms[k]).length - 1;
        if (!n) return;
        score += n + (normalize(d.title).indexOf(terms[k]) >= 0 ? 10 : 0);
      }
      if (d.kind === 'source' || d.key === 'log') score -= 5;
      var pos = normalize(d.text).indexOf(terms[0]);
      var start = Math.max(0, pos - 30);
      var snip = pos >= 0 ? (start > 0 ? '…' : '') + d.text.substr(start, 90).replace(/\s+/g, ' ') + '…' : d.text.substr(0, 80) + '…';
      res.push({ d: d, score: score, snip: snip });
    });
    return res.sort(function (a, b) { return b.score - a.score; });
  }

  function highlightHtml(text, q) {
    var html = esc(text);
    normalize(q).split(/\s+/).filter(Boolean).forEach(function (t) {
      var re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/臺/g, '[臺台]'), 'gi');
      html = html.replace(re, function (m) { return '<mark>' + m + '</mark>'; });
    });
    return html;
  }

  function renderSearch(q) {
    var res = searchAll(q);
    var html = '<div class="results"><p class="crumb"><a href="#">Wiki</a> › 搜尋</p><h1>搜尋「' + esc(q) + '」</h1>' +
      (res.length ? '<p>找到 ' + res.length + ' 個結果。</p><ol>' + res.map(function (r) {
        var href = r.d.kind === 'page' ? '#' + r.d.key : '#source/' + r.d.key;
        return '<li><a href="' + href + '" data-hl="' + esc(q) + '"><strong>' + highlightHtml(r.d.title, q) + '</strong></a>' +
          '<span class="where">' + esc(r.d.where) + '</span><span class="snip">' + highlightHtml(r.snip, q) + '</span></li>';
      }).join('') + '</ol>'
        : '<p>沒有找到相關內容。可以換個說法，例如用「面積」「照片」「威脅」等簡短關鍵字。</p><p class="note">Wiki 沒有的資料，本站不會自行補充。</p>') +
      '</div>';
    show(html, '搜尋：' + q);
    markToc('');
  }

  function applyHighlight(q) {
    if (!q) return;
    var root = view.querySelector('.md');
    if (!root) return;
    var terms = normalize(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return;
    var re = new RegExp('(' + terms.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/臺/g, '[臺台]'); }).join('|') + ')', 'gi');
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return n.parentNode.closest('button, .crumb, .page-meta') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) if (re.test(n.nodeValue)) nodes.push(n);
    nodes.forEach(function (node) {
      var span = document.createElement('span');
      span.innerHTML = esc(node.nodeValue).replace(re, '<mark>$1</mark>');
      node.parentNode.replaceChild(span, node);
    });
    var first = root.querySelector('mark');
    if (first) first.scrollIntoView({ block: 'center' });
  }

  /* ---------------- 來源小視窗 ---------------- */
  var pop = null, popBtn = null;
  function closePopover() {
    if (pop) { pop.remove(); pop = null; }
    if (popBtn) { popBtn.setAttribute('aria-expanded', 'false'); popBtn.focus({ preventScroll: true }); popBtn = null; }
  }
  function openPopover(btn) {
    var id = btn.getAttribute('data-src');
    if (popBtn === btn) { closePopover(); return; }
    closePopover();
    var s = state.sources[id];
    pop = document.createElement('div');
    pop.className = 'popover';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', '來源 ' + id);
    if (s) {
      var m = s.meta;
      pop.innerHTML = '<button type="button" class="close" aria-label="關閉">×</button>' +
        '<h3>' + id + '｜' + esc(m.title || '') + '</h3>' +
        (m.publisher ? '<p>' + esc(m.publisher) + '</p>' : '') +
        '<p>' + esc(m.date || '') + (m.type ? '｜' + esc(TYPE_LABEL[m.type] || m.type) : '') + '</p>' +
        (m.url ? (Gonghao.isHttp(m.url) ? '<p><a href="' + esc(m.url) + '" target="_blank" rel="noopener">開啟原始資料 ↗</a></p>' : '<p>網址：' + esc(m.url) + '</p>') : '') +
        (m.url_alt && Gonghao.isHttp(m.url_alt) ? '<p><a href="' + esc(m.url_alt) + '" target="_blank" rel="noopener">其他網址 ↗</a></p>' : '') +
        '<p><a href="#source/' + id + '">看這張來源卡的重點 →</a></p>';
    } else {
      pop.innerHTML = '<button type="button" class="close" aria-label="關閉">×</button><h3>來源 ' + id + '</h3>' +
        '<p>這張來源卡讀不到。</p><p><a href="https://github.com/' + REPO + '/tree/' + BRANCH + '/raw" target="_blank" rel="noopener">到 GitHub 的 raw 資料夾查看 ↗</a></p>';
    }
    document.body.appendChild(pop);
    var r = btn.getBoundingClientRect();
    var left = Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - pop.offsetWidth - 12);
    pop.style.left = Math.max(window.scrollX + 12, left) + 'px';
    pop.style.top = (window.scrollY + r.bottom + 8) + 'px';
    btn.setAttribute('aria-expanded', 'true');
    popBtn = btn;
    pop.querySelector('.close').addEventListener('click', closePopover);
    pop.addEventListener('click', function (e) { if (e.target.closest('a[href^="#"]')) { popBtn = null; closePopover(); } });
    var firstLink = pop.querySelector('a, .close');
    if (firstLink) firstLink.focus({ preventScroll: true });
  }

  /* ---------------- 路由 ---------------- */
  function route() {
    if (!state.loaded) return;
    if (state.fatal) { renderFatal(state.fatal); return; }
    var h = decodeURIComponent(location.hash.replace(/^#/, ''));
    var hl = pendingHighlight; pendingHighlight = '';
    if (!h || h === 'index') renderWelcome();
    else if (h === 'sources') renderSourceList();
    else if (/^source\/S\d+$/.test(h)) renderSource(h.split('/')[1]);
    else if (/^search\//.test(h)) { var q = h.slice(7); $('#search').value = q; renderSearch(q); return; }
    else renderPage(h);
    if (hl) applyHighlight(hl); else window.scrollTo(0, 0);
    closeSidebarOnMobile();
  }

  /* ---------------- 互動 ---------------- */
  var mq = window.matchMedia('(max-width: 860px)');
  var sidebar = $('#sidebar'), toggle = $('#sidebar-toggle');
  function setSidebar(open) {
    sidebar.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    $('#toggle-icon').textContent = open ? '▴' : '▾';
  }
  function closeSidebarOnMobile() { if (mq.matches) setSidebar(false); }
  toggle.addEventListener('click', function () { setSidebar(!sidebar.classList.contains('open')); });

  var timer = null;
  $('#search').addEventListener('input', function (e) {
    clearTimeout(timer);
    var q = e.target.value.trim();
    timer = setTimeout(function () {
      if (q) location.replace('#search/' + encodeURIComponent(q));
    }, 300);
  });
  $('#search-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = $('#search').value.trim();
    if (q) { location.hash = 'search/' + encodeURIComponent(q); closeSidebarOnMobile(); }
  });

  document.addEventListener('click', function (e) {
    var c = e.target.closest('.cite');
    if (c) { e.preventDefault(); openPopover(c); return; }
    if (pop && !e.target.closest('.popover')) closePopover();
    var hlLink = e.target.closest('a[data-hl]');
    if (hlLink) pendingHighlight = hlLink.getAttribute('data-hl');
    var home = e.target.closest('a[data-home]');
    if (home) { e.preventDefault(); history.pushState(null, '', location.pathname + location.search); route(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop) closePopover(); });
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', function () { afterRender(); });

  /* ---------------- 啟動 ---------------- */
  var dv = $('#data-version');
  (SOURCE === 'online' ? loadOnline() : loadBundle())
    .then(function () {
      buildOrder();
      renderToc();
      dv.innerHTML = SOURCE === 'online'
        ? 'Wiki 內容：從 GitHub（' + esc(REPO) + '）即時讀取。'
        : 'Wiki 內容：網站內建版本' + (BUNDLE && BUNDLE.builtAt ? '（' + esc(BUNDLE.builtAt) + ' 從 gonghao-wiki 打包）' : '') + '。';
    })
    .catch(function (err) { state.fatal = err || new Error('未知錯誤'); })
    .then(function () { state.loaded = true; route(); });
})();
