# 第 4 階段實作紀錄

狀態：待審查。

## 變更檔案

| 檔案 | 變更 |
|---|---|
| `src/main.tsx` | 正式 50 關、關卡選擇、作答、答對與關於頁；hash 路由；未解鎖與無效網址導回選關；保留既有防連點與提示邏輯。 |
| `src/style.css` | 桌面與手機版面、作答晃動、鎖定與停用狀態；注音與釋義使用 `white-space: pre-line`。 |
| `src/game/progress.ts` | 新增 `loadProgressDetailed` 區分資料損毀與讀取失敗；保留原有 `loadProgress` 回傳介面。畫面於寫入成功後清除儲存警告。 |
| `index.html` | 正式標題、說明與主題色。 |
| `vite.config.ts` | PWA manifest、自動更新、192／512 圖示、`zh-Hant-TW`；Vitest 排除 E2E 與瀏覽器下載目錄。 |
| `public/icons/icon-192.png`、`public/icons/icon-512.png` | 獨立山景圖示，不使用題目圖片，不含文字。 |
| `scripts/build-icons.ts` | 使用既有 `sharp` 從簡單 SVG 產生圖示。 |
| `scripts/playwright.ts` | 跨平台設定 `PLAYWRIGHT_BROWSERS_PATH` 為專案內 `.playwright-browsers`，再啟動 Playwright CLI。 |
| `package.json`、`package-lock.json` | 加入 `@playwright/test`；更新 `test:e2e`，新增 `playwright:install`、`icons`。沒有新增路由或文字處理套件、`cross-env`。 |
| `playwright.config.ts` | 桌面 Chromium 與 Pixel 7、單 worker、零重試；預設自動 build 與 preview，4173。可用 `E2E_PORT` 指定備用連接埠；備用埠使用 Vite 官方錯誤提示的 `--bypass-lock`。只有明確設定 `E2E_REUSE_SERVER=1` 才重用既有伺服器。 |
| `e2e/game.spec.ts` | PLAN 10.2 的 9 項測試、50 題截圖與字型檢查、錯誤訊息區分、原文逐字比對，共 12 項 × 2 裝置。 |
| `.gitignore` | 加入 `.playwright-browsers/`。 |
| `reviews/pending-decisions.md` | 記錄是否隱藏「＃」「△」「（變）」；目前保留全部原文。 |
| `reviews/stage-4-implementation.md` | 本紀錄。 |

未修改 `src/data/idioms.json`、`public/images`、`raw-images/selection.json`。沒有執行 `git add`、`git commit`、`git push` 或新增遠端。

## 實際指令與結果

所有指令均透過 Windows PowerShell 執行；npm scripts 內的 `&&` 由 npm shell 處理。

| 指令 | 結果摘要 | 退出碼 |
|---|---|---|
| `npm install -D @playwright/test` | 新增 3 個套件；npm audit 回報 4 個中度弱點；未執行自動修復。 | 0 |
| `node scripts/build-icons.ts` | 產生兩張 PNG。另以 sharp metadata 確認 192×192 與 512×512。 | 0 |
| `npm run playwright:install` | Chromium 1255、Chromium Headless Shell 與 Playwright 必要輔助程式下載至專案目錄；未安裝 Firefox 或 WebKit。 | 0 |
| `npm test`（初次） | 199 通過、32 失敗。新增錯誤欄位改變既有深度相等回傳格式；已以相容介面修正，沒有放寬、移除或略過既有斷言。 | 1 |
| `npm test`（修正後） | 3 個測試檔，231 通過、0 失敗。 | 0 |
| `npm run build`（初次與最終） | 均成功。最終 25 個模組；PWA 預快取 62 筆、1584.29 KiB。 | 0 |
| `npm run test:e2e`（預設） | 4173 已被既有預覽占用，尚未執行測試。 | 1 |
| `$env:E2E_PORT = '4174'` 後 `npm run test:e2e`（首次） | Vite 偵測本專案已有 preview，尚未執行測試。依錯誤提示加入備用埠的 `--bypass-lock`。 | 1 |
| `$env:E2E_PORT = '4174'` 後 `npm run test:e2e`（第二次） | JSON import 缺少 `type: json`，沒有找到可執行測試；改用 Node `readFileSync` 載入題庫。程序未結束，送出 Ctrl+C。 | 1 |
| `$env:E2E_PORT = '4174'` 後 `npm run test:e2e`（第三次） | 前次程序仍占用 4174，尚未執行測試。 | 1 |
| `$env:E2E_PORT = '4175'` 後 `npm run test:e2e` | 24 項個案均輸出 `ok`，0 項個案失敗；測試結束階段長時間沒有輸出，也未回傳退出碼，送出 Ctrl+C 結束。不能視為整個指令成功。 | 1 |
| `git diff --check` | 無空白錯誤。 | 0 |
| `git diff -- raw-images/selection.json` | 無變更。 | 0 |

