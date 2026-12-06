# 看圖猜成語 PWA 實作計畫（PLAN.md）

狀態：Codex CLI 審查通過（第 3 版，Blocker=0、Major=0，見 `reviews/plan-review-3-codex.md`）
實作者：Codex CLI
審查者：Claude Code CLI
專案路徑：`C:\Users\user\code\idiom-picture-quiz`（實體位置 `D:\code\idiom-picture-quiz`）

開工前先讀 `AGENTS.md`，其規則優先於本檔。

---

## 1. 產品定義

| 項目 | 決定 |
|---|---|
| 目標玩家 | 一般成人休閒玩家 |
| 專案性質 | 個人作品，不營利，不上架商店 |
| 平台 | 網頁 PWA，離線可玩 |
| 作答方式 | 從 24 字字庫選字，填滿 4 個格子 |
| 題數 | 第一版 50 題，依熟悉度由易到難，逐關解鎖 |
| 進度保存 | 瀏覽器 localStorage，不做帳號 |
| 題庫來源 | 教育部《成語典》，CC BY-ND 臺灣 3.0 |
| 圖片來源 | Codex 內建 `image_generation` 功能，每題 2 張候選，使用者挑 1 張 |

### 第一版不做

音效、排行榜、分享、廣告、帳號、雲端同步、後端伺服器、部署到遠端、手機實機安裝驗收。

手機版面以 Playwright 手機視窗模擬驗收。手機實機安裝延到日後部署 GitHub Pages 時處理，部署須另經使用者同意。

---

## 2. 技術組合與執行環境

| 項目 | 規定 |
|---|---|
| Node.js | v24.15.0（本機已安裝）。`package.json` 設 `"engines": {"node": ">=24.15 <25"}`，另建 `.nvmrc` 寫 `24.15.0` |
| 前端 | Vite + React + TypeScript（strict） |
| PWA | `vite-plugin-pwa`（Workbox `generateSW` 模式） |
| 單元測試 | Vitest |
| 瀏覽器測試 | Playwright（只裝 Chromium） |
| 圖片壓縮 | `sharp`，只在建置腳本使用 |
| 腳本執行 | `node scripts/<名稱>.ts`，使用 Node 24 內建的型別移除功能。腳本只能用可移除的 TypeScript 語法（不得用 enum、namespace、參數屬性） |

### npm scripts

| 指令 | 內容 | 要求 |
|---|---|---|
| `npm run dev` | `vite` | |
| `npm run build` | `tsc -b && vite build` | 結束並回傳退出碼 |
| `npm run preview` | `vite preview --port 4173 --strictPort` | |
| `npm test` | `vitest run` | 單次執行後結束，不得進入監看模式 |
| `npm run test:e2e` | `playwright test` | 由 Playwright 設定自動啟動 `build` 與 `preview` |
| `npm run data` | `node scripts/build-idioms.ts` | 失敗時退出碼非 0 |
| `npm run images` | `node scripts/build-images.ts` | 失敗時退出碼非 0 |

所有指令必須在 Windows PowerShell 5.1 實際執行並確認退出碼。本機沒有 PowerShell 7，不需驗證 7。npm scripts 不得使用 bash 專屬語法（`&&` 只能用在 npm scripts 內，由 npm 的 shell 處理）。

### 允許的直接相依套件

使用者已於 2026-12-01 確認保留 Vite、Vitest、`vite-plugin-pwa`。這些套件屬於建置工具，不在 `AGENTS.md` 禁用範圍內。

`react`、`react-dom`、`vite`、`@vitejs/plugin-react`、`typescript`、`@types/react`、`@types/react-dom`、`@types/node`、`vite-plugin-pwa`、`vitest`、`@playwright/test`、`sharp`。新增清單以外的套件須先取得使用者同意。套件國別規則見 `AGENTS.md`。

---

## 3. 目錄結構

