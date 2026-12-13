# catballdev_best-roguelike-deckbuilder-game-20261212-1600

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/catballdev/catballdev_best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/catballdev/catballdev_best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Ember Archive — a complete original roguelike deckbuilder: burn cards for energy, climb an 8-row branching map, and face the boss at the top.

## Run it

```sh
node serve.ts --port 8080
```

---

《Ember Archive》是一款運行於瀏覽器的原創 Roguelike 牌組構築遊戲（純靜態 ES Modules、零外部資產、確定性種子推演）。玩家將扮演檔案館抄寫員（Archivist），在 8 層分歧地圖中穿梭、構築由 **Cinder（餘燼燃燒）**、**Vellum（羊皮護盾）** 與 **Folio（卷宗連擊）** 三大流派組成的 36 張原創卡牌，善用核心「燃卡（Kindle）」機制並挑戰最終三階段頭目 **The Codex Wyrm**。

## 遊戲機制與操作說明

### 1. 標題與開局
- 在標題畫面可輸入自訂種子（預設 `2026`），點擊 **Begin Expedition** 展開冒險；相同種子會產生完全一致的地圖、敵人與抽牌順序。
- 遊戲過程可隨時點擊上方 HUD 的 **Deck** 按鈕檢視目前牌組，或點擊 **New Run** 重新開局。

### 2. 地圖探索（Act Map）
- 地圖共 8 層（`F1` 由下往上攀登至 `F8` 頭目），包含七種房間：`Skirmish`（一般戰鬥）、`Elite`（菁英戰）、`Hearth`（營火休息／鍛造）、`Bindery`（商店）、`Archive`（隨機事件）、`Reliquary`（寶箱遺物）與 `Boss`（頭目戰）。
- 發光金框標示當前可前往的節點，點擊即可進入房間；當前位置會標示 `HERE`。

### 3. 戰鬥操作（Combat）
- **能量與抽牌**：每回合預設擁有 `3` 點能量、抽 `5` 張手牌（手牌上限 `9` 張）。
- **選擇目標**：點擊敵人卡片可切換鎖定目標（顯示 `TARGET` 金框），預設自動鎖定第一名存活敵人；敵人上方顯示基於 `computeEnemyIntent` 與當前狀態修正後的真實行動意圖。
- **出牌**：直接點擊可用手牌即可打出（能量不足的卡牌會灰置不可打出）。
- **燃卡（Kindle）**：每回合限一次，可消耗 1 張手牌以換取 `+1` 能量（點擊卡牌右下角的 `🔥 +1` 按鈕，或先點擊控制列 **Kindle (+1 ⚡)** 切換燃卡模式後再點選卡牌）。
- **結束回合**：點擊 **End Turn** 依序結算回合末能力、燃燒傷害、敵人行動與下一回合抽牌。

### 4. 戰後獎勵與其他房間
- **獎勵（Spoils of the Archive）**：戰勝後獲得金幣（菁英戰額外掉落遺物），並從 3 張獎勵卡中擇一加入牌組或點擊 **Skip Card Reward** 跳過。
- **商店（The Bindery）**：消耗金幣購買 5 張隨機卡牌與 2 件遺物，完成後點擊 **Leave Bindery** 返回地圖。
- **營火／寶箱／事件**：營火可選擇回復 30% 最大生命或鍛造升級 1 張卡牌；寶箱領取金幣與遺物；事件擇一決策後繼續前往下一層。

## 本地啟動與打包方式

```bash
# 啟動本地靜態伺服器（Node 22）
node serve.ts --port 8080

# 打包靜態產物並產生確定性 dossier.json
MAKEFUN_OUTPUT_DIR=./build-out node main.ts
```

## 截圖狀態參數（`?shot=`）

系統支援透過 URL Query 參數從真實引擎推演直達四種確定性畫面（與 `shots.json` 對應）：

| 參數組合 | 目標畫面 | 說明 |
| --- | --- | --- |
| `?shot=battle&seed=2026` | 戰鬥畫面 | 直接進入第 1 層戰鬥，顯示 5 張初始手牌、敵人意圖、生命與能量 |
| `?shot=map&seed=2026` | 地圖全覽 | 推演至第 1 場戰鬥勝利後之地圖，標示當前節點與可進入的高亮節點 |
| `?shot=reward&seed=2026` | 戰後獎勵 | 推演贏得第 1 場戰鬥後進入 3 選 1 獎勵卡與金幣結算畫面 |
| `?shot=shop&seed=2026` | 奇珍商店 | 沿路徑推進進入第 2 層商店，顯示 5 張待售卡牌、2 件遺物與持有金幣 |

<sub>Entered on [make.fun](https://make.fun/?ref=s6qc71ph&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
