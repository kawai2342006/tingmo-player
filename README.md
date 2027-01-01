# I2U · 516Hz ｜ IU 同步歌詞播放器

[開啟播放器](https://kawai2342006.github.io/tingmo-player/) · [歷年專輯](https://kawai2342006.github.io/tingmo-player/#albums) · [部署記錄](https://github.com/kawai2342006/tingmo-player/actions) · [給新對話的提示](#handoff)

在同一頁看 YouTube 演出和同步歌詞。選歌後按封面或影片中央播放，拖動影片會跳到對應的歌詞，按歌詞亦可跳回該句。按 **T** 進入劇院模式，按 **Esc** 返回。若焦點在 YouTube 內，先點頁面空白處。

## 播放方式

- 「歷年專輯」跳到選曲區，頁頂選單的「播放器」會返回最頂。手機窄屏以向上箭頭顯示。
- 專輯內按曲序連播，下一首採用歌庫排首位的版本。預設播完最後一首便停下。開啟「接播下一張專輯」會按歌庫由新到舊的順序繼續，到最後一張為止。設定會儲存在目前瀏覽器，單曲循環優先。
- 「單曲循環」右邊的交叉箭頭可開啟專輯內隨機播放。由目前這首開始，其餘歌曲各播一次。開啟接播時，下一張專輯亦會隨機排列。切換同一首歌的影片版本會保留次序，手動另選歌曲或重新載入頁面就從該曲重新排起。
- 播放器會列出「上一首」和「下一首」，隨機播放時跟隨當前次序。手動切歌可跨專輯，在《Killing Voice》可切換章節。「上一句」「下一句」或 ↑ ↓ 按歌詞時間跳句，← → 前後跳 5 秒。
- 2026–2008 共 32 組、143 首歌，按專輯收錄次序有 165 款插畫及造型播放鍵。同一錄音跨專輯收錄時會按播放中的專輯換畫。播放後原位顯示 YouTube，置頂欄、播放鍵、進度條及[歌詞背景](lyric-art.js)跟隨影片時間。波紋按鈕可關閉動效。系統設定減少動態時，歌詞背景會保持靜止。高對比模式下會隱藏歌詞裝飾。
- 專輯顯示英文名稱，可用原有中文名稱搜尋。桌面預設左右排列，窄屏會自動調整。需要備份時可在歌詞旁的「⋯」選擇「匯出 LRC」。

## 前情提要

專案起點是 [IU 應援練起來的 LILAC 頁面](https://iu-fanchant.pages.dev/song/lilac#v=0)。I2U · 516Hz沿用以影片時間帶動文字的做法，重點放在看表演、看懂歌詞和跟唱。介面採用香港繁體中文，韓文及日文按上下文譯成自然繁中，完整英文句保留唱詞、標點及大小寫。可切換原文、逐字填色、專輯背景與劇院模式。

早期私人版用 Cloudflare Workers 和 D1 存放已整理的譯詞與時間軸。Windows 版曾遇到連接埠和 YouTube 嵌入問題，之後加入 GitHub Pages，讓朋友用同一個 HTTPS 網址收聽。**這個儲存庫的根目錄就是正式網頁**，以 `main` 的 `/ (root)` 發佈。影片仍由 YouTube 提供。GitHub 版使用歌庫快照，無須連接舊站，兩邊日後的修改亦不會自動同步。

## 普通網址已包含歌詞

任何人打開 [I2U · 516Hz](https://kawai2342006.github.io/tingmo-player/) 都會自動讀取 [公開歌庫 library.json](library.json)。不必登入、解鎖、貼字幕或等待即時翻譯。選擇「歷年專輯」後，完整載入會顯示 **已預存 143 / 143**。按「原文」可對照，整句英文會保留原唱文字。

- **分享**時按「分享歌曲」複製連結。網址可帶 `v` 影片編號、`t` 開始秒數和 `theater=1` 劇院模式。例子是 [用劇院模式看 Killing Voice 第 13 段](https://kawai2342006.github.io/tingmo-player/?v=wDfqXR_5yyQ&t=1027&theater=1)。
- **個人資料**留在當前瀏覽器的 localStorage。修改公開歌詞不會同步個人的收藏、校準或舊版留下的自訂歌詞。換瀏覽器或清除儲存前先匯出 LRC。
- **舊版本**曾要求完整分享連結。現行 `access.js` 自動清走舊連結的金鑰片段。舊 `library.bin` 只供仍有舊網頁快取的訪客使用，現行網站只讀取 `library.json`，日後請更新 JSON。不要把舊金鑰貼到 GitHub、對話或分享連結。
- **缺少歌詞**時，先看網頁上方有沒有載入錯誤，並確認瀏覽器 Network 面板的 `library.json` 傳回 JSON。若仍見「開啟預存歌詞」或「一般版」，請強制重新整理，並核對 Pages 部署版本。若只缺個別歌曲，先檢查個人編輯、來源編號及歌曲版本。

## 歌庫核對基準

2027-01-01 比對私人版與發佈用歌庫。以下是當次資料量，新增作品後應更新統計。

| 範圍 | 數量 | 如何解讀 |
| --- | ---: | --- |
| 2008–2026 年專輯與單曲分組 | 32 | 165 個曲目位置，重複收錄共用同一作品 |
| 不重複作品 | 143 | 畫面「已預存 143 / 143」以作品計算 |
| 專輯內可選版本 | 207 | 包括官方音源、MV 及現場片段，對應 204 個不同 YouTube 影片編號 |
| 預存時間軸 | 146 | 143 份歌曲記錄，再加《LILAC》《Coin》MV 專用時間軸及《Killing Voice》合輯 |
| 帶時間碼的句子 | 5,546 | 專輯及 MV 共 5,354 句，合輯 192 句。每句都有對應顯示文字 |
| 整句保留原文 | 664 | 依 `keepOriginal()` 判定，含拉丁字母、數字或標點的獨立句 |
| 有逐詞節拍的句子 | 756 | 分布於 60 份記錄，其他句子依行長與時間估算填色 |

影片來源優先採用官方發佈。唱片公司音源、IU Official、1theK 及 Dingo Music 可能是同一作品的不同版本。《Truth》與《Uaena Song》沿用參考站的非官方影片。部分參考時間只有整秒，現場版亦有估時，請勿把完整率解讀為逐字人工驗證率。

## 從選歌到同步顯示

1. **解析影片。** `core.js` 的 `videoFrom()` 讀取連結或影片編號。`app.js` 的 `load()` 更新專輯、版本與播放器。`catalog.js` 分開處理版本編號和真實 YouTube ID，例如 `qLKTlSTdJ5U@last-night-story` 只會把 `@` 前面的部分交給 YouTube。
2. **選取歌詞。** `access.js` 載入歌庫，`primeCache()` 建立索引。`presetSong()` 經 `songKey()`、`materialise()` 核對版本和來源。保留舊版已編輯的內容，音源、MV、現場錄音可套用不同預校。
3. **追蹤時間。** `player.js` 封裝 YouTube IFrame API。`tick()` 在頁面可見時每 50 毫秒讀一次真實播放時間，暫停時亦會檢查拖動。讀取的秒數轉成整數毫秒，`activeAt()` 用二分搜尋找出目前句。遇到已結束的句子，間奏可無高亮。
4. **反向跳播。** 顯示時使用 `媒體毫秒 − offset`，按句時跳至 `(at + offset) / 1000` 秒。正偏移令歌詞延後。「一鍵校準」以使用者聽到首句時按鍵的位置為錨點，可復原或每次微調 0.1 秒。
5. **逐字填色與背景。** `requestAnimationFrame` 使用播放器時間更新當前句。`rhythm.js` 優先讀取 `beats`，`karaoke.js` 處理換行、英文詞界和中文字寬。暫停、倍速和向後拖動時均重讀媒體位置，避免用獨立倒數累計進度。

## 修改位置

| 想改的內容 | 先看哪些檔案 | 需要保留的行為 |
| --- | --- | --- |
| 主頁與劇院模式 | [index.html](index.html)、[app.js](app.js)、[style.css](style.css)、[stage.css](stage.css)、[finish.css](finish.css) | CSS 按此順序載入。切換劇院模式沿用同一 iframe，保持影片及當前句可見 |
| 專輯、曲目、影片版本 | [catalog.js](catalog.js)、[archive.js](archive.js) | 新舊專輯分開整理。共用錄音沿用相同作品物件，保留版本排序及片段起點 |
| 曲序和連播 | [sequence.js](sequence.js)、[player.js](player.js)、`app.js` 的 `changeTrack()` | 按正在播放的專輯計算曲序。搜尋與瀏覽其他專輯不會改動播放順序，接播沿用現有 iframe |
| 2026–2014 播放鍵 | [play-keys.js](play-keys.js) | 保留原有進度條及歌詞圖章，另繪 69 款播放鍵及琺瑯鑲嵌 |
| 2010–2008 插畫 | [debut-scenes.js](debut-scenes.js)、[debut-art.js](debut-art.js)、[debut-objects.js](debut-objects.js) | 30 款插畫、按鍵、專輯背景及邊飾，與 2013–2011 共用繪圖工具 |
| 2013–2011 插畫 | [vintage-scenes.js](vintage-scenes.js)、[vintage-objects.js](vintage-objects.js)、[vintage-ground.js](vintage-ground.js)、[vintage-controls.js](vintage-controls.js) | 專輯決定背景及邊飾，曲目決定插畫、播放鍵輪廓、進度游標及歌詞吊飾 |
| 2020–2014 插畫 | [archive-scenes.js](archive-scenes.js)、[archive-motifs.js](archive-motifs.js)、[archive-decoration.js](archive-decoration.js) | 逐曲配色、圖章與插畫，專輯共用邊飾與材質 |
| 專輯風格與動效 | [albums.js](albums.js)、[scenes.js](scenes.js)、[artwork.js](artwork.js)、[motifs.js](motifs.js)、[ornaments.js](ornaments.js)、[player.css](player.css) | 專輯決定字體，歌曲的 `slug` 決定色調、佈景、動態主體及控制鍵紋飾。所有動畫共用媒體時鐘 |
| YouTube 控制與來源 | [player.js](player.js)、[compare.js](compare.js) | 使用真實網頁來源。保留重試、替代版本、原片連結及本機對照 |
| 預存歌庫、版本預校 | [access.js](access.js)、[offline.js](offline.js)、[renditions.js](renditions.js)、[version-cues.js](version-cues.js) | 影片可使用逐句起止時間或分段偏移。核對首末行時間和行數，避免對新錄音沿用舊預校 |
| 字幕、翻譯和填色 | [core.js](core.js)、[language.js](language.js)、[rhythm.js](rhythm.js)、[karaoke.js](karaoke.js) | 保留 LRC 匯出、原文切換及英文原句 |
| 現場合輯 | [medley.js](medley.js)、`app.js` 的 `selectChapter()` | 一條片包含 13 段。章節按原片時間切換，以 `part` 分段校準，不能令相鄰段落一起平移 |

### 歌庫資料約定

- 每份記錄用 `slug` 識別作品或特殊版本。`sourceId` 是歌詞來源編號，與 YouTube 影片編號不同。`revision` 標示這一份的資料修訂。此次匯入的版本為 `context-v1`。
- `original[i]` 包含 `at`、`text`，可帶 `end`、`beats` 和合輯的 `part`。`translated[i]` 與它一對一配對。時間採用整數毫秒，節拍相對該句開始。時間須嚴格遞增，避免刪行造成其後整首錯配。
- `renditions.js` 先核對來源行數和首末行時間，再按段套用偏移或截取現場節錄。若一首歌開始正確、中段起偏移，先查 MV 是否加插劇情，勿只改整首的固定偏移。
- 歌曲及時間軸由維護者預先整理。前台保留原文切換、個人微調和 LRC 匯出。YouTube CC 和頁面同步歌詞各自獨立。


### 日後怎樣修改歌庫

正式資料在根目錄的 [library.json](library.json)，每份記錄的原文及翻譯逐行儲存，方便檢閱 Git 差異。網頁使用原生 JavaScript ES 模組、CSS 和 HTML，毋須後端、建置指令或 npm 套件。載入時只向同一網站讀取一次歌庫，轉歌使用記憶體索引。資料檔載入失敗會顯示提示，仍可使用播放器。

[檢查工具](library-tools.mjs) 只在本機執行，使用 Node.js 24 的內置模組。修改後在儲存庫根目錄執行第一行。若另有一份相同欄位順序的來源 JSON，可用第二行核對匯入結果。來源備份留在專案目錄外。

```sh
node library-tools.mjs
node library-tools.mjs ../source.json
```

工具會核對作品及版本、歌詞配對、英文原句、時間順序、跳句及合輯章節。執行結果的記錄數與句數可對照上表。資料完整不等於演唱時間經過人工聆聽確認，改過的段落仍須對照原片。

### 建議的修改次序

1. **修正個別譯句**時，先按 `slug` 和 `original[i].at` 定位，再改同一索引的 `translated[i]`，更新該筆 `revision` 為新的毫秒時間戳。勿整批重譯。檢查 MV 及合輯是否有獨立副本。
2. **新增歌曲或版本**時，先核對官方來源、影片能否嵌入、實際開唱位置。共用原錄音才沿用來源。另有剪接時更新 `renditions.js`，完全不同的唱法用獨立時間軸。新增專輯也要配置 `albums.js`、年份篩選及頁面統計。
3. **修改排版及動效**時，優先確保大畫面仍能看到當前歌詞。手機直向、劇院模式、深淺不同的專輯背景及減少動態設定都要測試。不要在播放途中重建 YouTube iframe。
4. **發佈**時，先檢閱差異，只提交網站資源、公開歌庫和維護文件。保留 `.nojekyll`。推送 `main` 後到 Actions 查看 Pages 部署結果，在新分頁檢查首頁、歌曲直連及重新整理後的歌詞。更新載入入口時同步檢查 `index.html` 和 `app.js` 引用的版本。

## 維護與驗收

從本儲存庫根目錄執行曲序、視覺對應和播放器事件測試，再啟動本機靜態預覽。無須安裝 npm 套件。

```sh
node --test player.test.mjs
python -m http.server 8080 --bind 127.0.0.1
```

用瀏覽器開啟 `http://localhost:8080/`。直接雙擊 HTML 會受模組及 YouTube 來源限制。正式網站位於 `/tingmo-player/` 子目錄，資源請用相對位置或 `new URL('./檔名', import.meta.url)`。切勿把包含私人素材的上層資料夾設為公開根目錄。

以下連結都應直接顯示預存歌詞。驗收時也要在同一頁切換不同曲目。

| 驗收樣本 | 應檢查的結果 |
| --- | --- |
| [Hi Spring Bye](https://kawai2342006.github.io/tingmo-player/?v=PLDH-rcYd8c) | 歌庫載入後有 43 句，第一句在 7.570 秒。另檢查 YouTube 播放進度確實前進 |
| [LILAC 官方 MV](https://kawai2342006.github.io/tingmo-player/?v=v7bnOxV4jAc) 與 [音源](https://kawai2342006.github.io/tingmo-player/?v=04tYkKUPPv4) | 兩者各 45 句，原始首句分別為 20.720 和 7.630 秒。切換、倒拖、倍速及劇院模式均須維持同步 |
| [Killing Voice 最後一段](https://kawai2342006.github.io/tingmo-player/?v=wDfqXR_5yyQ&t=1027&theater=1) | 17 分 07 秒進入第 13 段。退回前一段，核對歌名、歌詞、背景和各段微調 |
| 專輯連播 | 從《LILAC》接到《Flu》。關閉跨專輯時《Epilogue》播完停止，開啟時接到《eight》。 |
| 歌庫及分享 | 舊版自訂歌詞不可被預存資料覆蓋。分享歌曲可指定秒數和劇院模式，不附個人修改。檢查手機直向、桌面橫向及長句換行 |

如果時間停在 00:00，先確認影片能在同一瀏覽器直接播放，並檢查 YouTube 是否仍在緩衝。影片標題、封面或片長成功載入，不能單獨證明影片已播放。101／150 表示當前嵌入請求被拒，153 指向來源識別問題。可比較加強私隱模式和標準播放器，或改選另一個正式版本。不要偽造來源，也不要假設單靠換網域便能解除限制。參閱 [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference#onError)。

**更新前**先核對 GitHub 最新提交和現有檔案。舊 Windows 套件中的 `web/*.mjs` 及建置腳本與這裡的 `*.js` 屬不同發佈流程。從舊套件整批重建可能覆蓋現行功能，請逐檔合併差異。不要上載整個 Windows ZIP、個人收藏、個人路徑、金鑰或登入資料。發佈後確認 Pages 工作成功，再用正式網址驗收。

<a id="handoff"></a>

## 貼給新對話

> 請先讀 https://github.com/kawai2342006/tingmo-player/blob/main/README.md 和最新的 main 分支，沿用現有 I2U · 516Hz 播放器。請用香港繁體中文溝通。先定位涉及的模組，再按我今次的需求修改。保留 YouTube 原片時鐘、繁中譯詞與英文原句、逐字填色、專輯風格、劇院模式、合輯分段、專輯連播和個人校準。不要重新機翻已有譯詞。公開歌庫是 library.json，普通網址直接載入。不要加回解鎖機制或把個人設定、金鑰提交到 GitHub。先跑 node library-tools.mjs。請驗證 Hi Spring Bye、LILAC 兩個版本和 Killing Voice 跳段，分開交代已驗證項目、仍未確定的現象及正式網址。今次想改的是＿＿＿＿。
