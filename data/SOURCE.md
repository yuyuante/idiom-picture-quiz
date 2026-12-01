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

重現核對：`node scripts/check-candidates.ts`。為防止覆寫，已有 `data/candidates.json` 時會停止。正式建置：`npm run data`，離線讀取上述原始 XLSX，先檢查 SHA-256，再依已核對名單對應資料編號與正文 ID。

## 來源網址確認

2026-12-01 實際開啟以下 3 個條目，頁面詞目與 ID 相符，標題及導覽分類均為「正文」：

| 詞目 | 正文 ID | 已確認網址 |
|---|---|---|
| 畫蛇添足 | 23 | https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=23 |
| 水滴石穿 | 179 | https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=179 |
| 一箭雙鵰 | 1555 | https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=1555 |

採用格式：`https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=<entryId>`。不指定基礎版或進階版參數；題庫內容一律來自下載資料原文。

## 關卡與正文 ID 對照

| 關卡 | 詞目 | 正文 ID |
|---|---|---|
| 01 | 畫蛇添足 | 23 |
| 02 | 對牛彈琴 | 47 |
| 03 | 守株待兔 | 39 |
| 04 | 井底之蛙 | 380 |
| 05 | 亡羊補牢 | 482 |
| 06 | 狐假虎威 | 32 |
| 07 | 盲人摸象 | 320 |
| 08 | 掩耳盜鈴 | 2 |
| 09 | 畫龍點睛 | 382 |
| 10 | 鶴立雞群 | 217 |
| 11 | 刻舟求劍 | 43 |
| 12 | 自相矛盾 | 89 |
| 13 | 望梅止渴 | 26 |
| 14 | 胸有成竹 | 9 |
| 15 | 如魚得水 | 187 |
| 16 | 水滴石穿 | 179 |
| 17 | 雪中送炭 | 135 |
| 18 | 錦上添花 | 279 |
| 19 | 打草驚蛇 | 55 |
| 20 | 九牛一毛 | 343 |
| 21 | 杯弓蛇影 | 49 |
| 22 | 一箭雙鵰 | 1555 |
| 23 | 騎虎難下 | 70 |
| 24 | 抱薪救火 | 154 |
| 25 | 走馬看花 | 44 |
| 26 | 葉公好龍 | 486 |
| 27 | 對症下藥 | 277 |
| 28 | 老馬識途 | 36 |
| 29 | 驚弓之鳥 | 17 |
| 30 | 杯水車薪 | 119 |
| 31 | 南轅北轍 | 28 |
| 32 | 杞人憂天 | 37 |
| 33 | 鷸蚌相爭 | 1471 |
| 34 | 塞翁失馬 | 534 |
| 35 | 螳臂當車 | 60 |
| 36 | 狗尾續貂 | 501 |
| 37 | 指鹿為馬 | 11 |
| 38 | 囫圇吞棗 | 4 |
| 39 | 破釜沉舟 | 1718 |
| 40 | 臥薪嘗膽 | 198 |
| 41 | 紙上談兵 | 50 |
| 42 | 負荊請罪 | 46 |
| 43 | 完璧歸趙 | 340 |
| 44 | 圖窮匕見 | 806 |
| 45 | 買櫝還珠 | 199 |
| 46 | 削足適履 | 873 |
| 47 | 緣木求魚 | 86 |
| 48 | 班門弄斧 | 5 |
| 49 | 黔驢技窮 | 356 |
| 50 | 東施效顰 | 176 |

| 遞補順序 | 詞目 | 正文 ID |
|---|---|---|
| 1 | 雞鳴狗盜 | 474 |
| 2 | 魚目混珠 | 350 |
| 3 | 一丘之貉 | 3 |
| 4 | 投鼠忌器 | 71 |
| 5 | 愚公移山 | 267 |
| 6 | 夜郎自大 | 29 |

## 遞補紀錄與停止點

替換 0 題。原 50 題全部符合正文條件，6 題遞補均未使用。未觸發第 6.2 節替換名單確認停止點，可繼續第 2 階段題庫建置。第 2 階段本機提交後停止，等待 Claude Code CLI 審查，不進入第 3 階段。