```
idiom-picture-quiz/
├─ AGENTS.md
├─ PLAN.md
├─ .nvmrc
├─ reviews/                  # 審查紀錄
├─ data/
│  ├─ SOURCE.md              # 下載網址、版本編號、下載日期、條目 ID 對照、遞補紀錄
│  ├─ candidates.json        # 50 題加遞補名單的正文 ID 核對結果
│  └─ raw/                   # 原始下載檔（加入 .gitignore）
├─ prompts/
│  └─ image-prompts.md       # 50 題的構圖說明與生圖提示詞
├─ raw-images/
│  ├─ <編號>-<字母>.png      # 候選圖（加入 .gitignore）
│  ├─ selection.json         # 使用者挑選結果（提交）
│  └─ log.md                 # 生圖與重生紀錄（提交）
├─ scripts/
│  ├─ build-idioms.ts
│  └─ build-images.ts
├─ public/
│  ├─ images/01.webp … 50.webp
│  └─ license/
│     ├─ idioms-usage.pdf    # 隨資料下載的官方《成語典》公眾授權使用說明，原檔不改
│     └─ attribution.txt     # 姓名標示全文
├─ e2e/                      # Playwright 測試
└─ src/
   ├─ data/idioms.json
   ├─ game/                  # 純邏輯，不依賴 React
   │  ├─ config.ts           # 數值常數
   │  ├─ rng.ts              # 以字串為種子的可重現亂數
   │  ├─ similar-chars.ts    # 形近字與義近字表
   │  ├─ tiles.ts            # 字庫產生
   │  ├─ board.ts            # 作答狀態轉移
   │  ├─ coins.ts            # 金幣規則
   │  └─ progress.ts         # 進度存取與驗證
   └─ ui/
```

---

## 4. 資料模型

```ts
interface Idiom {
  id: string;          // "01" … "50"，等於關卡編號
  entryId: string;     // 《成語典》正文條目 ID
  text: string;        // 四字成語，與條目詞目完全一致
  zhuyin: string;      // 條目注音原文
  definition: string;  // 條目釋義原文，一字不改
  sourceUrl: string;   // 該條目網址，格式見 6.3
  image: string;       // "images/01.webp"
}

interface Tile { index: number; char: string; isAnswer: boolean } // index 0..23

interface Slot { tileIndex: number | null; locked: boolean }       // 4 格

interface HintState {
  revealed: number[];          // 已揭開的格子位置 0..3
  removedTiles: number[];      // 已移除的干擾字 tile index，空陣列代表未使用
}

interface Progress {
  version: 1;
  unlockedLevel: number;       // 1..50，初始 1
  solved: string[];            // 已答對的 id，不重複
  coins: number;               // 非負整數，初始 0
  hints: Record<string, HintState>;
}
```

格子內暫填但未鎖定的字不存入進度，重新整理後清空。已鎖定的格子由 `hints.revealed` 重建。

---

## 5. 遊戲規則

### 5.1 字庫（`tiles.ts`）

- 每題 24 字：4 個答案字加 20 個干擾字，24 字彼此不重複。
- 干擾字先取 `similar-chars.ts` 中答案字的形近字與義近字，不足再從其他 49 題成語的字補足。
- 干擾字不得包含答案字的異體字或通行替代寫法。
- `similar-chars.ts` 由 Codex 手寫，每個答案字至少 2 個，不得用工具自動產生。
- 所有隨機行為使用 `rng.ts`，種子為題目 id，同一題每次結果相同。
- 移除干擾字的 5 個字，以 `id + ":remove"` 為種子，從 20 個干擾字中選出。

### 5.2 作答狀態轉移（`board.ts`）

1. 點字庫的字：放入最左邊的空格（未鎖定且 `tileIndex` 為 null）。沒有空格時不動作。已在格子中或已被移除的字不可再選，畫面上也不顯示為可點。
2. 點已填且未鎖定的格子：字退回字庫，格子變空。
3. 點已鎖定的格子：不動作。
4. 4 格都有字時立即判定：
   - 答錯：格子左右晃動 0.4 秒，不扣金幣，字保留在格子，由玩家自行退回。
   - 答對：題目未曾答對時 +10 金幣，並解鎖下一關。已答對的題目重玩不加金幣。
5. 判定期間（含晃動動畫）忽略所有點擊，避免連點重複判定或重複加金幣。

### 5.3 提示

