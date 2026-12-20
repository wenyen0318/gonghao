/* 共好網站共用小工具：讀設定檔、處理「準備中」按鈕 */
(function () {
  var cfg = window.GONGHAO_CONFIG || {};

  function youtubeId(url) {
    if (!url) return '';
    var m = String(url).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }

  function isHttp(u) { return /^https?:\/\//i.test(String(u || '').trim()); }

  // 小助手（Colab）按鈕：有網址就開新分頁，沒有就顯示「準備中」且不可點
  function setupColab() {
    var url = (cfg.COLAB_URL || '').trim();
    var ready = isHttp(url);
    document.querySelectorAll('[data-colab]').forEach(function (a) {
      if (ready) {
        a.href = url; a.target = '_blank'; a.rel = 'noopener';
        a.removeAttribute('aria-disabled');
      } else {
        a.setAttribute('aria-disabled', 'true');
        a.removeAttribute('href');
        a.setAttribute('role', 'link');
        if (!a.querySelector('.badge')) a.insertAdjacentHTML('beforeend', ' <span class="badge">準備中</span>');
      }
    });
    document.querySelectorAll('[data-colab-badge]').forEach(function (b) { b.hidden = ready; });
    document.querySelectorAll('[data-colab-note]').forEach(function (n) {
      n.textContent = ready ? '（會在新分頁開啟 Google Colab）' : '小助手還在製作中，完成後這個按鈕就能使用。';
    });
  }

  window.Gonghao = { config: cfg, youtubeId: youtubeId, isHttp: isHttp };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupColab); else setupColab();
})();
