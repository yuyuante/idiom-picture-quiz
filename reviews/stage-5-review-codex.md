# 第 5 階段最終狀態審查（Codex）

審查日期：2026-12-02（Asia/Taipei）。狀態：待審查；尚未達到 PLAN.md 第 11 節 Blocker＝0、Major＝0 的放行門檻。

**結果：Blocker＝0、Major＝2、Minor＝2。**

本次審查工作目錄的實際最終檔案，包含尚未提交的圖片、選圖及測試更新；不是沿用先前「資料與提示詞部分」審查結論。專案內唯一寫入檔案為本報告，未執行任何 Git 指令，未修改實作、測試、圖片或選圖。測試及建置在系統暫存目錄的完整副本執行，避免在專案產生 dist、TypeScript 建置資訊或測試快取；副本包含現有 node_modules、data/raw 及 raw-images，沒有安裝套件。未啟用生圖工具或呼叫生圖服務。

## 實際指令與結果

所有命令經 Windows PowerShell 5.1 執行；Node.js v24.15.0。以下為本次實際執行結果，不是實作紀錄內的歷史結果。

| 指令／檢查 | 實際結果 | 退出碼 |
|---|---|---|
| `node --version`、`$PSVersionTable.PSVersion.ToString()` | v24.15.0；5.1.26100.9818 | 0（同一命令續跑下列同字異序檢查） |
| `npm test`（暫存副本） | 5 個測試檔通過；251 項通過、0 失敗、0 略過；耗時 27.16 秒 | 0 |
| `npm run build`（同一暫存副本） | TypeScript、Vite 建置成功；25 個模組；PWA 預快取 62 筆、1660.03 KiB | 0 |
| `node scripts/check-anagrams.ts`（原工作目錄，只讀） | 讀取 5489 筆原始詞目，檢查 50 題，同字異序 0 個 | 0 |
| PowerShell UTF-8 here-string 管線至 `node`，直接解壓並驗證本機物件檔 | 工作目錄題庫相較 HEAD~1 恰有 22 題不同、28 題全欄位相同；baseline.idioms 與 HEAD~1 題庫相等 | 0 |
| UTF-8 here-string 管線至 `node --input-type=module`，呼叫 `readSourceIdioms()` 並逐欄比對 | 5489 筆原始資料；22 題詞目、注音、釋義逐字相同，分類均為「主條成語」；50 個提示詞章節及摘要表全部對應題庫 | 0 |
| UTF-8 here-string 管線至 `node`，以 Node 內建型別移除載入字庫邏輯，再以 sharp 在記憶體重算選圖輸出 | 重現 03 題的「栘」及 21 題的「摩」干擾字；selection 50 鍵，50 張重算輸出全部逐位元組相等；50 張均為 512×512 且不超過 81920 位元組；正式圖片恰有 22 張不同、28 張相同 | 0 |
| UTF-8 here-string 管線至 `node`，以 SHA-256 檢查未替換 raw 圖片 | 基準共 156 筆雜湊；未替換題所涵蓋 57 張 raw PNG 全部與基準相等 | 0 |
| `rg -n` 檢索相關程式、測試與文件；`Get-Content -Encoding UTF8` 讀取規格、來源解析、選圖與生圖紀錄 | 確認下列問題位置及三項圖片測試的實際斷言 | 0 |
| `view_image` 逐張檢視 22 張替換後的 `public/images/<題號>.webp` | 22 張可讀取，均為新詞目相關構圖；第 40 題有下列 Major 問題 | 工具成功，無程序退出碼 |

執行過程中的診斷失敗也予以記錄：第一次嘗試以另一個執行程序使用前一程序的暫存路徑，因沙箱暫存位置不同，程序建立失敗（os error 267，沒有程序退出碼）；之後改在同一程序建立副本並依序執行 npm 指令。另一次記憶體載入診斷使用 `typescript.transpileModule`，因該安裝的介面未提供 `ModuleKind.CommonJS` 而退出 1；改用 Node 內建 `stripTypeScriptTypes` 後成功。這兩項沒有修改專案或調整測試斷言，亦非 npm test 或 build 失敗。