| 提示 | 價格 | 可購買條件 |
|---|---|---|
| 揭開一字 | 30 金幣 | 金幣 ≥ 30，且還有未鎖定的格子，且本題尚未判定答對 |
| 移除干擾字 | 20 金幣 | 金幣 ≥ 20，且 `removedTiles` 為空，且本題尚未判定答對 |

揭開一字的步驟：

1. 目標格 = 最左邊未鎖定的格子。
2. 目標格若有字，該字退回字庫。
3. 正確字若在其他未鎖定格子中，從該格移出，該格變空。
4. 正確字放入目標格並鎖定，位置記入 `hints.revealed`。
5. 若此時 4 格都有字，依 5.2 第 4 點判定。

移除干擾字的步驟：

1. 依 5.1 的種子選出 5 個干擾字，記入 `hints.removedTiles`。
2. 這 5 個字若在格子中，先移出，格子變空。
3. 這 5 個字從字庫隱藏。

其他規則：

- 不可購買時按鈕停用，並顯示原因（金幣不足或已使用）。
- 扣款與狀態更新必須在同一次進度寫入完成，金幣不得變成負數。
- 已答對的題目重玩時，提示按鈕停用。
- 所有數值放在 `config.ts`。

### 5.4 答對畫面

- 顯示成語、注音、釋義原文、「查看《成語典》原文」連結。
- 釋義下方顯示第 6.4 節的姓名標示全文。
- 第 1 到 49 關顯示「下一關」。第 50 關顯示「全部通關」與「回到關卡選擇」，不得前往第 51 關。

### 5.5 其他畫面

- 關卡選擇：50 格，已解鎖可點，未解鎖顯示鎖頭且不可點。直接輸入未解鎖關卡的網址時，導回關卡選擇。
- 關於：姓名標示全文、授權條款連結、官方使用說明檔連結（`license/idioms-usage.pdf`）、圖片由 AI 產生的說明。
- 進度無法寫入時，畫面頂端顯示「進度無法儲存，關閉頁面後會遺失」，遊戲繼續以記憶體中的進度運作。

### 5.6 進度驗證（`progress.ts`）

讀取時逐項驗證，任一項不合格就整份回到初始值。驗證必須先檢查型別再讀欄位，驗證過程中拋出的任何例外也視為不合格：

- JSON 可解析，根值是一般物件（非 null、非陣列），`version === 1`。
- `solved` 是陣列，`hints` 是一般物件，`hints` 每個值都是一般物件且含 `revealed` 與 `removedTiles` 兩個陣列。
- `unlockedLevel` 是 1 到 50 的整數。
- `coins` 是非負整數。
- `solved` 每個元素都是有效 id，且不重複。
- `hints` 的鍵都是有效 id。`revealed` 元素是 0 到 3 的整數且不重複。`removedTiles` 為空陣列，或恰好 5 個、且等於依 5.1 種子算出的結果。

通過驗證後做一致性修正：`unlockedLevel` 取「原值」與「已答對最大關卡 + 1」的較大者，上限 50。

存取 `localStorage` 物件本身、讀取、寫入都包在 try/catch 中。讀取失敗時使用初始進度；寫入失敗時保留記憶體進度。兩種情況都顯示 5.5 的提示，遊戲照常可玩。

---

## 6. 題庫資料

### 6.1 下載

1. 從「教育部國語辭典公眾授權網」下載《成語典》資料檔與隨附的公眾授權使用說明。
2. 網址、資料版本編號、下載日期寫入 `data/SOURCE.md`。
3. 找不到官方下載點、或資料檔沒有版本編號時，停止並回報。不得使用第三方整理版本。

### 6.2 正文核對（先於產生題庫）

1. 對第 9 節的 50 題與 6 題遞補，逐一在原始資料中查找詞目完全相同、且屬於「正文」的條目。附錄、參考語料、修訂本參考資料都不算。
2. 結果寫入 `data/candidates.json`，每筆含詞目、是否為正文、條目 ID。
3. 主名單中不屬於正文的題目，依序用遞補名單中屬於正文者替換。遞補用完仍不足 50 題時停止並回報。
4. 替換紀錄寫入 `data/SOURCE.md`，並停止等使用者確認替換後的名單。

