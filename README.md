# 從貨幣看世界

臺北市內湖區西湖國民小學 喜閱西湖

[開啟 3D 紙鈔展](https://norason666.github.io/xihu-banknotes/)

片頭從亮燈展示窗經過入口門牌，帶進喜閱西湖的館內實景。上方「喜閱西湖」可打開五張實景照片。可點「進入紙鈔展」或等序幕播完，也可[直接開啟輪播](https://norason666.github.io/xihu-banknotes/#show)。

全展有 20 張展頁，涵蓋馬爾地夫、越南、菲律賓、日本、美國、德國、英國和歐元區。每 9 秒換一張，播完從頭開始。按「全螢幕」適合大螢幕展示，按「選鈔票」可直接找票面，「看圖小任務」依低、中、高年級提供找圖案、說觀察、想原因的題目。方向鍵和畫面箭頭也能換頁。

[下載離線 ZIP](https://github.com/NORASON666/xihu-banknotes/archive/refs/heads/main.zip) 後解壓縮，再用瀏覽器開啟 `index.html`。離線檔使用 CSS 轉場，20 張圖與觀察任務都可離線閱讀。啟用減少動態效果的瀏覽器會先停在第一張，可按「播放」開始無空間動畫的輪播。

## 圖像來源

- 圖書館入口、展示窗及館內實景由 Nora 提供，展頁使用縮圖和入口裁切圖。

- 馬爾地夫 5、10、100、500 及 1,000 拉菲亞票樣：[Maldives Monetary Authority](https://www.mma.gov.mv/#/currency/randhihafaheh)，保留原有 SPECIMEN 標記，縮小或轉為 WebP。[圖像使用指引](https://www.mma.gov.mv/partials/currency/usingimages.html)
- 越南 500 越南盾背面：[MATOP 0506／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vietnam_500_dong_banknote,_1988_back_side.jpg)，CC0，縮小後轉為 WebP。
- 菲律賓 500 披索歷史票正面：[U.S. Bureau of Engraving and Printing／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:500-peso_VICTORY-CBP_banknote_obverse.png)，美國公有領域標記，縮小後轉為 WebP。
- 日本 10 日圓舊版正面：[Eclipse2009／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Series_A_10_Yen_Bank_of_Japan_note_-_front.jpg)，依圖片來源頁標記為公有領域，轉為 WebP。
- 美國 1 美元銀券歷史票正面：[Godot13／史密森尼學會國家錢幣收藏](https://commons.wikimedia.org/wiki/File:US-$1-SC-1896-Fr-224-(3923429)-front_only.jpg)，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，縮小並轉為灰階 WebP，衍生影像沿用其授權。
- 德國 1923 年 100,000 馬克：[Waterborough／Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Banknote03.jpg)，公有領域標記，轉為 WebP。
- 英國 5、10、20、50 英鎊背面：[Bank of England](https://www.bankofengland.co.uk/banknotes/current-banknotes) 官方票樣，保留原有 SPECIMEN 標記。[圖像使用條件](https://www.bankofengland.co.uk/banknotes/using-images-of-banknotes)
- 歐元區 5、10、20、50、100 歐元正面：[European Central Bank](https://www.ecb.europa.eu/euro/banknotes/images/html/index.en.html) 提供的 72 dpi 官方票樣，保留原檔及樣張標記。

## 在本機修改

修改 3D 動畫時以 `npm ci` 安裝固定版本，再執行 `npm run build` 重新產生 `scene.bundle.js`，提交原始碼與產物。用本機 HTTP 伺服器檢查 WebGL 版，例如 `python3.13 -m http.server 8973`。網頁的 Three.js 和圖像隨站提供。
