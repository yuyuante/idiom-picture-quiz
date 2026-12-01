# 第 2 階段實作紀錄

日期：2026-12-01（Asia/Taipei）。狀態：待審查；本機提交受阻。

## 結果與停止原因

56 筆候選逐筆核對：50 題與 6 題遞補皆為正文，替換 0 題。未觸發名單替換停止點。產生正式題庫 50 題，新增原始資料讀取、建置腳本、授權原檔、姓名標示、152 項測試中的 102 項正式題庫測試，補齊手寫形近字與義近字。

`npm test` 最終有效結果為 2 個測試檔、152 項通過、0 項失敗，退出碼 0。`npm run build` 通過，退出碼 0。兩個授權檔都列入產生的 Service Worker 預快取。

停止原因：`git add -- src/data/idioms.json` 退出碼 128，實際錯誤：

```text
fatal: Unable to create 'D:/code/idiom-picture-quiz/.git/index.lock': Permission denied
```

本次環境將 `.git` 列為唯讀，且核准政策為 never。無法建立索引鎖，不能暫存或提交。未改寫 Git 內部檔案、未嘗試繞過權限、未執行 `git commit`。目前 HEAD 仍為 `ec4d855`，沒有第 2 階段提交。非互動執行，不詢問使用者，記錄後停止。

第 1 階段審查檔 `reviews/stage-1-review-claude.md` 保留原樣，仍未追蹤，無法併入提交。三個 Minor 未處理。未進入第 3 階段。

## 實作範圍

- `data/candidates.json`：56 筆精確詞目核對、正文 ID、原始資料編號、工作表列號、正文檢索網址，以及原順序 50 題名單。
- `data/SOURCE.md`：官方下載來源、版本、日期、SHA-256、資料欄位、正文 ID 對照與 0 題替換紀錄。
- `scripts/read-idioms.ps1`：Windows PowerShell 5.1，以內建 ZIP/XML 功能讀取 XLSX，不安裝試算表或文字處理套件。保留原始欄位空白、換行，只解碼檔案格式。
- `scripts/check-candidates.ts`：核對原始檔與官方正文檢索，不重試 HTTP 錯誤，已有核對檔時停止以免覆寫。
- `scripts/source-idioms.ts`、`scripts/build-idioms.ts`：檢查原始 XLSX 雜湊，依核對名單產生題庫並執行第 6.3 節檢查。名單有替換時拒絕產生題庫。未追蹤的既有題庫也拒絕覆寫。
- `src/data/idioms.json`、`src/data/idioms.test.ts`：50 題正式資料、原文逐字比對、正文與網址對照、字庫、移除干擾字、可重現性與授權原檔檢查。
- `src/game/similar-chars.ts`：手寫補齊正式答案用字，每字至少 2 個不同近似字。
- `public/license/idioms-usage.pdf`、`public/license/attribution.txt`：官方 PDF 原檔與含實際版本的姓名標示。
- `vite.config.ts`、`package.json`、`package-lock.json`：加入允許清單內的 `vite-plugin-pwa`，產生含 PDF、TXT 的預快取。完整應用資訊、圖示與正式遊戲介面留在第 4 階段；試玩介面仍使用第 1 階段假資料。

## 實際執行指令與結果

全部 shell 指令在 Windows PowerShell 5.1 執行。長時間指令透過工具取得最後退出碼。以下列出實際命令或其同次執行的主要管線。

