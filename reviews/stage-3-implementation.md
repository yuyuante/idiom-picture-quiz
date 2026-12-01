# 第 3 階段實作紀錄

狀態：待審查（僅執行 7.1、7.2）。

## 執行範圍

- 已讀取 `AGENTS.md`、`PLAN.md` 第 7 節及第 11 節。
- 以 `src/data/idioms.json` 的 50 題為依據，撰寫 `prompts/image-prompts.md`。
- 依本次使用者指示，不產生圖片，不執行 `git add` 或 `git commit`。本次為階段內停止點，未進行第 3 階段結束驗收或提交。
- 未安裝套件，未使用外部圖像 API 或文字處理套件。

## 7.1 生圖前檢查

| 項目 | 實際結果 |
|---|---|
| 指令 | `codex features list` |
| 功能狀態 | `image_generation                         stable             true` |
| 指令退出碼 | 0 |
| 本工作階段內建生圖工具 | 工具清單包含 `image_gen__imagegen`，亦可經 `functions.exec` 存取 `tools.image_gen__imagegen`；僅確認清單，未呼叫 |
| `CODEX_HOME` | 未設定 |
| `USERPROFILE` | `C:\Users\user` |
| 預期原始圖片輸出目錄 | `C:\Users\user\.codex\generated_images` |
| 路徑限制 | 尚未生圖，沒有實際輸出路徑；未來以工具實際回報為準，這次未建立輸出目錄 |
| 檢查結論 | 功能開關及工具清單檢查通過；未測試生圖執行或額度 |

CLI 同時回報兩項警告：無法清理過期 arg0 暫存目錄，以及無法建立 PATH 別名，原因均為「存取被拒（os error 5）」。功能清單仍正常列出，退出碼為 0，未更動權限或環境設定。

環境確認實際執行：

```powershell
if (Test-Path Env:CODEX_HOME) { Write-Output ('CODEX_HOME=' + $env:CODEX_HOME) } else { Write-Output 'CODEX_HOME 未設定' }
Write-Output ('USERPROFILE=' + $env:USERPROFILE)
```

第二次執行功能檢查時，實際使用以下指令擷取功能行並明確回報退出碼：

```powershell
$featureLines = codex features list
$featureExitCode = $LASTEXITCODE
$featureLines | Select-String '^image_generation\s'
Write-Output ('codex features list 退出碼=' + $featureExitCode)
exit $featureExitCode
```

## 7.2 提示詞與構圖

檔案：`D:\code\idiom-picture-quiz\prompts\image-prompts.md`。

- 開頭為 50 題摘要表：題號、成語、一句話構圖。
- 01 至 50 各有正體中文構圖說明及英文提示詞；題號、成語與資料逐題一致。
- 構圖列出人物或動物、物件、動作與辨識線索；無人物的場景直接描述物件及動態。
- 每段英文提示詞以 `PLAN.md` 7.2 的完整風格前綴開頭，逐題再明示禁止文字、招牌、題字、印章及浮水印。
- 典故題補上可辨識的道具、角色關係或事件。例如負荊請罪的老將背荊請罰、完璧歸趙的完整玉璧回到同一原主、圖窮匕見的卷尾露匕、班門弄斧的新手與巧匠作品對比、黔驢技窮的徒勞踢腿與老虎進逼、東施效顰的刻意模仿。
- 需表達想像、前後事件或錯誤宣稱的題目，使用無字想像小景、雙聯畫或物件對照；仍待使用者評估是否容易辨識。

## 實際檢查與結果

寫入前執行 `git status --short`、`git ls-files -- prompts/image-prompts.md`、`git ls-files -- reviews/stage-3-implementation.md` 及 `Test-Path`：工作目錄乾淨，兩個目標檔案均不存在，未覆寫既有未追蹤檔案。相關 shell 呼叫退出碼為 0。