### 6.3 產生 `idioms.json`

`build-idioms.ts` 依核對後名單產生 `src/data/idioms.json`。詞目、注音、釋義照原始欄位完整輸出，保留所有空白與換行，不改寫、不縮寫、不做簡繁轉換。唯一允許的處理是解析檔案格式所需的解碼（例如 CSV 引號、JSON 跳脫字元）。

`sourceUrl` 的格式在本階段開啟 3 個條目確認後，寫入 `data/SOURCE.md`，例如 `https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=<entryId>`。腳本依此格式產生網址。

腳本最後自我檢查，任一項不成立就以非零退出碼結束並列出問題：

- 恰好 50 筆，id 為 "01" 到 "50" 且不重複。
- `text` 不重複，每筆 4 個字。
- `entryId` 不重複，且原始資料中該條目屬於正文。
- `text`、`zhuyin`、`definition` 逐字等於原始資料中該條目的對應欄位。
- `sourceUrl` 的主機名稱為 `dict.idioms.moe.edu.tw`，且解析出的條目 ID 參數等於 `entryId`；原始資料中該 `entryId` 的詞目等於 `text`。
- 所有欄位非空。

### 6.4 授權標示

- 將官方使用說明原檔複製到 `public/license/idioms-usage.pdf`，不得修改。
- `public/license/attribution.txt` 內容依使用說明第一點第（三）款格式，填入 6.1 的實際版本編號：
  `中華民國教育部（Ministry of Education, R.O.C.）。《成語典》（版本編號：<版本>）網址：http://dict.idioms.moe.edu.tw/`
- 授權條款連結：`http://creativecommons.org/licenses/by-nd/3.0/tw/legalcode`。
- 以上兩個檔案都列入 PWA 預快取，離線時仍可開啟。

---

## 7. 圖片流程

### 7.1 生圖前檢查

1. 執行 `codex features list`，確認 `image_generation` 為 `true`，並確認目前工作階段可呼叫內建生圖工具。
2. 圖片輸出目錄：環境變數 `CODEX_HOME` 有設定時為 `%CODEX_HOME%\generated_images`，否則為 `%USERPROFILE%\.codex\generated_images`。以生圖工具實際回報的路徑為準。
3. 生圖工具不可用時停止並回報。不得改用 OpenAI 圖像 API 或其他服務。

### 7.2 提示詞與構圖審核

1. 每題在 `prompts/image-prompts.md` 寫兩段：
   - 構圖說明（正體中文）：畫面要出現的人物、物件、動作，以及讓玩家辨識成語的關鍵線索。
   - 英文提示詞：風格前綴加畫面描述。
2. 風格前綴：
   `Flat vector illustration, square 1:1, simple shapes, soft pastel palette, white background, no text, no letters, no numbers, no Chinese characters, no signs, no captions.`
3. 涉及人物或典故的題目（例如「完璧歸趙」「班門弄斧」「東施效顰」「黔驢技窮」「負荊請罪」「圖窮匕見」），構圖說明必須寫出能區別於一般場景的關鍵線索。
4. 寫完 50 題後停止，等使用者審核構圖。使用者審核通過後才開始生圖。

### 7.3 生圖

1. 每題產生 2 張，從 7.1 的輸出目錄複製到 `raw-images/<編號>-a.png`、`<編號>-b.png`。
2. 每張的原始檔名、提示詞版本、產生時間記入 `raw-images/log.md`。
3. 中斷後續作：先讀 `log.md`，只產生缺少的檔案。
4. 產完後停止，等使用者填寫 `raw-images/selection.json`。

### 7.4 挑圖檔格式

```json
{ "01": "a", "02": "b", "03": "redo", "...": "..." }
```

- 值只能是已存在候選檔的字母，或 `"redo"`。
- `"redo"` 的題目由 Codex 再產生 2 張，字母接續（c、d、e…），記入 `log.md`，再停止等使用者重選。

### 7.5 轉檔（`build-images.ts`）