| 指令 | 實際結果 | 退出碼 |
|---|---|---|
| `Get-Content -Raw AGENTS.md`、`Get-Content -Raw PLAN.md`、`Get-Content -Raw reviews/stage-1-review-claude.md`、`git status --short` | 首次讀取未指定 UTF-8，顯示亂碼；後續明確指定 UTF-8 重讀 | 0 |
| `Get-Content -Raw -Encoding UTF8 AGENTS.md`、`Get-Content -Raw -Encoding UTF8 PLAN.md` | 規則與計畫可讀，無衝突 | 0 |
| `Get-Content -Raw -Encoding UTF8 reviews/stage-1-review-claude.md`、`Get-Content -Raw -Encoding UTF8 .gitignore`、`rg --files -g '!node_modules' -g '!dist' -g '!package-lock.json'` | 確認第 1 階段 Blocker=0、Major=0、Minor=3；忽略清單齊全 | 0 |
| `$PSVersionTable.PSVersion`、`node --version` | PowerShell 5.1.26100.9818；Node v24.15.0 | 0 |
| `Invoke-WebRequest -UseBasicParsing 'https://language.moe.gov.tw/001/Upload/Files/site_content/M0001/respub/dict_idiomsdict_download.html'` | HTTP 200，取得官方文字資料 ZIP 連結 | 0 |
| `Invoke-WebRequest -UseBasicParsing 'https://language.moe.gov.tw/001/Upload/Files/site_content/M0001/respub/download/dict_idioms_2020_20260929.zip' -OutFile $zipPath -PassThru` | HTTP 200；下載前檢查目的檔不存在 | 0 |
| `[IO.Compression.ZipFile]::OpenRead($zipPath)`、`[IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $xlsxPath)` | ZIP 只含 1 個 XLSX；未覆寫既有檔案 | 0 |
| `Get-FileHash -Algorithm SHA256 data/raw/dict_idioms_2020_20260929.zip`、`Get-FileHash -Algorithm SHA256 data/raw/dict_idioms_2020_20260929.xlsx` | 雜湊記入 SOURCE.md | 0 |
| 以內建 ZIP/XML 讀取 `xl/workbook.xml`、`xl/_rels/workbook.xml.rels`、`xl/worksheets/sheet1.xml`、`xl/sharedStrings.xml` | 確認「成語資料」工作表、22 欄、5489 筆資料；讀出標題與候選列 | 0 |
| `Invoke-WebRequest -UseBasicParsing 'https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=23'` | HTTP 200；確認正文標示與官方檢索表單格式 | 0 |
| 對「一箭雙鵰」執行 `Invoke-WebRequest -UseBasicParsing $url`，其中 `$url` 是官方 `idiomList.jsp?idiom=<URI 編碼詞目>&qTp=1` | HTTP 200，正文唯一 ID 1555 | 0 |
| `node scripts/check-candidates.ts` 第 1 次 | PowerShell 5.1 以 ANSI 載入無 BOM 腳本，發生解析錯誤；修正為先以 UTF-8 讀檔再建立 ScriptBlock | 1 |
| `node scripts/check-candidates.ts` 第 2 次 | 55 筆已核對；遞補末尾誤含 Markdown 分隔線，精確匹配失敗；修正名單截取方式 | 1 |
| `node scripts/check-candidates.ts` 第 3 次 | 56/56 正文；替換 0；選定 50；寫出 candidates.json | 0 |
| `Invoke-WebRequest -UseBasicParsing 'https://language.moe.gov.tw/001/Upload/Files/site_content/M0001/respub/index.html'` | HTTP 200，確認入口 PDF 連結 | 0 |
| `Invoke-WebRequest -UseBasicParsing 'https://language.moe.gov.tw/001/Upload/Files/site_content/M0001/respub/idiomsdict_10409.pdf' -OutFile $target -PassThru` | HTTP 200；下載前檢查目的檔不存在 | 0 |
| `Copy-Item -LiteralPath data/raw/idiomsdict_10409.pdf -Destination public/license/idioms-usage.pdf`、`Get-FileHash -Algorithm SHA256 public/license/idioms-usage.pdf` | 原檔複製，SHA-256 相同 | 0 |
| `npm install --save-dev vite-plugin-pwa` | 新增 320 個套件，稽核 368 個；4 項中度弱點；未執行 `npm audit fix` | 0 |
| `npm run data` 第 1 次 | 產生 50 題，自我檢查全部通過 | 0 |
| `npm test` 第 1 次 | 1 個測試檔通過、1 個載入失敗；50 項通過；正式 JSON 尚在另一個執行程序產生中 | 1 |
| `npm test` 第 2 次 | 2 個測試檔通過，152 項通過，0 項失敗；26.17 秒 | 0 |
| `npm run build` | TypeScript 與 Vite 通過；23 個模組；PWA generateSW，6 筆預快取，340.08 KiB | 0 |
| `node --input-type=module -e '…'` 預快取檢查 | PowerShell 5.1 傳遞行內引號時遺失引號，Node SyntaxError；改用下列原生 PowerShell 檢查 | 1 |
| `Get-Content -Raw -Encoding UTF8 dist/sw.js`，逐一執行 `$sw.Contains($path)`，缺少檔案則 `throw` | `license/idioms-usage.pdf` 與 `license/attribution.txt` 均存在預快取清單 | 0 |
| 原始 PDF 與公開 PDF 分別執行 `Get-FileHash -Algorithm SHA256`，不相等則 `throw` | SHA-256 相同 | 0 |
| `git diff --check` | 無空白錯誤 | 0 |
| `git add -- src/data/idioms.json` | `.git/index.lock` 權限遭拒；無法暫存 | 128 |
| `npm run data` 第 2 次 | 暫存失敗後，正式 JSON 仍未追蹤；腳本依防覆寫規則停止，未改動既有 JSON | 1 |
| `git status --short`、`git log -1 --format="%h %s"`、`git diff --check` | 修改仍在工作目錄，HEAD 為 ec4d855，無空白錯誤 | 0 |
| 對 14 個新增或修改文字檔執行 `[IO.File]::ReadAllBytes`、嚴格 UTF-8 解碼與 CR 檢查，再執行 `git diff --check` | 14 個檔案皆為 UTF-8 無 BOM、LF；無空白錯誤 | 0 |