以 PowerShell 指令區塊讀取 JSON 及 Markdown，執行下列 10 項斷言。未新增或修改專案測試。

| 檢查 | 結果 |
|---|---|
| JSON 恰有 50 題 | 通過 |
| 構圖章節恰有 50 題 | 通過 |
| 摘要表恰有 50 題，且位於檔案開頭 | 通過 |
| 章節題號、成語依序符合 JSON | 通過 |
| 摘要題號、成語依序符合 JSON | 通過 |
| 構圖說明與英文提示詞各 50 段 | 通過 |
| 50 段英文均使用精確風格前綴 | 通過 |
| 50 段英文均明示禁止題字、招牌及浮水印 | 通過 |
| UTF-8 無 BOM | 通過 |
| 僅使用 LF 換行 | 通過 |

實際執行的資料與段落讀取指令如下；其後以 `$checks` 逐項斷言、計數，任一失敗即 `exit 1`，全部通過則 `exit 0`：

```powershell
$idioms = Get-Content -Raw -Encoding UTF8 src/data/idioms.json | ConvertFrom-Json
$promptText = [System.IO.File]::ReadAllText($promptPath, [System.Text.Encoding]::UTF8)
$promptBytes = [System.IO.File]::ReadAllBytes($promptPath)
$headings = @([regex]::Matches($promptText, '(?m)^## (\d{2}) (.+)$'))
$tableRows = @([regex]::Matches($promptText, '(?m)^\| (\d{2}) \| ([^|]+) \| ([^|]+) \|$'))
$englishPrompts = @([regex]::Matches($promptText, '(?m)^Flat vector illustration,.+$'))
```

首次檢查結果：7 項通過、3 項失敗，退出碼 1。原因是檢查指令把 `ConvertFrom-Json` 回傳陣列再包入 `@(...)`，造成外層計數及逐題存取錯誤。修正資料讀取方式，保留原有 10 項斷言後重跑：10 項通過、0 項失敗，退出碼 0。沒有為配合檢查而修改題目資料或放寬斷言。

本次只新增文件，未執行 `npm run build`、`npm test` 或 `npm run test:e2e`；上述數字是文件檢查結果，不是專案測試通過數。

## 停止原因

依 `PLAN.md` 7.2 第 4 點及第 11 節「7.1 檢查、7.2 提示詞」停止點，50 題寫入後停止，等待使用者審核構圖。

無工具缺失停止原因。圖片產生數：0。未進入 7.3、挑圖、轉檔或圖片驗收；未執行 git add、git commit 或 git push。

## 7.3 生圖

狀態：待審查。記錄時間：2026-12-02T00:52:11+08:00。

- 使用者已審核通過全部 50 條 v1 構圖，本次使用英文提示詞原文呼叫內建生圖工具。
- 完成張數：目前 raw-images/ 有 1 張候選；本次工具產生 1 張，本次複製 0 張。現有 01-a.png 由本次操作以外的來源新增，未覆寫。
- 失敗或拒絕題號：無生圖失敗或拒絕；01-a 複製準備未成功，建立 raw-images/ 時因目錄已存在退出碼 1。
- 未完成題號：01（缺 b）、02 至 50（缺 a、b）。詳細原始路徑及缺少候選記於 raw-images/log.md。
- 停止原因：生圖期間偵測到其他來源新增同名候選與紀錄，避免重複生圖及交錯寫入。未反覆重試。
- 實際檢查指令：`Get-ChildItem raw-images -Force`、`Get-Content -Encoding UTF8 -Raw raw-images/log.md`、`git status --short`；退出碼均為 0。未執行專案測試，測試通過數及失敗數不適用。
- 未執行 git add 或 git commit。停止於 7.3，未建立 selection.json；等待使用者處理並填寫 raw-images/selection.json。