### 比對基準與變更範圍

直接讀取 `.git/HEAD`、其指向的 ref 與 zlib 壓縮物件，沒有呼叫 Git。每個讀取物件均重算 SHA-1 確認物件識別碼，沿 commit 的第一個 parent 取得 HEAD~1，再走訪 tree 讀取 blob。

- HEAD：`439f01d8ac39d158555645751116cbe0e286a116`。
- HEAD~1：`bfc438439b68a90707754c4db8fdd4a7fd79cc8a`。
- 恰有 22 題不同：03、05、06、10、11、13、16、18、19、21、25、28、31、34、35、36、39、40、43、45、47、48。
- 其餘 28 題：01、02、04、07、08、09、12、14、15、17、20、22、23、24、26、27、29、30、32、33、37、38、41、42、44、46、49、50。
- 28 題的每個 JSON 欄位值均相同，包括空白、換行、注音、釋義與來源網址；此處的逐字相同指欄位內容，不要求整份 JSON 排版相同。
- `data/stage-5-baseline.json` 中的 idioms 與真正 HEAD~1 題庫相等，排除僅憑自行保存的基準認定變更邊界。
- 22 題的新詞目與授權替換名單相符，題號及 image 路徑維持原位。
- selection 相較前版僅變更 16、28、34、36 題，均屬替換題；其他 28 題選圖未變。所有 50 個選定 PNG 都存在，沒有 redo。49 題具備 a、b；唯一缺 b 的 46 題為既有、未替換題。22 題新 a、b 共 44 張齊全。

## Blocker

無。

## Major

### M1：第 03 題把答案「移」的異體字「栘」當成干擾字

位置：`src/game/variant-chars.ts:52`、`src/game/similar-chars.ts:47`。

`variantChars['移']` 是空陣列，`similarChars['移']` 卻包含「栘」。實際呼叫 `buildTiles(第03題, idioms)`，得到 `{ index: 1, char: '栘', isAnswer: false }`。這不是只存在於候選字表的潛在問題，正式關卡已實際出現。

