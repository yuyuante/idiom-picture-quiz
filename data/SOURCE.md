# 題庫來源與正文核對

狀態：待審查。下載與核對日期：2026-12-01（Asia/Taipei）。

- 官方入口：[教育部國語辭典公眾授權網](https://language.moe.gov.tw/001/Upload/Files/site_content/M0001/respub/index.html)。
- 官方下載頁：[《成語典》資料下載](https://language.moe.gov.tw/001/Upload/Files/site_content/M0001/respub/dict_idiomsdict_download.html)。
- 資料版本：`dict_idioms_2020_20260929`。官方下載頁明列此版本，ZIP 與 XLSX 檔名相同。
- [原始 ZIP](https://language.moe.gov.tw/001/Upload/Files/site_content/M0001/respub/download/dict_idioms_2020_20260929.zip)：HTTP 200，只含 `dict_idioms_2020_20260929.xlsx`。
- ZIP SHA-256：`33dc230ceb126cccfe3dc6e17e3b38b99618b8d6c6ff85ee911493065dc2850e`。
- XLSX SHA-256：`fa4395e9a94288b1f21266d3a5121b6c4d6709f22edb8e0f99bdf04df8d26f83`。
- 官方使用說明由同一入口提供：[idiomsdict_10409.pdf](https://language.moe.gov.tw/001/Upload/Files/site_content/M0001/respub/idiomsdict_10409.pdf)，HTTP 200。ZIP 沒有附 PDF，另循入口連結下載。
- PDF SHA-256：`ce154de2a9fb1eee4a591d2fa0d8cef2437f82e72d21fecdd5098d85d81ac8ad`。原檔逐位元組複製至 `public/license/idioms-usage.pdf`，未修改。
- 授權：[CC BY-ND 臺灣 3.0](http://creativecommons.org/licenses/by-nd/3.0/tw/legalcode)。姓名標示見 `public/license/attribution.txt`。

## 原始欄位與核對方式

工作表「成語資料」範圍 `A1:V5490`，含 1 列標題、5489 筆資料。A 欄「編號」、B 欄「成語」、C 欄「注音」、E 欄「釋義」、V 欄「主條成語／非主條成語」。

以詞目完全相同查找原始資料。50 題與 6 題遞補皆唯一匹配，V 欄皆為「主條成語」。再逐筆呼叫官方 `idiomList.jsp?idiom=<詞目>&qTp=1`，限定正文檢索，擷取文字完全相同的條目連結。56 筆皆有唯一正文 ID，未採用附錄、參考語料或修訂本參考資料。

原始 A 欄是資料編號，不能一律當作網站 ID。例如「一箭雙鵰」資料編號 1554、正文 ID 1555；「鷸蚌相爭」資料編號 1470、正文 ID 1471；「破釜沉舟」資料編號 1714、正文 ID 1718。兩種編號及工作表列號分別保留於 `candidates.json`。

只解析 ZIP、XML 與 XLSX 格式跳脫。依共享字串索引取值、依順序串接富文字的文字節點，單次解碼 `_xHHHH_`。不修剪欄位、不正規化空白或換行、不改寫釋義、不轉換簡繁。JSON 中的 `\r` 與 `\n` 是原始換行的序列化表示。

初次線上核對：`node scripts/check-candidates.ts`。為防止覆寫，已有 `data/candidates.json` 時會停止。正式建置：`npm run data`，離線讀取上述原始 XLSX，先檢查 SHA-256，再依已核對名單對應資料編號與正文 ID。

## 來源網址確認

2026-12-01 實際開啟以下 3 個條目，頁面詞目與 ID 相符，標題及導覽分類均為「正文」：

| 詞目 | 正文 ID | 已確認網址 |
|---|---|---|
| 畫蛇添足 | 23 | https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=23 |
| 水滴石穿 | 179 | https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=179 |
| 一箭雙鵰 | 1555 | https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=1555 |

採用格式：`https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=<entryId>`。不指定基礎版或進階版參數；題庫內容一律來自下載資料原文。

## 預定關卡與正文 ID 對照（第 5 階段；待審查）

| 關卡 | 詞目 | 正文 ID |
|---|---|---|
| 01 | 畫蛇添足 | 23 |
| 02 | 對牛彈琴 | 47 |
| 03 | 愚公移山 | 267 |
| 04 | 井底之蛙 | 380 |
| 05 | 夜郎自大 | 29 |
| 06 | 魚目混珠 | 350 |
| 07 | 盲人摸象 | 320 |
| 08 | 掩耳盜鈴 | 2 |
| 09 | 畫龍點睛 | 382 |
| 10 | 投鼠忌器 | 71 |
| 11 | 揠苗助長 | 56 |
| 12 | 自相矛盾 | 89 |
| 13 | 濫竽充數 | 54 |
| 14 | 胸有成竹 | 9 |
| 15 | 如魚得水 | 187 |
| 16 | 精衛填海 | 1195 |
| 17 | 雪中送炭 | 135 |
| 18 | 按圖索驥 | 158 |
| 19 | 三人成虎 | 683 |
| 20 | 九牛一毛 | 343 |
| 21 | 磨杵成針 | 1008 |
| 22 | 一箭雙鵰 | 1555 |
| 23 | 騎虎難下 | 70 |
| 24 | 抱薪救火 | 154 |
| 25 | 作繭自縛 | 642 |
| 26 | 葉公好龍 | 486 |
| 27 | 對症下藥 | 277 |
| 28 | 請君入甕 | 365 |
| 29 | 驚弓之鳥 | 17 |
| 30 | 杯水車薪 | 119 |
| 31 | 螳螂捕蟬 | 1096 |
| 32 | 杞人憂天 | 37 |
| 33 | 鷸蚌相爭 | 1471 |
| 34 | 虎頭蛇尾 | 129 |
| 35 | 吹毛求疵 | 68 |
| 36 | 守口如瓶 | 426 |
| 37 | 指鹿為馬 | 11 |
| 38 | 囫圇吞棗 | 4 |
| 39 | 毛遂自薦 | 291 |
| 40 | 草木皆兵 | 20 |
| 41 | 紙上談兵 | 50 |
| 42 | 負荊請罪 | 46 |
| 43 | 如虎添翼 | 1211 |
| 44 | 圖窮匕見 | 806 |
| 45 | 聞雞起舞 | 366 |
| 46 | 削足適履 | 873 |
| 47 | 臨渴掘井 | 240 |
| 48 | 張冠李戴 | 388 |
| 49 | 黔驢技窮 | 356 |
| 50 | 東施效顰 | 176 |

| 遞補順序 | 詞目 | 正文 ID |
|---|---|---|
| 1 | 一丘之貉 | 3 |

## 第 2 階段歷史紀錄與停止點

替換 0 題。原 50 題全部符合正文條件，6 題遞補均未使用。未觸發第 6.2 節替換名單確認停止點，可繼續第 2 階段題庫建置。第 2 階段本機提交後停止，等待 Claude Code CLI 審查，不進入第 3 階段。

## 第 5 階段：同字異序排除與替換

2026-12-02 使用者維持原排除規則，追加第 25、28、35、36 題替換，規格改為共 22 題原位替換、其餘 28 題全欄位不變。先前 4 組命中因此排除；同字異序零命中斷言不變。正式題庫依核對名單重新產生，驗證結果見 reviews/stage-5-implementation.md。

狀態：待審查。2026-12-02 使用者已明確指定並授權 22 題原位替換，無須再等待替換名單確認。本階段依指示不生圖、不操作 Git、不跑 npm audit。

排除規則：以原始 XLSX 全部 5489 筆 B 欄詞目比對，包含主條與非主條。若另一詞目也是四字，且排序後的四字及各字出現次數相同、原順序不同，則排除。相同詞目、換一字的說法（例如刻舟求劍／刻船求劍）不排除。不做簡繁、異體或空白正規化。檢查範圍為原始檔正式詞目，不從典源引文任意擷取四字片段。

注音及釋義仍由原始 C／E 欄逐字輸出；網站 entryId 另行核對，並非來自 A 欄。直接 fetch 官方檢索頁因 DNS ENOTFOUND 失敗；改以網頁搜尋工具取得官方正文頁索引，核對標題、詞目及 URL ID。以下為實際確認的官方正文 URL，非依原始編號推測；搜尋索引不是本日即時 HTTP 200 證明。愚公移山、夜郎自大、魚目混珠、投鼠忌器另有第 2 階段既存核對紀錄。

| 關卡 | 原詞目 | 新詞目 | 原始 A 欄編號 | 工作表列號 | 官方正文 ID 與來源 |
|---|---|---|---|---|---|
| 03 | 守株待兔 | 愚公移山 | 267 | 268 | [267](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=267) |
| 05 | 亡羊補牢 | 夜郎自大 | 29 | 30 | [29](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=29) |
| 06 | 狐假虎威 | 魚目混珠 | 350 | 351 | [350](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=350) |
| 10 | 鶴立雞群 | 投鼠忌器 | 71 | 72 | [71](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=71) |
| 11 | 刻舟求劍 | 揠苗助長 | 56 | 57 | [56](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=56) |
| 13 | 望梅止渴 | 濫竽充數 | 54 | 55 | [54](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=54) |
| 16 | 水滴石穿 | 精衛填海 | 1195 | 1196 | [1195](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=1195) |
| 18 | 錦上添花 | 按圖索驥 | 158 | 159 | [158](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=158) |
| 19 | 打草驚蛇 | 三人成虎 | 683 | 684 | [683](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=683) |
| 21 | 杯弓蛇影 | 磨杵成針 | 1008 | 1009 | [1008](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=1008) |
| 31 | 南轅北轍 | 螳螂捕蟬 | 1096 | 1097 | [1096](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=1096) |
| 34 | 塞翁失馬 | 虎頭蛇尾 | 129 | 130 | [129](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=129) |
| 39 | 破釜沉舟 | 毛遂自薦 | 291 | 292 | [291](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=291) |
| 40 | 臥薪嘗膽 | 草木皆兵 | 20 | 21 | [20](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=20) |
| 43 | 完璧歸趙 | 如虎添翼 | 1211 | 1212 | [1211](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=1211) |
| 45 | 買櫝還珠 | 聞雞起舞 | 366 | 367 | [366](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=366) |
| 47 | 緣木求魚 | 臨渴掘井 | 240 | 241 | [240](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=240) |
| 48 | 班門弄斧 | 張冠李戴 | 388 | 389 | [388](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=388) |

| 25 | 走馬看花 | 作繭自縛 | 642 | 643 | [642](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=642) |
| 28 | 老馬識途 | 請君入甕 | 365 | 366 | [365](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=365) |
| 35 | 螳臂當車 | 吹毛求疵 | 68 | 69 | [68](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=68) |
| 36 | 狗尾續貂 | 守口如瓶 | 426 | 427 | [426](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=426) |

追加 4 題於 2026-12-02 透過網頁搜尋工具核對官方頁標題「[正文]」、詞目及 URL ID。未採用修訂本參考資料或應用小故事，未依原始編號推算，亦不宣稱本日即時 HTTP 200。

如虎添翼（1211）與張冠李戴（388）的網站 ID 等於原始資料編號。官方網址曾以負號 ID（-1217、-389）出現，經 2026-12-02 核對，正數 ID 的頁面標題、注音與釋義相符，改用正數 ID。

重現：`node scripts/check-candidates.ts --verify` 離線核對原始資料與既存網站 ID 紀錄，不宣稱重新連線；`npm run data -- --write` 依本次授權覆寫題庫，不呼叫 Git；`node scripts/check-anagrams.ts` 掃描現行 50 題。缺 XLSX 時同字異序腳本明確略過、退出碼 2，對應原始資料測試明確略過；檔案雜湊不符則失敗，不當作缺檔略過。

原備選中魚目混珠、投鼠忌器、愚公移山、夜郎自大已採用；雞鳴狗盜有同字異序說法而移出，保留一丘之貉。其餘 28 題以修改前 data/stage-5-baseline.json 全欄位比對，22 題保留題號與 image 路徑。selection.json 及既有 PNG／WebP 不變；22 題均標為圖片待重生，詳見 reviews/stage-5-implementation.md。

## 第 9、10 階段：同字異序改為接受（2026-12-06）

使用者改規則：同字異序說法不再排除，改為接受《成語典》全表（含非主條）內同字集的詞目。build-idioms.ts 為每題寫入 accepted 清單；加回 22 題第 5 階段替換題與雞鳴狗盜，另新增 33 題。詳見 reviews/stage-9-implementation.md。

## 第 11 階段：具象第 4 批（2026-12-06）

新增 128 至 160 共 33 題，皆為成語典主條，entryId 與列號見 data/candidates.json。同字異序說法已由 accepted 欄位記錄。詳見 reviews/stage-9-implementation.md。
