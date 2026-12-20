# 共好｜保育共生地申請輔助網站

純靜態 HTML／CSS／JavaScript，不需建置。雙擊 `index.html` 就能看；也能直接放上 GitHub Pages（repo：`wenyen0318/gonghao`，網址在 `/gonghao/` 子目錄，所以全站都用相對路徑）。

## 檔案

```
index.html          首頁（主視覺、介紹影片、小助手五步驟、三個入口）
wiki.html           Wiki 閱讀器（目錄、搜尋、來源標記、單頁連結 wiki.html#頁名）
cases.html          成功案例（縣市方塊圖、統計、案例卡片）
config.js           ★ 設定檔（影片、Colab 網址、Wiki 讀取來源）
assets/style.css    共用樣式（色票）
assets/common.js    共用小工具（讀設定、「準備中」按鈕）
assets/wiki.js      Markdown 轉頁面、目錄、搜尋、來源小視窗
assets/cases.js     成功案例頁
data/wiki-bundle.js Wiki 內建版本（由 tools/build_bundle.py 從 gonghao-wiki 自動產生，勿手改）
data/cases-data.js  成功案例資料（林保署公開網頁，2026-12-20 擷取）
tools/build_bundle.py  重新打包 Wiki
```

## 設定檔 `config.js` 說明

| 設定 | 預設值 | 作用 |
|---|---|---|
| `VIDEO_URL` | `""` | 首頁介紹影片的 YouTube 網址（`watch?v=`、`youtu.be/`、`shorts/` 都可）。空白時顯示「影片準備中」。 |
| `COLAB_URL` | `""` | 計畫書小助手的 Colab 網址。空白時所有小助手按鈕顯示「準備中」且不能點；填入後會在新分頁開啟。 |
| `WIKI_SOURCE` | `"bundle"` | `"bundle"`：讀內建 `data/wiki-bundle.js`（離線可用）。`"online"`：開啟時從 GitHub 讀最新 Markdown。 |
| `WIKI_REPO` | `"wenyen0318/gonghao-wiki"` | 線上讀取用的 repo（必須是公開 repo）。 |
| `WIKI_BRANCH` | `"main"` | 線上讀取用的分支。 |
| `OFFER_BUNDLE_FALLBACK` | `true` | 線上讀取失敗時，是否顯示「改看網站內建版本」按鈕。 |

測試小技巧：網址加 `?source=online` 或 `?source=bundle` 可暫時切換讀取來源，不用改設定檔。例如 `wiki.html?source=online#certification-criteria`。

線上模式讀的網址：`https://raw.githubusercontent.com/wenyen0318/gonghao-wiki/main/wiki/<頁名>.md`；來源卡清單用 GitHub API 列出 `raw/`，失敗時改用內建版本的檔名。

## Wiki 更新後

```bash
python3 tools/build_bundle.py            # 預設讀 ../gonghao-wiki
python3 tools/build_bundle.py /路徑/gonghao-wiki
```

只讀不寫 Wiki 檔案。若 Wiki 新增或改名頁面，`wiki/index.md` 有收錄就會自動出現在目錄。

## 成功案例資料

`data/cases-data.js` 是 2026-12-20 從林保署「保育共生地－認證場域」網頁逐頁抄錄（64 筆，每筆有官方場域頁連結）。官方更新後需要手動重抄。

「占全臺面積百分比」＝官方「整體認證面積」÷ 中華民國有效管轄土地面積 × 100%。分母取自行政院〈國情簡介－土地〉（資料來源：內政部，頁面日期 114/05/28）：36,197.3371 平方公里＝3,619,733.71 公頃。要換分母，改 `data/cases-data.js` 的 `denominator`；設成 `null` 時頁面會改成「暫不顯示」並說明原因。

---
學生課程作業，非官方網站，不代表林業及自然保育署的審查結果。
