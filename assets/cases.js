/* 成功案例頁：統計、縣市方塊圖、案例卡片。資料在 data/cases-data.js */
(function () {
  'use strict';
  var D = window.CASES_DATA;
  var $ = function (s) { return document.querySelector(s); };
  var NUM = ['', '一', '二', '三', '四', '五', '六', '七'];
  var NA = '<em class="na" title="林保署公開頁面沒有這項資料">官方未公開</em>';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ext(url, text) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + text + ' ↗</a>'; }

  // 資料讀不到：保留頁面，寫明「資料待補」
  if (!D || !D.sites || !D.sites.length) {
    var msg = '<div class="error-box" role="alert"><h1>資料待補</h1><p>這一頁的案例資料檔（data/cases-data.js）讀不到，所以暫時不顯示任何數字或案例。</p>' +
      '<p>請直接查看林保署的官方頁面：' + ext('https://www.forest.gov.tw/0010457', '保育共生地－認證場域') + '</p></div>';
    $('#stats').innerHTML = msg;
    ['#tilemap', '#why', '#cases', '#filters'].forEach(function (s) { var el = $(s); if (el) el.closest('section') ? el.closest('section').remove() : el.remove(); });
    return;
  }

  var sites = D.sites;
  var counts = {};
  sites.forEach(function (s) { counts[s.county] = (counts[s.county] || 0) + 1; });
  var nCert = sites.filter(function (s) { return s.level === '保育共生地'; }).length;
  var nCand = sites.filter(function (s) { return s.level === '候選保育共生地'; }).length;
  var matchesOfficial = D.official && nCert === D.official.certified && nCand === D.official.candidate;

  /* ---------- 統計 ---------- */
  var pct;
  var den = D.denominator;
  var areaNum = D.official ? parseFloat(String(D.official.totalAreaHa).replace(/,/g, '')) : NaN;
  if (den && den.valueHa > 0 && !isNaN(areaNum)) {
    var v = areaNum / den.valueHa * 100;
    pct = '<div class="card stat"><span class="lbl">占全臺面積（約）</span><span class="num">' + v.toFixed(2) + '<span class="unit"> %</span></span>' +
      '<span class="formula">算式：' + esc(D.official.totalAreaHa) + ' 公頃 ÷ ' + den.valueHa.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' 公頃 × 100% ≈ ' + v.toFixed(4) + '%</span>' +
      '<details class="src"><summary>分子、分母從哪裡來？</summary>分子：林保署認證場域頁的「整體認證面積」。<br>分母：' + esc(den.label || '') + ' ' + esc(den.originalText || '') + '（1 平方公里＝100 公頃），出自 ' +
      (den.url ? ext(den.url, esc(den.source || '來源')) : esc(den.source || '')) + (den.date ? '（' + esc(den.date) + '）' : '') + '。' +
      (den.note ? '<br>' + esc(den.note).replace('S6', '<a href="wiki.html#source/S6">S6</a>') : '') +
      '<br>對照：林保署 115 年 3 月 25 日簡報寫首批 2,916 公頃「約占臺灣總面積 0.08%」（<a href="wiki.html#source/S6">S6</a>）。</details></div>';
  } else {
    pct = '<div class="card stat na"><span class="lbl">占全臺面積</span><span class="num">暫不顯示</span>' +
      '<span class="src">要算百分比，需要「全臺面積」的官方數字當分母（例如內政部的土地面積統計）。本站還沒有取得可以引用的分母，所以不自行計算。<br>' +
      '另外，林保署 115 年 3 月 25 日記者會簡報曾說首批 2,916 公頃「約占臺灣總面積 0.08%」，但簡報沒有寫分母，面積也和目前公告的 2,908 公頃不同，因此這裡不沿用。（見 Wiki 來源 <a href="wiki.html#source/S6">S6</a>）</span></div>';
  }

  $('#stats').innerHTML = '<div class="stats">' +
    '<div class="card stat"><span class="lbl">認證場域</span><span class="num">' + (nCert + nCand) + '<span class="unit"> 處</span></span>' +
    '<span>保育共生地 ' + nCert + ' 處、候選保育共生地 ' + nCand + ' 處</span>' +
    '<span class="src">資料日期：林保署〈' + esc(D.pdf.title) + '〉，' + esc(D.pdf.updated) + '；網頁於 ' + esc(D.fetchedAt) + ' 擷取。' +
    (matchesOfficial ? '與官方總覽頁寫的 ' + D.official.certified + ' 處＋' + D.official.candidate + ' 處一致。' : '<strong>注意：和官方總覽頁的數字不一致，請以官方為準。</strong>') +
    '<br>' + ext(D.listUrl, '官方認證場域頁') + '　' + ext(D.pdf.url, '官方彙整表 PDF') + '</span></div>' +
    '<div class="card stat"><span class="lbl">認證面積合計</span><span class="num">' + esc(D.official.totalAreaHa) + '<span class="unit"> 公頃</span></span>' +
    '<span>官方總覽頁寫的「整體認證面積」。本站沒有自行加總。</span>' +
    '<span class="src">來源：' + ext(D.official.url, '林保署認證場域頁') + '（' + esc(D.fetchedAt) + ' 擷取；官方頁沒有標示這段文字的日期）</span></div>' +
    pct + '</div>';

  /* ---------- 為什麼數字不一樣 ---------- */
  $('#why').innerHTML = '<div class="card"><h2 style="font-size:20px;margin-top:0">為什麼不同時間的數字不一樣？</h2>' +
    '<p style="margin-top:0">官方在不同時間公布的件數和面積略有不同：</p>' +
    '<div class="table-wrap"><table><thead><tr><th>時間與出處</th><th>件數</th><th>面積</th></tr></thead><tbody>' +
    '<tr><td>115 年 3 月 25 日 記者會（<a href="wiki.html#source/S6">S6</a>）</td><td>65 案：保育共生地 62、候選 3</td><td>2,916 公頃</td></tr>' +
    '<tr><td>115 年 7 月 27 日 新聞報導（<a href="wiki.html#source/S7">S7</a>）</td><td>61 處、候選 3 處</td><td>逾 2,900 公頃</td></tr>' +
    '<tr><td>林保署認證場域頁（' + esc(D.fetchedAt) + ' 擷取）</td><td>' + D.official.certified + ' 處、候選 ' + D.official.candidate + ' 處</td><td>' + esc(D.official.totalAreaHa) + ' 公頃</td></tr>' +
    '</tbody></table></div>' +
    '<p class="muted">官方沒有說明差異的原因。Wiki 已把這件事登記為待查證：<a href="wiki.html#open-questions">待查證與來源矛盾</a>。本頁件數以官方目前公開的列表為準。</p></div>';

  /* ---------- 縣市方塊圖 ---------- */
  // [縣市, 欄, 列, 跨幾列, 是否離島]（0 起算；6 欄 × 9 列）
  var TILES = [
    ['連江縣', 0, 0, 1, 1], ['臺北市', 4, 0, 1], ['基隆市', 5, 0, 1],
    ['桃園市', 3, 1, 1], ['新北市', 4, 1, 1],
    ['金門縣', 0, 2, 1, 1], ['新竹市', 2, 2, 1], ['新竹縣', 3, 2, 1], ['宜蘭縣', 4, 2, 1],
    ['苗栗縣', 2, 3, 1], ['臺中市', 3, 3, 1], ['花蓮縣', 4, 3, 3],
    ['彰化縣', 2, 4, 1], ['南投縣', 3, 4, 2],
    ['澎湖縣', 0, 5, 1, 1], ['雲林縣', 2, 5, 1],
    ['嘉義市', 1, 6, 1], ['嘉義縣', 2, 6, 1], ['高雄市', 3, 6, 2], ['臺東縣', 4, 6, 2],
    ['臺南市', 2, 7, 1],
    ['屏東縣', 3, 8, 1]
  ];
  function level(n) { return n === 0 ? 'zero' : n <= 2 ? 'l1' : n <= 4 ? 'l2' : n <= 8 ? 'l3' : 'l4'; }
  var tm = $('#tilemap');
  tm.innerHTML = TILES.map(function (t) {
    var n = counts[t[0]] || 0;
    var style = 'grid-column:' + (t[1] + 1) + ';grid-row:' + (t[2] + 1) + ' / span ' + t[3];
    var label = t[0] + '，' + n + ' 處' + (n ? '，按下只看這個縣市' : '');
    return '<button type="button" class="tile ' + level(n) + (t[4] ? ' island' : '') + '" style="' + style + '" data-county="' + t[0] + '"' +
      (n ? ' aria-pressed="false"' : ' disabled') + ' aria-label="' + label + '"><span>' + (/^(新竹|嘉義)/.test(t[0]) ? t[0] : t[0].replace(/[縣市]$/, '')) + '</span><b>' + n + '</b></button>';
  }).join('');
  // 資料裡若有方塊圖沒列到的縣市，也要能篩選
  var known = TILES.map(function (t) { return t[0]; });
  var countyList = known.filter(function (c) { return counts[c]; }).concat(Object.keys(counts).filter(function (c) { return known.indexOf(c) < 0; }));

  /* ---------- 篩選 ---------- */
  var fCounty = $('#f-county'), fLevel = $('#f-level'), fValue = $('#f-value'), fQ = $('#f-q');
  fCounty.innerHTML += countyList.map(function (c) { return '<option value="' + c + '">' + c + '（' + counts[c] + '）</option>'; }).join('');
  fValue.innerHTML += [1, 2, 3, 4, 5, 6, 7].map(function (n) {
    return '<option value="' + n + '">價值' + NUM[n] + '：' + esc(D.valueLabels[n]).slice(0, 14) + '…</option>';
  }).join('');

  function render() {
    var c = fCounty.value, l = fLevel.value, v = +fValue.value, q = fQ.value.trim().replace(/台/g, '臺');
    var list = sites.filter(function (s) {
      if (c && s.county !== c) return false;
      if (l && s.level !== l) return false;
      if (v && !(s.values && s.values.indexOf(v) >= 0)) return false;
      if (q && (s.name + s.district).replace(/台/g, '臺').indexOf(q) < 0) return false;
      return true;
    });
    tm.querySelectorAll('.tile[aria-pressed]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-county') === c ? 'true' : 'false'); });
    $('#count').textContent = '顯示 ' + list.length + ' 處' + (list.length !== sites.length ? '（共 ' + sites.length + ' 處）' : '');
    $('#cases').innerHTML = list.length ? list.map(card).join('') : '<p>沒有符合條件的場域。</p>';
  }

  function card(s) {
    var vals = s.values && s.values.length
      ? '<ul class="vals">' + s.values.map(function (n) {
        var text = (s.valueText && s.valueText[n]) || D.valueLabels[n];
        return '<li>價值' + NUM[n] + '：' + esc(text) + '</li>';
      }).join('') + '</ul>'
      : NA;
    return '<article class="card case">' +
      '<h3>' + esc(s.name) + '</h3>' +
      '<div><span class="badge' + (s.level === '保育共生地' ? ' calm' : '') + '">' + esc(s.level) + '</span></div>' +
      '<dl>' +
      '<dt>縣市</dt><dd>' + esc(s.county) + (s.district && s.district !== s.county ? '（' + esc(s.district) + '）' : '') + '</dd>' +
      '<dt>面積</dt><dd>' + (s.area ? esc(s.area) : NA) + '</dd>' +
      '<dt>生物多樣性價值</dt><dd>' + vals + '</dd>' +
      '<dt>棲地類型</dt><dd>' + (s.habitat ? esc(s.habitat) : NA) + '</dd>' +
      '<dt>認證字號</dt><dd>' + (s.no ? esc(s.no) + (s.year ? '（' + esc(s.year) + '）' : '') : NA) + '</dd>' +
      '</dl>' +
      '<p class="links">' + ext(s.url, '官方場域頁（來源）') + (D.countyPages[s.county] ? ext(D.countyPages[s.county], esc(s.county) + '列表') : '') + '</p>' +
      '</article>';
  }

  tm.addEventListener('click', function (e) {
    var b = e.target.closest('.tile[aria-pressed]');
    if (!b) return;
    var c = b.getAttribute('data-county');
    fCounty.value = fCounty.value === c ? '' : c;
    render();
    if (fCounty.value && window.matchMedia('(max-width: 860px)').matches) $('#list-h').scrollIntoView({ behavior: 'smooth' });
  });
  [fCounty, fLevel, fValue].forEach(function (el) { el.addEventListener('change', render); });
  fQ.addEventListener('input', render);
  $('#f-reset').addEventListener('click', function () { fCounty.value = ''; fLevel.value = ''; fValue.value = ''; fQ.value = ''; render(); });
  render();
})();