補充觀察（2026-12-02T00:52:31+08:00）：停止後再次執行 `Get-ChildItem raw-images -File`，已出現 01-b.png；目前觀察到 2 張候選，缺少 02 至 50 共 98 張。顯示其他來源仍在寫入，以上數量均為各次檢查當下快照。本次維持停止。檢查及紀錄指令退出碼 0。

### 本次生圖結果

狀態：待審查（等待使用者挑圖）。

- 使用者已審核通過全部 50 條構圖，使用 `prompts/image-prompts.md` 的 v1 英文提示詞原文；每張獨立呼叫內建 `image_gen__imagegen`，未改寫提示詞。
- 開始前檢查：`raw-images/` 與 `raw-images/log.md` 均不存在，既有候選圖片 0 張。
- 完成張數：99 張。01–45、47–50 題各 2 張；46 題僅有 `46-a.png`。
- 失敗或拒絕題號：46（削足適履），`46-b.png` 遭拒絕。工具回傳 HTTP 400，`moderation_blocked`，安全分類 `violence`，發生於輸入審核。請求識別碼：`f3206d72-a16c-4ad6-b365-efc1d59ee449`。未重試、未改提示詞，依使用者規則跳過並繼續 47–50 題。
- 其餘工具錯誤：0。HTTP 429 或額度不足：0。重試：0 次。
- 每張依工具實際回報的原始路徑複製，保留原檔；複製前檢查目的檔不存在，並使用 `[System.IO.File]::Copy($source, $dest, $false)` 禁止覆寫。
- 每張複製後即更新 `raw-images/log.md`，含原始路徑、提示詞版本 v1、工具回傳後複製時的時間（含時區）。此時間為本機記錄，工具未另提供產生時間欄位。
- 未自行評圖、重生或選圖。未執行 `git add`、`git commit` 或 `git push`。
- 停止原因：50 題皆已嘗試，99 張保存；46-b 拒絕並保留缺件。依 7.3 第 4 點及使用者指示停止，等待使用者填寫 `raw-images/selection.json`。該檔尚不存在，未代填，未進入 7.5 轉檔。

### 實際指令與檢查結果

讀取文件使用 `Get-Content -Raw -Encoding UTF8` 與 `[System.IO.File]::ReadAllText(...)`；清點使用 `Test-Path`、`Get-ChildItem`、`git status --short`。首次合併讀取指令退出碼 1：包含不存在的 `raw-images/` 列目錄，且 PowerShell 預設文字解碼顯示亂碼；改用 UTF-8 並以 `Test-Path` 判斷後，讀取指令退出碼均為 0。未以錯誤解碼的內容取得生圖提示詞。

保存使用 `[System.IO.File]::Copy(..., $false)`；紀錄使用 `[System.IO.File]::AppendAllText(..., (New-Object System.Text.UTF8Encoding($false)))`。99 次保存指令退出碼均為 0。

實際執行以下 PowerShell 檢查區塊：通過 7 項、失敗 0 項、退出碼 0。99 張副本的 SHA256 均與記錄的原始檔一致。這是檔案與紀錄檢查，未進行圖片內容評分。未執行 `npm run build`、`npm test` 或 `npm run test:e2e`；本次為 7.3 階段內挑圖停止點。