1. 先檢查 `selection.json`：50 個鍵 "01" 到 "50" 齊全、沒有 `"redo"`、每個選定的候選檔都存在。任一項不成立就以非零退出碼結束並列出問題，不產生任何輸出。
2. 縮成 512×512 WebP，品質從 80 開始。超過 81,920 位元組（80 KiB）時每次降 10，最低 50。
3. 品質 50 仍超過 81,920 位元組時，以非零退出碼結束並列出題號，由使用者決定是否重生。
4. 輸出 `public/images/<編號>.webp`，並印出每張的位元組數與平均值。驗收只看單張上限，平均值僅供參考。

### 7.6 圖片驗收

- 使用者逐張確認：沒有任何文字，而且看圖能聯想到該成語。
- 不合格的題目在 `selection.json` 改為 `"redo"`，回到 7.4。

---

## 8. PWA 與離線

- `vite-plugin-pwa` 設定 `registerType: 'autoUpdate'`。
- `workbox.globPatterns`：`**/*.{js,css,html,json,webp,png,svg,ico,pdf,txt,webmanifest}`。
- manifest 含名稱「看圖猜成語」、`display: standalone`、192 與 512 圖示、`lang: zh-Hant-TW`。
- 驗收環境：電腦版 Chrome 透過 `http://localhost:4173`（localhost 屬於安全來源）。

---

## 9. 題目名單

第 5 階段狀態：22 題已原位替換，新圖已選定並轉檔，等待 Codex 複核。完整紀錄見 reviews/stage-5-implementation.md。

| 關卡 | 成語 |
|---|---|
| 01–10 | 畫蛇添足、對牛彈琴、愚公移山、井底之蛙、夜郎自大、魚目混珠、盲人摸象、掩耳盜鈴、畫龍點睛、投鼠忌器 |
| 11–20 | 揠苗助長、自相矛盾、濫竽充數、胸有成竹、如魚得水、精衛填海、雪中送炭、按圖索驥、三人成虎、九牛一毛 |
| 21–30 | 磨杵成針、一箭雙鵰、騎虎難下、抱薪救火、作繭自縛、葉公好龍、對症下藥、請君入甕、驚弓之鳥、杯水車薪 |
| 31–40 | 螳螂捕蟬、杞人憂天、鷸蚌相爭、虎頭蛇尾、吹毛求疵、守口如瓶、指鹿為馬、囫圇吞棗、毛遂自薦、草木皆兵 |
| 41–50 | 紙上談兵、負荊請罪、如虎添翼、圖窮匕見、聞雞起舞、削足適履、臨渴掘井、張冠李戴、黔驢技窮、東施效顰 |

遞補名單（依序使用）：一丘之貉。

【2026-12-06 作廢，見 reviews/stage-9-implementation.md：同字異序說法改為接受】第 5 階段排除規則：原始《成語典》全表詞目中，另有相同四字但順序不同的說法即不收錄；只換一字的說法不排除（例如刻船求劍）。本次 22 題由使用者指定原位替換，題號與圖檔編號不變。魚目混珠、投鼠忌器、愚公移山、夜郎自大已用於正文；雞鳴狗盜亦有同字異序說法，移出備選，僅餘一丘之貉。追加 4 題已核對官方正文 ID。

### 9.1 選題條件與流程（2026-12-03 使用者確認）

用詞：「具象字」指詞目含可畫事物的字，是規則粗篩結果。「畫面辨識度」指整句成語能畫成看得懂的單一畫面，是人工複核結果。

條件：
1. 詞目為《成語典》主條成語，屬正文，四字且互不重複。
2. 原始資料沒有同字異序說法，且不與現有題重複。
3. 畫面辨識度為高或中。低者不收。
4. 抽象成語另有典故場景才可入畫，每 5 題列構圖說明，由使用者逐題確認後才生圖。
5. 圖片無文字、招牌、印章，避免現代或西式元素。預設為單一場景。需要順序或對比才能說明意義的，可用 2 至 3 格分鏡，構圖說明須標明格數與每格內容，格間可用箭頭，格內不加文字（使用者 2026-12-03 同意）。

流程：規則粗篩，人工複核畫面辨識度，擬構圖說明，Codex 生圖 a、b 兩張，Claude 選圖並記錄理由，npm run images 轉檔，測試與 e2e，Codex 複核（Blocker 0 且 Major 0），本機提交。