曾以 `Get-Process node,powershell` 查看執行狀態；其中找不到 node，PowerShell 印出非終止錯誤。該次命令後續讀取檔案，整體退出碼為 0。未據此判定建置結果。

官方網頁另透過搜尋工具確認下載頁及 3 個正文頁：畫蛇添足 23、水滴石穿 179、一箭雙鵰 1555。工具讀取 ZIP 時回報不支援 application/zip，改由 PowerShell 下載成功。搜尋工具讀取入口曾逾時，PowerShell 取得 HTTP 200。未發生 HTTP 429 或額度不足。

曾開啟 `ID=1554` 得到「魯魚亥豕」，因此確認 XLSX 編號不能直接當作網站 ID，改為 56 筆逐一正文檢索，不採用錯誤對照。

## 重現所需檔案與限制

原始 ZIP、XLSX、下載的 PDF 位於已忽略的 `data/raw/`，未納入 Git。其他環境先依 SOURCE.md 下載並解壓官方同版本檔案，再執行 `npm run data`。正式 JSON 已存在但未追蹤時，建置腳本會拒絕覆寫；須先由可寫入 Git 索引的執行環境暫存，再重跑。

目前無法執行使用者要求的本機提交。預定訊息為 `階段 2：建立正式成語題庫、正文核對與授權驗證`。恢復 Git 寫入權限後，應併入第 1 階段審查檔與本紀錄，提交後停止並交付 Claude Code CLI 審查。

## Major 1 修正

日期：2026-12-01。狀態：待審查。

範圍依使用者本次指示：只修正 `reviews/stage-2-review-claude.md` 的 Major 1。未處理 Minor，未進入第 3 階段，未執行 `git add` 或 `git commit`。原有未提交變更保留。

### 本次變更檔案

| 檔案 | 變更 |
|---|---|
| `src/game/variant-chars.ts` | 新增手寫排除表，依答案字首次出現順序記錄全部 169 個不同字，涵蓋 50 題、200 個答案字位置。89 個鍵有排除項目，共 121 個字形對應；80 個鍵為空陣列。 |
| `src/game/similar-chars.ts` | 移除畫／劃、摸／模、花／華、一／壹、杯／桮／盃、鵰／雕、途／塗、沉／沈、嘗／嚐、技／伎。手寫補入繪、膜、芳、三、柯、柄、鵬、道、浮、賞、肢，每個答案字仍有至少 2 個不同的合法近似字。 |
| `src/game/tiles.ts` | 合併答案字與異體字為排除集合。近似字與其他成語候補合併後統一排除，再取 20 個干擾字。 |
| `src/data/idioms.test.ts` | 新增 59 項測試：字表覆蓋與格式 1 項、50 題異體字排除、指定 6 組回歸測試、其他成語補字排除 1 項、釜／斧陷阱保留 1 項。既有 152 項測試及斷言保留。 |
| `PLAN.md` | 第 5.1 節新增「干擾字不得包含答案字的異體字或通行替代寫法。」 |
| `reviews/stage-2-implementation.md` | 追加本小節。 |