```powershell
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$log = [System.IO.File]::ReadAllText((Join-Path (Get-Location) 'raw-images/log.md'))
$rows = @([regex]::Matches($log, '(?m)^\| (\d{2}-[ab]\.png) \| ([^|]+) \| v1 \| ([^|]+) \|$'))
$expected = @(1..50 | ForEach-Object { $id = '{0:D2}' -f $_; $id + '-a.png'; if ($id -ne '46') { $id + '-b.png' } })
$files = @(Get-ChildItem -LiteralPath raw-images -Filter '*.png' -File)
$checks = [ordered]@{}
$checks['候選檔名恰為 99 張，僅缺 46-b.png'] = ($files.Count -eq 99 -and @(Compare-Object @($expected | Sort-Object) @($files.Name | Sort-Object)).Count -eq 0)
$checks['紀錄恰有 99 筆，與候選檔名一致'] = ($rows.Count -eq 99 -and @(Compare-Object @($expected | Sort-Object) @($rows | ForEach-Object { $_.Groups[1].Value } | Sort-Object)).Count -eq 0)
$hashesMatch = $true
$pngSignatures = $true
$timesValid = $true
foreach ($row in $rows) {
    $name = $row.Groups[1].Value
    $source = $row.Groups[2].Value.Trim()
    $dest = Join-Path (Get-Location) ('raw-images/' + $name)
    if (-not (Test-Path -LiteralPath $source)) { $hashesMatch = $false; continue }
    if ((Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash -ne (Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash) { $hashesMatch = $false }
    $bytes = [System.IO.File]::ReadAllBytes($dest)
    if ($bytes.Length -lt 8 -or [BitConverter]::ToString($bytes, 0, 8) -ne '89-50-4E-47-0D-0A-1A-0A') { $pngSignatures = $false }
    $parsed = [DateTimeOffset]::MinValue
    if (-not [DateTimeOffset]::TryParse($row.Groups[3].Value.Trim(), [ref]$parsed)) { $timesValid = $false }
}
$checks['99 張原始檔存在且 SHA256 與副本一致'] = $hashesMatch
$checks['99 張均有 PNG 檔頭'] = $pngSignatures
$checks['99 筆均為 v1，時間可解析'] = $timesValid
$checks['99 筆原始路徑不重複'] = (@($rows | ForEach-Object { $_.Groups[2].Value.Trim() } | Sort-Object -Unique).Count -eq 99)
$checks['46-b 拒絕原因已記錄'] = ($log.Contains('46-b.png') -and $log.Contains('moderation_blocked') -and $log.Contains('violence'))
$passed = 0
$failed = 0
foreach ($item in $checks.GetEnumerator()) { if ($item.Value) { $passed++; Write-Output ('通過：' + $item.Key) } else { $failed++; Write-Output ('失敗：' + $item.Key) } }
Write-Output ('檢查結果：通過 ' + $passed + '，失敗 ' + $failed)
Write-Output ('selection.json 存在=' + (Test-Path -LiteralPath raw-images/selection.json))
if ($failed -gt 0) { exit 1 }
exit 0
```

文件檢查紀錄：首次 3 項通過、1 項失敗，退出碼 1。原因是操作期間有其他來源追加較早的 7.3 紀錄，使本次追加後出現兩個同名二級標題。保留較早的快照內容，僅將本次新增標題改為其下的「本次生圖結果」，未刪除紀錄或放寬原檢查條件。

文件檢查重跑結果：4 項通過、0 項失敗、退出碼 0；實際指令如下。與前述 7 項圖片檢查分開計數。