教育部《異體字字典》的 [移 A02925-007 研訂說明](https://dict.variants.moe.edu.tw/dictView.jsp?ID=31286&la=0&powerMode=2) 搜尋索引明示該異體今標準字體作「栘」；[栘條目](https://dict.variants.moe.edu.tw/dictView.jsp?ID=60338&la=0) 也交叉指向「移」之異體。前一頁本次直接開啟失敗，依據為官方頁面的搜尋索引，未宣稱即時頁面連線成功。此情況違反 PLAN.md 5.1「干擾字不得包含答案字的異體字或通行替代寫法」。

建議人工補上移／栘排除，從近似字表移除栘並補足兩個合法近似字，加入獨立明列的回歸案例，同時驗證近似字與其他題庫補字兩條路徑。現有測試從 variantChars 本身推導 forbidden，表內漏列時全部測試仍會通過；251 項通過不能證明這項規格成立。

另外實測第 21 題含 `{ index: 10, char: '摩', isAnswer: false }`，而磨的排除表亦為空。官方[摩條目](https://dict.variants.moe.edu.tw/dictView.jsp?ID=17891)在「消滅」義註明通磨，並非直接證明「磨杵」義可互換，因此不把它另列為已確認缺失；建議依專案對兼具其他字義者採保守排除的既有原則，一併人工釐清及記錄。

### M2：第 40 題已選圖在實景出現持矛人形，破壞草木／疑兵的關鍵對照

位置：`raw-images/selection.json` 第 40 題選 a；`public/images/40.webp`；`prompts/image-prompts.md:374`。

目視正式 WebP，想像泡泡外、實景山坡中央仍有持矛的人形剪影。核定構圖明訂「實景只有草叢與樹木」「不畫真的敵軍藏在草裡」，英文也要求實景無人。`raw-images/log.md` 第 40 題補圖紀錄已記載同一觀察；實際仍選用 a，且本次已證實它正是正式輸出的來源。

這會把將領誤認草木為敵軍的線索變成看見真實敵兵，影響看圖猜題的核心意義。建議由使用者重選符合構圖的候選圖；若無合格候選，按既定流程標為 redo、重生並重選，再重建該題 WebP。單純雜湊不同不足以驗收此項。

## Minor

### m1：三項圖片測試方向合理，但遺失基準筆數防線，也未涵蓋選圖與正式輸出的對應

位置：`src/data/stage-5.test.ts:60–80`。

相較 HEAD 中的圖片待重生版本，原本的「selection 與 50 張 public 不變」及「105 張 raw 不變」兩項，改為未替換 public 不變、替換 public 已變、未替換 raw 不變且新 a／b 存在三項。因使用者已授權重生與選圖，將「全部不變」改成「22 變／28 不變」是合理規格更新；原有資料替換與提示詞兩項測試未改，未發現為讓測試通過而刪除核心斷言、略過測試或放寬零命中規則。

但舊版的 `expect(files).toHaveLength(51)`、`expect(files).toHaveLength(105)` 沒有改成對應的新精確筆數檢查。未替換檔案的迴圈完全依賴 baseline.hashes：若基準漏掉一個未替換圖片，該圖就不再受保護。替換圖片的 `not.toBe(舊雜湊)` 也只證明改過；任意圖片或另一題圖片仍可通過。新 raw 測試只看路徑存在，不能辨識舊圖留在同一路徑。現有三項亦未保留 selection 的變更邊界檢查。

本次獨立檢查確認目前的 28 張 public、57 張未替換 raw 均正確保存，50 張 public 都與選圖重算結果一致，故此為測試保護不足，沒有將目前實體檔案誤判為不合格。建議明確斷言 public 基準涵蓋全部 50 題、受保護集合為指定 28 題；raw 基準筆數與實際受保護集合也應精確驗證；以 replacements 作為單一名單來源；再補 selection 鍵集合、未替換選圖不變、所選檔案有效與轉檔對應測試。第 80 行對 46-b 的例外永遠不會進入目前 22 題名單，可移除以免誤導。

### m2：最終狀態文件仍宣稱圖片尚未重生

位置：`PLAN.md:321`、`prompts/image-prompts.md:58`、`reviews/stage-5-implementation.md:36` 起。

上述文件仍稱 22 題圖片待重生、所有 public 圖片與 selection 不變、未執行圖片轉檔；現況已是 44 張新候選、22 張 public 更新及 4 題選圖變更。歷史實作紀錄可以保留，但缺少清楚的最終狀態補記，容易讓審查者使用錯誤驗收範圍。

建議更新 PLAN 與提示詞文件的當前狀態，並在實作紀錄附加新圖、最終選圖、轉檔、測試數 251 與待處理缺失的摘要。維持「待審查」，不要以本次測試通過取代使用者圖片驗收。

## 六項審查重點結論

| 重點 | 結論 |
|---|---|
| 50 題同字異序為 0 | 通過；全表 5489 筆，包含非主條，無白名單或限縮主條 |
| 其餘 28 題逐字相同 | 通過；與真正 HEAD~1 比對，不只比對 baseline |
| 22 題注音、釋義逐字等於 raw | 通過；以 XLSX 原始欄位讀取值比對，保留空白及換行 |
| 新答案字異體字不會成為干擾字 | 不通過；03 題移／栘有實際重現，見 M1 |
| 三項新測試合理且未放寬舊核心斷言 | 規格調整合理，資料、字庫、原文、同字異序及提示詞的核心檢查保留；圖片基準與選圖覆蓋仍有缺口，見 m1 |
| 提示詞與 selection 對應題庫 | 50 題詞目、章節、摘要與編號對應；50 張轉檔來源相等，但第 40 題構圖驗收不通過，狀態文字過期，見 M2、m2 |

## 關鍵檢查的可重現方式

以下均為本次已執行的唯讀檢查核心；不需要 Git 或新增套件。PowerShell 先設定 `[Console]::OutputEncoding = New-Object Text.UTF8Encoding($false); $OutputEncoding = [Console]::OutputEncoding`，再將 JavaScript 放入單引號 here-string 管線至 Node。

### HEAD~1 題庫比對（`@' … '@ | node`）

```js
const fs = require('node:fs'), z = require('node:zlib'), crypto = require('node:crypto');
const read = p => fs.readFileSync(p, 'utf8');
function object(id) {
  const b = z.inflateSync(fs.readFileSync('.git/objects/' + id.slice(0, 2) + '/' + id.slice(2)));
  if (crypto.createHash('sha1').update(b).digest('hex') !== id) throw Error('SHA-1 不符');
  return b.subarray(b.indexOf(0) + 1);
}
let head = read('.git/HEAD').trim();
if (head.startsWith('ref: ')) head = read('.git/' + head.slice(5)).trim();
const parent = object(head).toString().match(/^parent (\w+)/m)[1];
function file(commit, pathname) {
  let id = object(commit).toString().match(/^tree (\w+)/m)[1];
  for (const name of pathname.split('/')) {
    const b = object(id); let found = false;
    for (let i = 0; i < b.length;) {
      const s = b.indexOf(32, i), n = b.indexOf(0, s);
      const filename = b.subarray(s + 1, n).toString();
      const child = b.subarray(n + 1, n + 21).toString('hex'); i = n + 21;
      if (filename === name) { id = child; found = true; break; }
    }
    if (!found) throw Error(pathname);
  }
  return object(id);
}
const old = JSON.parse(file(parent, 'src/data/idioms.json'));
const now = JSON.parse(read('src/data/idioms.json'));
const changed = now.filter((x, i) => JSON.stringify(x) !== JSON.stringify(old[i]));
console.log(head, parent, changed.length, now.length - changed.length, changed.map(x => x.id));
console.log(JSON.stringify(JSON.parse(read('data/stage-5-baseline.json')).idioms) === JSON.stringify(old));
```

此方法適用於本次實際存在的 loose objects；若未來物件改為 pack，應調整讀取方式，不能把檔案不存在當成通過。

### 原始欄位比對（`@' … '@ | node --input-type=module`）

```js
import fs from 'node:fs';
import { readSourceIdioms } from './scripts/source-idioms.ts';
const source = readSourceIdioms();
const idioms = JSON.parse(fs.readFileSync('src/data/idioms.json'));
const baseline = JSON.parse(fs.readFileSync('data/stage-5-baseline.json'));
const candidates = JSON.parse(fs.readFileSync('data/candidates.json'));
const changed = idioms.filter((x, i) => JSON.stringify(x) !== JSON.stringify(baseline.idioms[i]));
for (const x of changed) {
  const c = candidates.candidates.find(y => y.text === x.text);
  const s = source.find(y => y.sourceNumber === c.sourceNumber);
  if (s.text !== x.text || s.zhuyin !== x.zhuyin || s.definition !== x.definition
    || s.category !== '主條成語') throw Error(x.id);
}
console.log(source.length, changed.length);
```

### 異體字重現（`@' … '@ | node`）

```js
const fs = require('node:fs'), path = require('node:path');
const { stripTypeScriptTypes } = require('node:module');
function url(p) {
  p = path.resolve(p); if (!p.endsWith('.ts')) p += '.ts';
  const code = stripTypeScriptTypes(fs.readFileSync(p, 'utf8'))
    .replace(/from\s+(['"])(\.\.?\/[^'"]+)\1/g,
      (_, q, s) => 'from ' + JSON.stringify(url(path.resolve(path.dirname(p), s))));
  return 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
}
(async () => {
  const { buildTiles } = await import(url('src/game/tiles.ts'));
  const idioms = JSON.parse(fs.readFileSync('src/data/idioms.json'));
  for (const [id, char] of [['03', '栘'], ['21', '摩']]) {
    console.log(id, buildTiles(idioms.find(x => x.id === id), idioms).find(t => t.char === char));
  }
})();
```

未執行 npm audit、安裝套件、E2E 或重新生圖。本次範圍依指定聚焦第 5 階段資料、圖片與測試；PLAN 第 11 節另列 E2E 為第 4 階段要求。本報告不宣稱已重新驗證瀏覽器、離線流程或替使用者完成逐圖驗收。

最終計數：**Blocker＝0／Major＝2／Minor＝2**。依 PLAN.md 第 11 節停止於待審查，不建議放行下一階段。
