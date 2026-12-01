# 第 1 階段實作紀錄

狀態：待審查。依 PLAN.md 第 11 節停止，等待 Claude Code CLI 審查；本階段未執行該審查，也未進入第 2 階段。

## 交付範圍

- 初始化本機 Git、Vite／React／TypeScript strict 骨架、Node 版本與忽略規則。
- 實作 `src/game/` 的種子亂數、手寫形近字與義近字表、字庫、作答轉移、提示、金幣、進度驗證及儲存例外處理。
- 三題假資料與臨時線索圖的試玩介面，支援逐關解鎖、重玩、提示、重新整理後恢復進度及儲存警告。
- 五十項單元測試，涵蓋 PLAN.md 第 10.1 節本階段要求，包括第 50 關解鎖上限。

## 實際驗證

環境：Windows PowerShell 5.1.26100.9818、Node.js v24.15.0、npm 11.13.0。

| 指令或檢查 | 結果 | 退出碼 |
|---|---|---|
| `git init` | 建立本機儲存庫 | 0 |
| `npm install react react-dom` | 安裝 3 個套件，稽核 0 個弱點 | 0 |
| `npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom @types/node vitest` | 安裝 44 個套件，稽核 0 個弱點 | 0 |
| `npm run build`（最終版本） | TypeScript 檢查及 Vite 建置成功，23 個模組 | 0 |
| `npm test`（最終版本） | 1 個測試檔通過；50 項通過、0 項失敗 | 0 |

首次測試為 49 項通過、1 項失敗，退出碼 1：第二題干擾字不足二十個。已增加手寫形近字與義近字，保留所有斷言，再次執行全部通過。

初次在受限環境安裝套件未產生結果，已中止（退出碼 1）；後續以核准的網路執行權限安裝允許清單中的套件成功。

## 驗證限制

`npm run dev -- --host 127.0.0.1` 曾回報 Vite ready，但瀏覽器工具回報「The browser access host is unavailable」。另外 `Invoke-WebRequest -UseBasicParsing http://127.0.0.1:5173/` 及 `curl.exe --noproxy "*" --silent --show-error --fail http://127.0.0.1:5173/` 均無法連線，指令退出碼 1。因此本階段沒有宣稱瀏覽器互動或畫面驗收通過；開發伺服器已停止。Playwright、手機版面及離線驗收屬第 4 階段。

正式題庫、授權檔、正式圖片與 PWA 尚未進入本階段範圍；三題資料明確標示為假資料，未作為教育部原文引用。