```powershell
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$passed = 0
$failed = 0
foreach ($name in @('raw-images/log.md', 'reviews/stage-3-implementation.md')) {
    $bytes = [System.IO.File]::ReadAllBytes((Join-Path (Get-Location) $name))
    $bom = $bytes.Length -ge 3 -and $bytes[0] -eq 239 -and $bytes[1] -eq 187 -and $bytes[2] -eq 191
    $strict = New-Object System.Text.UTF8Encoding($false, $true)
    $content = $strict.GetString($bytes)
    if ($bom -or $content.Contains("`r")) { $failed++; Write-Output ('失敗：' + $name) } else { $passed++; Write-Output ('通過：UTF-8 無 BOM、LF：' + $name) }
}
$review = [System.IO.File]::ReadAllText((Join-Path (Get-Location) 'reviews/stage-3-implementation.md'))
if ([regex]::Matches($review, '(?m)^## 7\.3 生圖$').Count -eq 1) { $passed++; Write-Output '通過：7.3 生圖小節恰有 1 節' } else { $failed++ }
$log = [System.IO.File]::ReadAllText((Join-Path (Get-Location) 'raw-images/log.md'))
if ([regex]::Matches($log, '(?m)^\| \d{2}-[ab]\.png \|').Count -eq 99 -and $log.Contains('狀態：待審查') -and $log.Contains('未完成圖片：46-b.png')) { $passed++; Write-Output '通過：99 筆圖片紀錄與待審查狀態' } else { $failed++ }
Write-Output ('文件檢查：通過 ' + $passed + '，失敗 ' + $failed)
if ($failed -gt 0) { exit 1 }
git status --short
exit $LASTEXITCODE
```

## 7.5 轉檔

狀態：待審查。依本次使用者指示，使用 Claude 暫選結果；問題保留於 `reviews/pending-decisions.md`，待使用者早上決定。7.6 圖片內容驗收待使用者逐張確認。

### 實作與範圍

- 安裝允許清單內的開發相依套件 `sharp@0.35.6`。
- 新增 `scripts/build-images.ts`。檢查根值、01–50 全部鍵、多餘題號、redo、單一小寫候選字母及候選一般檔案存在性。彙整問題，命令列退出碼 1；檢查失敗不建立或改動輸出。
- 縮為 512×512 WebP，品質依序 80、70、60、50，超過 81,920 位元組才降低品質。品質 50 仍超限時列出題號及大小，退出碼 1，由使用者決定是否重生。全部壓縮成功後才寫檔。
- 新增 `scripts/build-images.test.ts`，20 項測試。涵蓋缺鍵、redo、無效字母、候選不存在、候選為目錄、根值及多餘題號。四類必要錯誤另以真正 Node 子行程確認退出碼 1、沒有成功輸出且既有圖片不變。
- 本批全數品質 80；未觸發品質下降或品質 50 超限。本次測試未直接驗證這兩條壓縮分支。

### 實際指令與結果

執行環境：Windows PowerShell 5.1（5.1.26100.9818）、Node v24.15.0、npm 11.13.0。npm 指令分別執行，並以下列形式回傳實際退出碼；安裝、測試、建置分別使用 `$installExitCode`、`$testExitCode`、`$buildExitCode`。

```powershell
npm run images
$imagesExitCode = $LASTEXITCODE
Write-Output ('npm run images 退出碼=' + $imagesExitCode)
exit $imagesExitCode
```

| 實際指令 | 結果摘要 | 退出碼 |
|---|---|---:|
| `npm install --save-dev sharp` | 新增 4 個套件，稽核 372 個套件；回報 4 項中度弱點，未執行自動修復 | 0 |
| `npm run images` | 50 張通過、0 張失敗；全數品質 80 | 0 |
| `npm test` | 3 個測試檔通過；231 項通過、0 項失敗；25.97 秒 | 0 |
| `npm run build` | TypeScript、Vite 建置成功；PWA 預快取 56 筆、1540.11 KiB | 0 |
| `Get-FileHash raw-images/selection.json`（轉檔前後） | SHA256 相同，見下方 | 0 |
| `git diff --stat`、`git status --short` | 套件檔修改；腳本、測試及圖片未追蹤；未暫存或提交 | 0 |

selection.json 前後 SHA256：`2199AAD734C2859D25B81B81B6F74CA5957626935A589AEBE330D97DC80536DA`。

額外圖片及格式檢查：以 PowerShell here-string 將 JavaScript 管線傳入 `node --input-type=module`，末尾執行 `exit $LASTEXITCODE`。實際檢查核心如下；50 張圖片通過、0 張失敗；4 個程式碼與套件檔案格式通過、0 個失敗；退出碼 0。

```javascript
import { readdirSync, statSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
const names = readdirSync('public/images');
if (names.length !== 50) throw new Error('圖片數量不符');
let total = 0;
for (let i = 1; i <= 50; i++) {
  const name = String(i).padStart(2, '0') + '.webp';
  const path = 'public/images/' + name;
  const metadata = await sharp(path).metadata();
  const size = statSync(path).size;
  if (metadata.format !== 'webp' || metadata.width !== 512 || metadata.height !== 512 || size > 81920) throw new Error(name);
  total += size;
}
console.log('圖片檢查：通過 50 張，失敗 0 張；總計 ' + total + ' 位元組；平均 ' + (total / 50).toFixed(2) + ' 位元組');
for (const path of ['scripts/build-images.ts', 'scripts/build-images.test.ts', 'package.json', 'package-lock.json']) {
  const bytes = readFileSync(path);
  if ((bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191) || bytes.includes(13)) throw new Error(path);
}
console.log('格式檢查：通過 4 個檔案，失敗 0 個');
```

指令失敗與修正紀錄：

- 初次 `Get-Content -Raw` 以預設解碼顯示亂碼，退出碼 0；改用 `-Encoding UTF8` 正確讀取。第二次批次讀取包含不存在的 `tsconfig.node.json`，退出碼 1；後續讀取實際的 `tsconfig.json`，退出碼 0。
- 初次額外檢查使用 `node --input-type=module -e`，PowerShell 5.1 傳遞引數移除內部雙引號，發生 SyntaxError，退出碼 1，未執行檢查。改用 here-string 管線後通過、退出碼 0，但中文顯示問號；設定 `$OutputEncoding` 及 `[Console]::OutputEncoding` 為 UTF-8 後重跑，中文正常、檢查通過、退出碼 0。
- 初次追加文件使用含巢狀 here-string 的 PowerShell 指令，解析失敗，退出碼 1，未寫入；改用 `apply_patch` 追加。沒有修改圖片或放寬檢查。

### 每張位元組數

以下為 `npm run images` 實際輸出。全部為 512×512，品質 80。

| 檔案 | 位元組 |
|---|---:|
| 01.webp | 20002 |
| 02.webp | 14676 |
| 03.webp | 20548 |
| 04.webp | 13818 |
| 05.webp | 24966 |
| 06.webp | 26474 |
| 07.webp | 14348 |
| 08.webp | 25006 |
| 09.webp | 23950 |
| 10.webp | 11844 |
| 11.webp | 11580 |
| 12.webp | 20424 |
| 13.webp | 35460 |
| 14.webp | 18092 |
| 15.webp | 22600 |
| 16.webp | 13234 |
| 17.webp | 29240 |
| 18.webp | 62704 |
| 19.webp | 22720 |
| 20.webp | 23608 |
| 21.webp | 18390 |
| 22.webp | 13544 |
| 23.webp | 23790 |
| 24.webp | 24510 |
| 25.webp | 24358 |
| 26.webp | 53630 |
| 27.webp | 17076 |
| 28.webp | 22240 |
| 29.webp | 12806 |
| 30.webp | 24064 |
| 31.webp | 20332 |
| 32.webp | 24910 |
| 33.webp | 30374 |
| 34.webp | 21944 |
| 35.webp | 21204 |
| 36.webp | 22230 |
| 37.webp | 31496 |
| 38.webp | 14136 |
| 39.webp | 42004 |
| 40.webp | 20220 |
| 41.webp | 44918 |
| 42.webp | 28404 |
| 43.webp | 30116 |
| 44.webp | 30854 |
| 45.webp | 22550 |
| 46.webp | 15954 |
| 47.webp | 30038 |
| 48.webp | 32750 |
| 49.webp | 24080 |
| 50.webp | 28732 |

總計：1,226,948 位元組。平均：24,538.96 位元組。最大：18.webp，62,704 位元組。50 張均未超過單張上限 81,920 位元組，平均值僅供參考。

未修改 selection.json，未重新生圖，未執行 git add、git commit 或 git push。僅依本次授權追加既有實作紀錄，未覆寫其他既有未追蹤檔案。依使用者指示停止，不進入第 4 階段。結果：7.5 待審查；7.6 待使用者逐張確認。