---

## 10. 測試

### 10.1 單元測試（Vitest）

第 1 階段的測試使用 `src/game/__fixtures__/` 中的 3 筆假資料。第 2 階段另加 `src/data/idioms.test.ts`，對正式 `idioms.json` 的 50 題執行字庫檢查。

- 字庫：每題 24 字、含全部 4 個答案字、無重複字、同一 id 兩次結果相同。
- 移除干擾字：剩 19 字、答案字全部保留、同一 id 兩次選出相同 5 字。
- 作答：放入最左空格、滿格時不動作、退回、鎖定格不可點、滿 4 格觸發判定、已在格子中或已移除的字不可再選。
- 揭開一字：目標格有錯字時退回字庫；正確字在其他格時移到目標格；4 格都鎖定後不可再購買；揭開使 4 格填滿時觸發判定。
- 移除干擾字：被移除的字若在格子中會移出；同一題第二次不可購買。
- 金幣：第一次答對 +10、重玩不加；金幣不足不可購買；任何操作後餘額不為負。
- 進度：寫入後讀回相同；第 5.6 節每一項不合格的資料都回到初始值，至少包含根值為 null、根值為陣列、缺欄位、欄位型別錯誤、`hints` 的值為 null；存取 `localStorage` 或讀取時拋出例外會回到初始進度並回報失敗；一致性修正正確；答對第 n 關解鎖第 n+1 關；第 50 關答對後 `unlockedLevel` 維持 50；寫入拋出例外時不崩潰並回報失敗。

### 10.2 瀏覽器測試（Playwright，Chromium）

桌面視窗與手機視窗（Playwright 內建 Pixel 7 裝置設定）各跑一次：

1. 第 1 關選字答對，金幣 +10，第 2 關解鎖。
2. 填入錯字，看到晃動，退回後重填答對。
3. 快速連點同一個字 5 次，只填入一格；答對後連點不重複加金幣。
4. 載入前把進度設為「第 1 關未答、金幣 50」。購買移除干擾字，金幣變 30，字庫剩 19 字。購買揭開一字，金幣變 0，第 1 格鎖定為正確字。重新整理後金幣仍為 0，字庫仍為 19 字，第 1 格仍鎖定。此時兩個提示按鈕都停用：揭開一字顯示金幣不足，移除干擾字顯示已使用。
5. 已答對的第 1 關重玩：答對後金幣不變，兩個提示按鈕停用並顯示已答對。
6. 讀取 `localStorage` 失敗（以測試腳本覆寫使其拋出例外）時，頁面顯示儲存警告，仍可答對第 1 關。
7. 未解鎖關卡不可進入，直接輸入網址會導回關卡選擇。
8. 以測試用進度直接設定到第 50 關，答對後顯示「全部通關」，沒有「下一關」。
9. 離線：載入一次並等 Service Worker 啟用，切換為離線，重新載入頁面；可玩第 1 關；50 張圖片都能從快取取得（回應 200）；關於頁、`license/idioms-usage.pdf`、`license/attribution.txt` 都能開啟。

---

## 11. 階段與驗收

每個階段結束時：`npm run build`、`npm test`（第 4 階段另加 `npm run test:e2e`）全部成功，在本機 git 提交一次，然後停止，等 Claude Code CLI 審查到 Blocker = 0、Major = 0，才進入下一階段。

| 階段 | 內容 | 停止點 |
|---|---|---|
| 1 | `git init`、骨架、`src/game/` 全部邏輯、10.1 中使用假資料的測試、用 3 筆假資料可玩 | 審查 |
| 2 | 下載資料、6.2 正文核對 | 若有替換，等使用者確認名單 |
| 2 | `build-idioms.ts`、授權檔、`SOURCE.md`、`idioms.test.ts` | 審查 |
| 3 | 7.1 檢查、7.2 提示詞 | 等使用者審核構圖 |
| 3 | 7.3 生圖 | 等使用者挑圖 |
| 3 | 7.5 轉檔、7.6 驗收 | 審查 |
| 4 | 所有畫面、PWA、10.2 測試 | 審查 |
