/* 成功案例資料（cases.html 使用）
 * 來源：農業部林業及自然保育署「保育共生地－認證場域」公開網頁
 *   總覽頁   https://www.forest.gov.tw/0010457
 *   各縣市頁與各場域頁（每筆 url 欄位）
 *   彙整表 PDF（115 年 5 月 28 日更新） https://www.forest.gov.tw/file/203621
 * 擷取日期：2026-12-20（由本站作者以瀏覽器逐頁讀取，欄位文字照官方頁面抄錄，未改寫、未推算）
 * 規則：
 *   - 官方頁面沒有的欄位一律留 null，網頁會顯示「官方未公開」。
 *   - 「棲地類型」官方各場域頁沒有這個欄位 → 全部 null。
 *   - 地圖只到縣市，不放座標。
 *   - 百分比的分母取自行政院〈國情簡介－土地〉（資料來源：內政部），2026-12-20 擷取；換算公頃只做 ×100。
 */
window.CASES_DATA = {
  fetchedAt: "2026-12-20",
  listUrl: "https://www.forest.gov.tw/0010457",
  pdf: {
    title: "保育共生地認證場域彙整表（115年5月28日更新）",
    url: "https://www.forest.gov.tw/file/203621",
    updated: "115 年 5 月 28 日（2026-05-28）"
  },
  /* 總覽頁開頭文字中的官方數字（照抄，不是本站計算） */
  official: {
    certified: 61,
    candidate: 3,
    totalAreaHa: "2,908",
    text: "我國現有61處場域通過認證為「保育共生地」，另有3處獲認證為「候選保育共生地」，整體認證面積達2,908公頃。",
    url: "https://www.forest.gov.tw/0010457"
  },
  /* 占全臺面積百分比的分母。取得官方數字後填入，例如：
   * { label: "臺灣地區土地面積", valueHa: 0, source: "內政部統計處○○表", url: "https://...", date: "○○年底" }
   * 填好後 cases.html 會自動顯示「2,908 ÷ 分母 × 100%」的算式與結果。 */
  denominator: {
    label: "中華民國有效管轄土地面積",
    originalText: "3萬6,197.3371平方公里",
    valueHa: 3619733.71,          /* 36,197.3371 平方公里 × 100 = 3,619,733.71 公頃（1 平方公里 = 100 公頃） */
    source: "行政院〈國情簡介－土地〉（資料來源：內政部）",
    url: "https://www.ey.gov.tw/state/4447F4A951A1EC45/094b1d53-de8d-4393-bde6-ab092969cce4",
    date: "頁面日期 114/05/28；2026-12-20 擷取",
    note: "分母包含臺灣本島、澎湖、金門、馬祖、東沙、南沙等全部有效管轄土地；分子是官方寫的「整體認證面積」，其中也包含水域（首批陸域 80.4%、水域 19.6%，見 Wiki 來源 S6），所以這個百分比只是粗略比較。"
  },
  /* 縣市列表頁（官方依縣市分類的頁面） */
  countyPages: {
    "臺北市": "https://www.forest.gov.tw/0010503", "新北市": "https://www.forest.gov.tw/0010459",
    "桃園市": "https://www.forest.gov.tw/0010504", "臺中市": "https://www.forest.gov.tw/0010481",
    "臺南市": "https://www.forest.gov.tw/0010482", "高雄市": "https://www.forest.gov.tw/0010483",
    "新竹縣": "https://www.forest.gov.tw/0010484", "苗栗縣": "https://www.forest.gov.tw/0010485",
    "南投縣": "https://www.forest.gov.tw/0010486", "雲林縣": "https://www.forest.gov.tw/0010487",
    "嘉義縣": "https://www.forest.gov.tw/0010488", "屏東縣": "https://www.forest.gov.tw/0010489",
    "宜蘭縣": "https://www.forest.gov.tw/0010495", "花蓮縣": "https://www.forest.gov.tw/0010490",
    "臺東縣": "https://www.forest.gov.tw/0010491", "基隆市": "https://www.forest.gov.tw/0010492"
  },
  /* 官方場域頁「生物多樣性價值」欄最常見的寫法（價值編號 → 名稱） */
  valueLabels: {
    1: "瀕危動植物之現存、潛在棲息及生長範圍或其復育場域",
    2: "依賴特殊環境之物種或狹域分布物種之現存、潛在棲息及生長範圍",
    3: "物種生活史之關鍵棲地",
    4: "特殊或完整之天然棲地或生態系",
    5: "具生態連結或緩衝功能之區域",
    6: "具生物多樣性保育功能之文化生活地景",
    7: "經政府機關認可具生物多樣性保育功能之區域"
  },
  /* 欄位：county 縣市｜name 場域名稱｜url 官方場域頁｜level 認證分級｜year 認證年度｜no 認證字號
   *       district 行政區｜area 認證面積（照抄）｜values 生物多樣性價值編號（null = 官方頁沒有這一欄）
   *       valueText 官方頁的價值名稱和常見寫法不同時，照抄官方頁｜habitat 棲地類型（官方未公開 → null） */
  sites: [
    { county: "臺北市", name: "臺北市北投區洲美農業區五分港溪", url: "https://www.forest.gov.tw/0010520", level: "保育共生地", year: "114年", no: "114-1-039", district: "臺北市北投區", area: "6.53 公頃（水域面積占 6.5 公頃）", values: [1, 2, 5], habitat: null },
    { county: "臺北市", name: "三重世貿公園", url: "https://www.forest.gov.tw/0010525", level: "保育共生地", year: "114年", no: "114-1-055", district: "臺北市南港區", area: "1.2038 公頃（水域面積占 0.02 公頃）", values: [1], habitat: null },
    { county: "臺北市", name: "國3甲富陽棲地復育區", url: "https://www.forest.gov.tw/0010530", level: "保育共生地", year: "114年", no: "114-1-052", district: "臺北市大安區", area: "4.64 公頃", values: [5], habitat: null },
    { county: "臺北市", name: "國立政治大學", url: "https://www.forest.gov.tw/0010535", level: "保育共生地", year: "114年", no: "114-1-048", district: "臺北市文山區", area: "51.78 公頃", values: [1, 5, 6], habitat: null },
    { county: "臺北市", name: "社子島濕地", url: "https://www.forest.gov.tw/0010560", level: "保育共生地", year: "114年", no: "114-1-024", district: "臺北市士林區", area: "9.02 公頃（水域面積占 3 公頃）", values: [1, 2, 3, 5], habitat: null },
    { county: "新北市", name: "阿里磅生態休閒農場", url: "https://www.forest.gov.tw/0010461", level: "保育共生地", year: "114年", no: "114-1-051", district: "新北市石門區", area: "7.8313 公頃（水域面積占 1.3 公頃）", values: [1, 2, 3, 4, 5, 7],
      valueText: { 1: "瀕危物種棲息及生長範圍或復育場域", 2: "依賴獨特環境之物種棲息及生長範圍", 3: "物種生活史關鍵棲地", 4: "特殊或完整天然棲地或生態系", 5: "具生態連結或緩衝功能", 7: "經政府機關認可具保育功能" }, habitat: null },
    { county: "新北市", name: "貢寮和禾水梯田P區、S區", url: "https://www.forest.gov.tw/0010513", level: "保育共生地", year: "114年", no: "114-1-062", district: "新北市貢寮區", area: "1.36 公頃（水域面積占 0.45 公頃）", values: [1, 2, 3, 5, 6, 7], habitat: null },
    { county: "新北市", name: "山貓森林土庫岳園區", url: "https://www.forest.gov.tw/0010545", level: "保育共生地", year: "114年", no: "114-1-054", district: "新北市深坑區", area: "1.6105 公頃", values: [1, 4, 5], habitat: null },
    { county: "桃園市", name: "桃園煉油廠", url: "https://www.forest.gov.tw/0010538", level: "保育共生地", year: "114年", no: "114-1-034", district: "桃園市龜山區", area: "200 公頃", values: [1, 5], habitat: null },
    { county: "桃園市", name: "和平森林公園生態池", url: "https://www.forest.gov.tw/0010554", level: "候選保育共生地", year: "114年", no: "114-2-002", district: "桃園市楊梅區", area: "0.62071 公頃", values: null, habitat: null },
    { county: "桃園市", name: "春燕生態農園", url: "https://www.forest.gov.tw/0010506", level: "候選保育共生地", year: "114年", no: "114-2-003", district: "桃園市中壢區", area: "0.4 公頃（水域面積占 0.15 公頃）", values: null, habitat: null },
    { county: "臺中市", name: "食柑農場", url: "https://www.forest.gov.tw/0010507", level: "保育共生地", year: "114年", no: "114-1-028", district: "臺中市東勢區", area: "1.0498 公頃", values: [1, 5, 7], habitat: null },
    { county: "臺中市", name: "二呆農園", url: "https://www.forest.gov.tw/0010508", level: "保育共生地", year: "114年", no: "114-1-025", district: "臺中市東勢區", area: "0.3965 公頃（水域面積占 0.02 公頃）", values: [1, 5, 7], habitat: null },
    { county: "臺中市", name: "大甲溪發電廠馬鞍壩區域", url: "https://www.forest.gov.tw/0010519", level: "保育共生地", year: "114年", no: "114-1-004", district: "臺中市和平區", area: "28.7 公頃", values: [2, 3, 5], habitat: null },
    { county: "臺中市", name: "台積電晶圓15A廠綠帶空間", url: "https://www.forest.gov.tw/0010526", level: "保育共生地", year: "114年", no: "114-1-029", district: "臺中市大雅區", area: "5.29 公頃（水域面積占 0.3 公頃）", values: [1, 3, 5], habitat: null },
    { county: "臺中市", name: "臺中科學園區", url: "https://www.forest.gov.tw/0010532", level: "保育共生地", year: "114年", no: "114-1-033", district: "臺中市西屯區", area: "80.4 公頃", values: [1, 2, 3, 5], habitat: null },
    { county: "臺中市", name: "東海大學教師宿舍區保育共生地", url: "https://www.forest.gov.tw/0010533", level: "保育共生地", year: "114年", no: "114-1-009", district: "臺中市西屯區", area: "3.04 公頃", values: [5], habitat: null },
    { county: "臺中市", name: "四角林咖啡莊園休閒農場", url: "https://www.forest.gov.tw/0010542", level: "保育共生地", year: "114年", no: "114-1-043", district: "臺中市東勢區", area: "47 公頃", values: [1, 3, 5], habitat: null },
    { county: "臺中市", name: "花果山下", url: "https://www.forest.gov.tw/0010546", level: "保育共生地", year: "114年", no: "114-1-030", district: "臺中市東勢區", area: "0.636601 公頃", values: [1, 5, 7], habitat: null },
    { county: "臺中市", name: "筏子溪（市政路至王田圳）", url: "https://www.forest.gov.tw/0010562", level: "保育共生地", year: "114年", no: "114-1-026", district: "臺中市", area: "84.3 公頃", values: [1, 4, 5], habitat: null },
    { county: "臺南市", name: "國道3號東山服務區東側土地友善生態園區", url: "https://www.forest.gov.tw/0010522", level: "保育共生地", year: "114年", no: "114-1-035", district: "臺南市東山區", area: "8.48 公頃（水域面積占 0.77 公頃）", values: [1, 2, 3, 5], habitat: null },
    { county: "臺南市", name: "臺南七股南鹽鹽田濕地", url: "https://www.forest.gov.tw/0010557", level: "保育共生地", year: "114年", no: "114-1-006", district: "臺南市七股區", area: "134 公頃（水域面積占 134 公頃）", values: [1, 3, 4, 5, 7], habitat: null },
    { county: "臺南市", name: "臺南將軍區口寮段及山仔腳段國有鹽灘地", url: "https://www.forest.gov.tw/0010558", level: "保育共生地", year: "114年", no: "114-1-042", district: "臺南市將軍區", area: "198.6983 公頃（水域面積占 100.5424 公頃）", values: [1, 3, 5], habitat: null },
    { county: "高雄市", name: "美濃湖水雉復育棲地", url: "https://www.forest.gov.tw/0010559", level: "保育共生地", year: "114年", no: "114-1-017", district: "高雄市美濃區", area: "0.8 公頃（水域面積占 0.6 公頃）", values: [1, 2, 3, 5, 6, 7], habitat: null },
    { county: "高雄市", name: "多多鳥濕地學校", url: "https://www.forest.gov.tw/0010561", level: "候選保育共生地", year: "114年", no: "114-2-001", district: "高雄市六龜區", area: "0.15 公頃", values: null, habitat: null },
    { county: "高雄市", name: "南方金鑽-十八羅漢山服務區", url: "https://www.forest.gov.tw/0010567", level: "保育共生地", year: "114年", no: "114-1-047", district: "高雄市六龜區", area: "0.84046 公頃", values: [5], habitat: null },
    { county: "新竹縣", name: "中央大貝山礦泉水有限公司", url: "https://www.forest.gov.tw/0010515", level: "保育共生地", year: "114年", no: "114-1-059", district: "新竹縣橫山鄉", area: "0.47 公頃", values: [5], habitat: null },
    { county: "新竹縣", name: "六福淺山農場", url: "https://www.forest.gov.tw/0010497", level: "保育共生地", year: "114年", no: "114-1-027", district: "新竹縣關西鎮", area: "5.23 公頃（水域佔 0.2 公頃）", values: [5], habitat: null },
    { county: "新竹縣", name: "田寮坡", url: "https://www.forest.gov.tw/0010543", level: "保育共生地", year: "114年", no: "114-1-031", district: "新竹縣橫山鄉", area: "8.24912 公頃", values: [1, 2, 3, 5], habitat: null },
    { county: "新竹縣", name: "竹塹國道護甲保育共生地", url: "https://www.forest.gov.tw/0010551", level: "保育共生地", year: "114年", no: "114-1-057", district: "新竹縣關西鎮", area: "16.7867 公頃", values: [1, 3], habitat: null },
    { county: "新竹縣", name: "荒野四號地", url: "https://www.forest.gov.tw/0010565", level: "保育共生地", year: "114年", no: "114-1-032", district: "新竹縣橫山鄉", area: "1.00809 公頃", values: [1, 7], habitat: null },
    { county: "新竹縣", name: "環境保護公益信託自然谷環境信託基地及鄰地", url: "https://www.forest.gov.tw/0010541", level: "保育共生地", year: "114年", no: "114-1-045", district: "新竹縣芎林鄉", area: "1.8583 公頃", values: [1, 3, 5], habitat: null },
    { county: "苗栗縣", name: "明德保育共生地", url: "https://www.forest.gov.tw/0010514", level: "保育共生地", year: "114年", no: "114-1-041", district: "苗栗縣頭屋鄉", area: "0.3359 公頃", values: [1, 5], habitat: null },
    { county: "苗栗縣", name: "田鱉米農場", url: "https://www.forest.gov.tw/0010496", level: "保育共生地", year: "114年", no: "114-1-005", district: "苗栗縣通霄鎮", area: "1.7184 公頃", values: [1, 2, 3, 5, 6, 7], habitat: null },
    { county: "苗栗縣", name: "山貓森林枋寮坑園區", url: "https://www.forest.gov.tw/0010547", level: "保育共生地", year: "114年", no: "114-1-056", district: "苗栗縣頭屋鄉", area: "3.6589 公頃", values: [1], habitat: null },
    { county: "苗栗縣", name: "三貓田生態友善基地", url: "https://www.forest.gov.tw/0010501", level: "保育共生地", year: "114年", no: "114-1-001", district: "苗栗縣通霄鎮", area: "1.1203 公頃（水域面積占 0.072 公頃）", values: [1, 2, 3, 4, 5, 6, 7], habitat: null },
    { county: "苗栗縣", name: "三義基維股電信基地", url: "https://www.forest.gov.tw/0010537", level: "保育共生地", year: "114年", no: "114-1-049", district: "苗栗縣三義鄉", area: "1.4395 公頃", values: [1, 2, 4, 5], habitat: null },
    { county: "南投縣", name: "山水裡天然愛玉園區", url: "https://www.forest.gov.tw/0010510", level: "保育共生地", year: "114年", no: "114-1-061", district: "南投縣集集鎮", area: "0.3306 公頃（水域面積占 0.02 公頃）", values: [2, 3, 7], habitat: null },
    { county: "南投縣", name: "菩茗有機", url: "https://www.forest.gov.tw/0010511", level: "保育共生地", year: "114年", no: "114-1-021", district: "南投縣竹山鎮", area: "3.6301 公頃", values: [5, 6, 7], habitat: null },
    { county: "南投縣", name: "金碧果園", url: "https://www.forest.gov.tw/0010512", level: "保育共生地", year: "114年", no: "114-1-007", district: "南投縣中寮鄉", area: "4.5 公頃", values: [1, 3, 5, 7], habitat: null },
    { county: "南投縣", name: "正美茶棧", url: "https://www.forest.gov.tw/0010517", level: "保育共生地", year: "114年", no: "114-1-008", district: "南投縣魚池鄉", area: "0.105 公頃", values: [5], habitat: null },
    { county: "南投縣", name: "紙教堂新故鄉見學園區", url: "https://www.forest.gov.tw/0010527", level: "保育共生地", year: "114年", no: "114-1-058", district: "南投縣埔里鎮", area: "0.76 公頃（水域面積占 0.3 公頃）", values: [1, 6], habitat: null },
    { county: "南投縣", name: "生態教育園區", url: "https://www.forest.gov.tw/0010531", level: "保育共生地", year: "114年", no: "114-1-011", district: "南投縣集集鎮", area: "3.85 公頃（水域面積占 0.65 公頃）", values: [1, 3, 5], habitat: null },
    { county: "南投縣", name: "萬大發電廠", url: "https://www.forest.gov.tw/0010539", level: "保育共生地", year: "114年", no: "114-1-050", district: "南投縣仁愛鄉", area: "6.459 公頃", values: [1, 2, 3, 5, 7], habitat: null },
    { county: "南投縣", name: "明知山有虎環境保護公益信託", url: "https://www.forest.gov.tw/0010550", level: "保育共生地", year: "114年", no: "114-1-040", district: "南投縣南投市", area: "0.082 公頃", values: [1, 5, 7], habitat: null },
    { county: "南投縣", name: "惠蓀林場", url: "https://www.forest.gov.tw/0010552", level: "保育共生地", year: "114年", no: "114-1-018", district: "南投縣仁愛鄉", area: "14.3 公頃", values: [1, 2, 3, 5], habitat: null },
    { county: "南投縣", name: "瘋之谷濕地", url: "https://www.forest.gov.tw/0010556", level: "保育共生地", year: "114年", no: "114-1-036", district: "南投縣埔里鎮", area: "0.38 公頃（水域面積占 0.22 公頃）", values: [1, 2, 3, 4, 5], habitat: null },
    { county: "南投縣", name: "種瓜自然森", url: "https://www.forest.gov.tw/0010566", level: "保育共生地", year: "114年", no: "114-1-019", district: "南投縣國姓鄉", area: "1.3409 公頃（水域面積占 0.05 公頃）", values: [1, 3, 5], habitat: null },
    { county: "雲林縣", name: "慈心大自然莊園", url: "https://www.forest.gov.tw/0010498", level: "保育共生地", year: "114年", no: "114-1-046", district: "雲林縣古坑鄉", area: "3.391 公頃", values: [1, 5], habitat: null },
    { county: "雲林縣", name: "黃金蝙蝠生態館", url: "https://www.forest.gov.tw/0010534", level: "保育共生地", year: "114年", no: "114-1-053", district: "雲林縣水林鄉", area: "1.002324 公頃", values: [1, 2, 3, 7], habitat: null },
    { county: "雲林縣", name: "南投段林內國道讓蝶道", url: "https://www.forest.gov.tw/0010653", level: "保育共生地", year: "114年", no: "114-1-044", district: "雲林縣林內鄉", area: "11.01079 公頃", values: [5], habitat: null },
    { county: "嘉義縣", name: "國有非公用邊際土地布袋舊5區、9區及10區鹽田濕地", url: "https://www.forest.gov.tw/0010555", level: "保育共生地", year: "114年", no: "114-1-022", district: "嘉義縣布袋鎮", area: "343 公頃（水域面積占 310 公頃）", values: [1, 2, 3, 5, 6, 7], habitat: null },
    { county: "屏東縣", name: "高士佛植物保育原生地", url: "https://www.forest.gov.tw/0010505", level: "保育共生地", year: "114年", no: "114-1-037", district: "屏東縣牡丹鄉", area: "2.007 公頃（水域面積占 0.004 公頃）", values: [1, 2, 5, 6], habitat: null },
    { county: "屏東縣", name: "高屏溪流域草鴞復育棲地", url: "https://www.forest.gov.tw/0010523", level: "保育共生地", year: "114年", no: "114-1-038", district: "屏東縣里港鄉", area: "5.3 公頃", values: [1, 2, 3], habitat: null },
    { county: "宜蘭縣", name: "國立宜蘭大學南澳農場", url: "https://www.forest.gov.tw/0010518", level: "保育共生地", year: "114年", no: "114-1-002", district: "宜蘭縣蘇澳鎮", area: "16 公頃", values: [1, 2, 5], habitat: null },
    { county: "宜蘭縣", name: "荒野1號地", url: "https://www.forest.gov.tw/0010540", level: "保育共生地", year: "114年", no: "114-1-020", district: "宜蘭縣冬山鄉", area: "0.18 公頃", values: [1, 5], habitat: null },
    { county: "宜蘭縣", name: "668小董保育森林", url: "https://www.forest.gov.tw/0010549", level: "保育共生地", year: "114年", no: "114-1-023", district: "宜蘭縣大同鄉", area: "1.535 公頃", values: [1, 5, 6], habitat: null },
    { county: "花蓮縣", name: "卓溪鄉崙山田區", url: "https://www.forest.gov.tw/0010499", level: "保育共生地", year: "114年", no: "114-1-016", district: "花蓮縣卓溪鄉", area: "0.6577 公頃", values: [1, 3, 5, 7], habitat: null },
    { county: "花蓮縣", name: "玉山瓦拉米", url: "https://www.forest.gov.tw/0010500", level: "保育共生地", year: "114年", no: "114-1-060", district: "花蓮縣卓溪鄉", area: "23.515 公頃（水域面積占 0.05 公頃）", values: [1, 5, 6, 7], habitat: null },
    { county: "臺東縣", name: "綠島 (第2530號保安林)", url: "https://www.forest.gov.tw/0010544", level: "保育共生地", year: "114年", no: "114-1-010", district: "臺東縣綠島鄉", area: "891.78 公頃", values: [1, 3, 5], habitat: null },
    { county: "臺東縣", name: "國立屏東科技大學達仁林場", url: "https://www.forest.gov.tw/0010553", level: "保育共生地", year: "114年", no: "114-1-013", district: "臺東縣達仁鄉", area: "508.36 公頃（水域面積占 0.23 公頃）", values: [1, 2, 4, 5], habitat: null },
    { county: "臺東縣", name: "池上興富林業生態文化園區", url: "https://www.forest.gov.tw/0010563", level: "保育共生地", year: "114年", no: "114-1-012", district: "臺東縣池上鄉", area: "27.12 公頃（水域面積占 12.68 公頃）", values: [1, 2, 3, 5, 6, 7], habitat: null },
    { county: "臺東縣", name: "第2514號保安林及都歷部落友善耕作田區", url: "https://www.forest.gov.tw/0010564", level: "保育共生地", year: "114年", no: "114-1-015", district: "臺東縣成功鎮", area: "49.56 公頃（水域面積占 0.31 公頃）", values: [1, 5, 6, 7], habitat: null },
    { county: "基隆市", name: "石門供油服務中心石門庫區森林區", url: "https://www.forest.gov.tw/0010536", level: "保育共生地", year: "114年", no: "114-1-003", district: "基隆市七堵區", area: "67.8 公頃", values: [1, 3], habitat: null }
  ]
};