最終 E2E 指令：

```powershell
$env:E2E_REUSE_SERVER = '1'
npm run test:e2e
```

結果：`24 passed (43.5s)`，0 失敗，退出碼 0。使用已確認屬於本專案的既有 4173 preview，提供本次最新建置的 `dist/`。桌面與 Pixel 7 各 12 項通過，產生 100 張截圖。最終 `test-results/.last-run.json` 與 `playwright-report/index.html` 可供審查。

## 環境診斷與錯誤原文

預設連接埠：

```text
Error: http://localhost:4173 is already used, make sure that nothing is running on the port/url or set reuseExistingServer:true in config.webServer.
```

備用連接埠首次啟動：

```text
Error: Found another Vite preview process for this project at http://localhost:4173/ (PID 23768).
Pass --bypass-lock to bypass this check.
Error: Process from config.webServer was not able to start. Exit code: 1
```

JSON 載入：

```text
TypeError: Module "file:///D:/code/idiom-picture-quiz/src/data/idioms.json" needs an import attribute of "type: json"
Error: No tests found
```

4174 占用：

```text
Error: http://localhost:4174 is already used, make sure that nothing is running on the port/url or set reuseExistingServer:true in config.webServer.
```

以 `Get-NetTCPConnection` 與 `Get-CimInstance Win32_Process` 嘗試查詢時，環境回傳退出碼 1：

```text
以 "1" 引數呼叫 "ProcessRecord" 時發生例外狀況: "Access to a CIM resource was not available to the client."
```

4175 的 24 個案例均通過後，程序結束階段沒有錯誤文字，僅持續不結束；不能斷言原因一定是沙箱。嘗試停止該次輸出中的 preview PID 17556 時，`Stop-Process -Id 17556 -ErrorAction Stop` 退出碼 1：

```text
Stop-Process : 找不到處理序識別元為 17556 的處理序。
```

讀取當次 `test-results/.last-run.json` 退出碼 1，因該次尚未產生檔案。沒有停止或修改既有使用者的 4173 預覽。

## 驗證範圍與待審查項目

- PLAN 10.2：答對獎勵與解鎖、答錯晃動與退回、防連點、提示扣款與重載、重玩、儲存讀取失敗、關卡網址保護、第 50 關、離線快取。
- 額外檢查：釋義與注音直接以 `textContent` 和題庫逐字比對；原始 CR/LF 由 CSS 呈現，標記不刪改。
- 50 題各開一次作答頁，每題 24 字執行字寬 > 0 及 `document.fonts.check`；兩種裝置共 100 張完整頁面截圖。檔案在 `test-results/game-10-50-題字庫字型檢查與逐頁截圖-桌面-Chromium/` 與 `test-results/game-10-50-題字庫字型檢查與逐頁截圖-Pixel-7/`。
- 已抽看桌面第 1 關與 Pixel 7 第 50 關，未見缺字方框。自動字型檢查不能證明每個字都有正確字形；其餘截圖仍待 Claude／使用者人工審查，手機實機不在本階段範圍。
- 是否隱藏原始標記，待使用者決定，已記入 pending-decisions。
- 預設自行啟動 preview 的流程仍待 Claude 在沒有其他 preview 占用的沙箱外執行 `npm run test:e2e`，確認正常結束與退出碼。
- 不進入下一階段；本階段待審查。
