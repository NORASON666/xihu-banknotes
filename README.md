# 從貨幣看世界

臺北市內湖區西湖國民小學 喜閱西湖

[開啟 3D 紙鈔展](https://norason666.github.io/xihu-banknotes/)

片頭從亮燈展示窗經過入口門牌，帶進喜閱西湖的館內實景。上方「喜閱西湖」可打開五張實景照片。可點「進入紙鈔展」或等序幕播完，也可[直接開啟輪播](https://norason666.github.io/xihu-banknotes/#show)。

全展有 30 張展頁，涵蓋 17 個國家或地區，新舊票面都標示原有幣別。WebGL 版共有 122 個附觀察提示的剪片，每張先逐一介紹圖案，再拼回票面，完整票面停留 9 秒後換頁。按「全螢幕」適合大螢幕展示，按「選鈔票」可直接找票面，「看圖小任務」依低、中、高年級提供找圖案、說觀察、想原因的題目。方向鍵和畫面箭頭也能換頁。

[匯率小教室](https://norason666.github.io/xihu-banknotes/#exchange)用新臺幣換美元的示例，讓低年級選 1、2 或 3 組十元硬幣，再判斷夠不夠買貼紙。示例中的換法供課堂練習。

[試看海龜剪紙變鈔](https://norason666.github.io/xihu-banknotes/#turtle)會在馬爾地夫 1,000 拉菲亞的票面停留。海龜、珊瑚、圓窗、海草、海水曲線和紫藍珊瑚紋依序出場。剪片沿圖案區域裁切並加上不規則手剪白邊。海龜、鯨鯊和英鎊人物剪片上的樣張文字使用生成圖作局部修補。面額和觀察提示顯示在頁面上，完整票樣保留原有標記。首張動畫約 33 秒，其餘每張約 23 秒。每張皆可按「重播剪紙動畫」。

[下載離線 ZIP](https://github.com/NORASON666/xihu-banknotes/archive/refs/heads/main.zip) 後解壓縮，再用瀏覽器開啟 `index.html`。離線檔使用 CSS 轉場，30 張圖、觀察任務與匯率練習都可離線使用。啟用減少動態效果的瀏覽器會先停在第一張，可按「播放」開始無空間動畫的輪播。

## 圖像來源

- 圖書館入口、展示窗及館內實景由 Nora 提供，展頁使用縮圖和入口裁切圖。

- 馬爾地夫 5、10、100、500 及 1,000 拉菲亞票樣：[Maldives Monetary Authority](https://www.mma.gov.mv/#/currency/randhihafaheh)，保留原有 SPECIMEN 標記，縮小或轉為 WebP。[圖像使用指引](https://www.mma.gov.mv/partials/currency/usingimages.html)
- 越南 500 越南盾背面：[MATOP 0506／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vietnam_500_dong_banknote,_1988_back_side.jpg)，CC0，縮小後轉為 WebP。
- 菲律賓 500 披索歷史票正面：[U.S. Bureau of Engraving and Printing／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:500-peso_VICTORY-CBP_banknote_obverse.png)，美國公有領域標記，縮小後轉為 WebP。
- 日本 10 日圓舊版正面：[Eclipse2009／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Series_A_10_Yen_Bank_of_Japan_note_-_front.jpg)，依圖片來源頁標記為公有領域，轉為 WebP。
- 美國 1 美元銀券歷史票正面：[Godot13／史密森尼學會國家錢幣收藏](https://commons.wikimedia.org/wiki/File:US-$1-SC-1896-Fr-224-(3923429)-front_only.jpg)，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，縮小並轉為灰階 WebP，衍生影像沿用其授權。
- 德國 1923 年 100,000 馬克：[Waterborough／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Banknote03.jpg)，公有領域標記，轉為 WebP。
- 英國 5、10、20、50 英鎊背面：[Bank of England](https://www.bankofengland.co.uk/banknotes/current-banknotes) 官方票樣，保留原有 SPECIMEN 標記。[圖像使用條件](https://www.bankofengland.co.uk/banknotes/using-images-of-banknotes)
- 歐元區 5、10、20、50、100、200 歐元正面：[European Central Bank](https://www.ecb.europa.eu/euro/banknotes/images/html/index.en.html) 提供的 72 dpi 官方票樣，保留原檔及樣張標記。

## 在本機修改

修改 3D 動畫時以 `npm ci` 安裝固定版本，再執行 `npm run build` 重新產生 `scene.bundle.js`，提交原始碼與產物。用本機 HTTP 伺服器檢查 WebGL 版，例如 `python3.13 -m http.server 8973`。網頁的 Three.js 和圖像隨站提供。

### 新增歷史票面

- 臺灣 10 元舊臺幣：[臺灣銀行／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:ChinaTaiwanP1937-10Yuan-1946_f.jpg)，公有領域標記，轉為 WebP。
- 巴西 50 克魯賽羅：[巴西政府／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:50_Cruzeioros_(_1942_-1967).png)，巴西公有領域標記，轉為 WebP。
- 印度 1 盧比：[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:1917-1930_Issue_rupee_1_note_obverse.jpg)，公有領域標記，轉為 WebP。
- 墨西哥 20 披索：[Inri／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Billete_de_20_pesos_del_Gobierno_Provisional_de_M%C3%A9xico_(reverso).jpg)，CC0，縮小後轉為 WebP。
- 奧地利 10 克朗：[維也納博物館](https://sammlung.wienmuseum.at/en/object/141586-banknote-10-kronen/)，[CC0 圖檔](https://commons.wikimedia.org/wiki/File:10_kronen_1920_obverse.jpg)，縮小後轉為 WebP。
- 葡萄牙 5 埃斯庫多：[葡萄牙銀行／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Portugal_currency_5_Escudos_banknote_of_1920,_Alexandre_Herculano.jpg)，公有領域標記，轉為 WebP。
- 印尼 1 印尼盾：[Godot13／史密森尼學會國家錢幣收藏](https://commons.wikimedia.org/wiki/File:IND-17-Republik_Indonesia-1_Rupiah_(1945).jpg)，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，裁出正面、縮小並轉為 WebP，衍生影像沿用其授權。
- 加拿大 1 加幣：[加拿大銀行／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bank_of_Canada_one_dollar_note,_1935.jpg)，加拿大與美國公有領域標記，轉為 WebP。
- 埃及 1 埃及鎊：[M. Abuhelwa／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Egyptian_First_pound_bill.jpg)，公有領域標記，轉為 WebP。