### 逐題人工檢查與異體字組

以下為人工判讀、手寫輸入。未使用簡繁轉換、斷詞、OCR 或任何文字處理套件，未安裝套件。簡體、俗體、數字大寫也手動列入排除，不改動正式題庫或答案判定。表內「無」表示本次未找到需列入的替代寫法；不宣稱窮盡所有古文字形。

| 題號與詞目 | 排除對應（答案字→其他寫法） |
|---|---|
| 01 畫蛇添足 | 畫→画、畵、晝、劃；蛇→虵 |
| 02 對牛彈琴 | 對→对、対；彈→弹、弾；琴→琹 |
| 03 守株待兔 | 兔→兎、菟 |
| 04 井底之蛙 | 井→丼；底→厎；蛙→鼃 |
| 05 亡羊補牢 | 亡→亾、兦；補→补 |
| 06 狐假虎威 | 假→叚；虎→乕 |
| 07 盲人摸象 | 摸→摹、模 |
| 08 掩耳盜鈴 | 掩→揜；盜→盗；鈴→铃 |
| 09 畫龍點睛 | 畫→画、畵、晝、劃；龍→龙、竜；點→点 |
| 10 鶴立雞群 | 鶴→鹤、寉；雞→鷄、鸡；群→羣 |
| 11 刻舟求劍 | 劍→劒、劔、剣、剑 |
| 12 自相矛盾 | 無 |
| 13 望梅止渴 | 望→朢；梅→楳、槑 |
| 14 胸有成竹 | 胸→胷 |
| 15 如魚得水 | 魚→鱼 |
| 16 水滴石穿 | 無 |
| 17 雪中送炭 | 無 |
| 18 錦上添花 | 錦→锦；花→華、芲 |
| 19 打草驚蛇 | 草→艸；驚→惊；蛇→虵 |
| 20 九牛一毛 | 九→玖；一→壹、弌 |
| 21 杯弓蛇影 | 杯→盃、桮；蛇→虵 |
| 22 一箭雙鵰 | 一→壹、弌；雙→双；鵰→雕 |
| 23 騎虎難下 | 騎→骑；虎→乕；難→难 |
| 24 抱薪救火 | 救→捄 |
| 25 走馬看花 | 走→赱；馬→马；花→華、芲 |
| 26 葉公好龍 | 葉→叶；龍→龙、竜 |
| 27 對症下藥 | 對→对、対；症→癥；藥→葯、药 |
| 28 老馬識途 | 馬→马；識→识；途→塗 |
| 29 驚弓之鳥 | 驚→惊；鳥→鸟 |
| 30 杯水車薪 | 杯→盃、桮；車→车 |
| 31 南轅北轍 | 轅→辕；轍→辙 |
| 32 杞人憂天 | 憂→忧；天→兲 |
| 33 鷸蚌相爭 | 鷸→鹬；蚌→蜯；爭→争 |
| 34 塞翁失馬 | 馬→马 |
| 35 螳臂當車 | 當→当、儅；車→车 |
| 36 狗尾續貂 | 續→续；貂→鼦 |
| 37 指鹿為馬 | 為→爲、为；馬→马 |
| 38 囫圇吞棗 | 圇→囵；吞→呑；棗→枣 |
| 39 破釜沉舟 | 沉→沈；釜／斧不列為異體 |
| 40 臥薪嘗膽 | 臥→卧；嘗→嚐、甞、尝；膽→胆 |
| 41 紙上談兵 | 紙→帋、纸；談→谈 |
| 42 負荊請罪 | 負→负；荊→荆；請→请；罪→辠 |
| 43 完璧歸趙 | 歸→帰、归；趙→赵 |
| 44 圖窮匕見 | 圖→图、圗；窮→竆、穷；見→见 |
| 45 買櫝還珠 | 買→买；櫝→匵、椟；還→还 |
| 46 削足適履 | 適→适 |
| 47 緣木求魚 | 緣→縁、缘；魚→鱼 |
| 48 班門弄斧 | 門→门；弄→挵；斧／釜不列為異體 |
| 49 黔驢技窮 | 驢→驴；技→伎；窮→竆、穷 |
| 50 東施效顰 | 東→东；效→傚、効、俲；顰→嚬、颦 |

