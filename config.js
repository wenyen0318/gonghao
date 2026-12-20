/* ===== 共好網站設定檔 =====
 * 只要改這個檔案，不用動其他程式。改完存檔、重新整理網頁即可。
 * 字串請保留英文雙引號 " "。
 */
window.GONGHAO_CONFIG = {
  /* 首頁 3 分鐘介紹影片的 YouTube 網址。
   * 可貼 https://www.youtube.com/watch?v=xxxx 或 https://youtu.be/xxxx。
   * 留空 "" 時，首頁顯示「影片準備中」。 */
  VIDEO_URL: "https://youtu.be/OWIOpRJszrY",

  /* 計畫書小助手（Google Colab）的網址。留空 "" 時，按鈕顯示「準備中」且不能點。 */
  COLAB_URL: "https://colab.research.google.com/drive/1Z4wE--F3x8u3ImyF7WHfNPFWxNF0iWlr?usp=sharing",

  /* Wiki 內容從哪裡讀：
   *   "bundle" ＝ 讀網站內建的 data/wiki-bundle.js（預設；雙擊 index.html 就能看，不需網路）
   *   "online" ＝ 開啟時從 GitHub 的 gonghao-wiki 讀最新 Markdown（需要網路，repo 必須是公開的）
   * 測試用：在網址後面加 ?source=online 或 ?source=bundle 可暫時切換，不用改這裡。 */
  WIKI_SOURCE: "bundle",

  /* 線上讀取時用的 GitHub repo 與分支 */
  WIKI_REPO: "wenyen0318/gonghao-wiki",
  WIKI_BRANCH: "main",

  /* 線上讀取失敗時，是否提供「改看網站內建版本」的按鈕（true / false） */
  OFFER_BUNDLE_FALLBACK: true
};