已知 6 組：鵰／雕、嘗／嚐、沉／沈、杯／盃、杯／桮、一／壹，皆有獨立測試。釜／斧仍可作為錯別字陷阱，測試確認「破釜沉舟」中釜為答案、斧為干擾字。

查核參考為教育部官方字典頁。人工閱讀後整理，未擷取網站字表自動產生程式碼：

- [摸／摹](https://dict.variants.moe.edu.tw/dictView.jsp?ID=-17859&la=0)、[模／摸](https://dict.variants.moe.edu.tw/dictView.jsp?ID=-21839)：兼具其他字義的字形，保守排除。
- [花／華](https://dict.variants.moe.edu.tw/dictView.jsp?ID=38050&la=0)、[群／羣](https://dict.variants.moe.edu.tw/dictView.jsp?ID=34744&la=0)、[效／傚／効／俲](https://dict.variants.moe.edu.tw/dictView.jsp?ID=18598)：確認其他替代寫法。
- [井／丼](https://dict.variants.moe.edu.tw/dictView.jsp?ID=569&powerMode=2)、[兔／菟／兎](https://dict.variants.moe.edu.tw/dictView.jsp?ID=-2574)、[救／捄](https://dict.variants.moe.edu.tw/dictView.jsp?ID=18624&q=1)：確認手寫排除項目。
- [畫的字形沿革](https://dict.variants.moe.edu.tw/dictView.jsp?ID=-28496&la=0)：畫／劃依字形分化關係保守排除。[技](https://dict.variants.moe.edu.tw/dictView.jsp?ID=16755)的正式異體欄未列伎；技／伎依技藝義的替代用法保守排除，並非將所有義近字視為異體字。

### 本次實際指令與結果

| 指令 | 結果 | 退出碼 |
|---|---|---|
| `Get-Content -Raw AGENTS.md; Get-Content -Raw PLAN.md; Get-Content -Raw reviews/stage-2-review-claude.md` | 首次未指定編碼，顯示亂碼；隨後用 `-Encoding UTF8` 重讀 3 份文件 | 0 |
| `$PSVersionTable.PSVersion.ToString()` | Windows PowerShell 5.1.26100.9818 | 0 |
| `npm test` 第 1 次 | 211 項中 196 通過、15 失敗。14 項為移除劃後假資料候補不足，補入繪；1 項為新增測試誤放 13 個填補字，改為原設計的 10 個，維持不足時須拋錯的斷言 | 1 |
| `npm test` 第 2 次 | 2 個測試檔通過；211 項通過、0 項失敗；25.84 秒 | 0 |
| `npm run build` | TypeScript 與 Vite 通過，24 個模組；PWA generateSW，6 筆預快取，341.91 KiB | 0 |
| `node --input-type=module -e "import { variantChars } from './src/game/variant-chars.ts'; console.log(JSON.stringify({keys:Object.keys(variantChars).length,groups:Object.values(variantChars).filter(v=>v.length).length,pairs:Object.values(variantChars).flat().length}));"` | 只統計已手寫資料：169 個鍵、89 個非空群組、121 個排除對應，未產生或轉換字表 | 0 |
| `git diff --check` | 無空白錯誤 | 0 |

另以 `[IO.File]::ReadAllBytes`、嚴格 UTF-8 解碼與 CR 檢查驗證本次 6 個變更檔案：UTF-8 無 BOM、LF 全部通過，退出碼 0。同次執行 `git diff --check` 及 `git diff -- PLAN.md src/game/tiles.ts`，無空白錯誤，退出碼 0。

最終測試與建置均通過。停在第 2 階段，待審查。
