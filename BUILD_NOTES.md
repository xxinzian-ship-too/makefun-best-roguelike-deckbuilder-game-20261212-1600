# Ember Sigil 构建说明

竞赛：best-roguelike-deckbuilder-game-20261212-1600（Make the best roguelike deckbuilder game，$100 奖池，免费参赛，截止 2026-12-14 00:00 北京时间）。
状态：本地构建完成，**未提交、未建 GitHub 仓库、未推送、未付款**，等老大确认后再走提交流程。

## 游戏内容

《Ember Sigil》：原创 roguelike 卡牌构筑游戏。玩家扮演提灯骑士，爬 9 层分支房间地图（战斗 / 精英 / 休息 / 商店 / 神龛事件，顶层 Boss「烬龙 Vexalith」）。

- 回合制卡牌战斗：抽牌堆 / 手牌 / 弃牌堆、每回合 3 点能量、格挡、中毒 / 虚弱 / 易伤 / 力量状态，敌人头顶明示下回合意图。
- 26 种卡牌（攻击 / 技能 / 能力，普通 / 罕见 / 稀有三档稀有度，均可升级），战后三选一拿牌（可跳过）。
- 精英掉遗物（共 8 种），商店卖卡 / 遗物 / 治疗药剂 / 删牌，休息点回血或升级卡牌，神龛事件四种抉择。
- 血量跨房间保留，金币经济贯穿全程；种子随机（mulberry32），标题屏可输入种子复现同一局。
- 鼠标 + 键盘（1–9 出牌、E 结束回合、D 看牌组、Esc 关闭）；全部美术为代码内联 SVG，音效为 WebAudio 合成，零网络请求、零外部文件。

代码结构（game/src/）：data.js 内容表（卡牌 / 敌人 / 遗物 / 事件）、engine.js 引擎（种子地图、战斗、奖励、商店）、render.js 全部界面、art.js SVG 美术、audio.js 合成音效、main.js 输入与截图场景 / 自动通关验证、style.css 样式。

## 验证记录（2026-12-13 本地实测）

- `MAKEFUN_OUTPUT_DIR=out node main.ts` 与 `out2` 各跑一次，dossier.json 的 sha256 两次一致：5cc1aa6cea1d49cc3b913ccc97b5eea092fd4064ee577fc2fdfd3892c4739828。
- `grep game/` 无 http / fetch / XMLHttpRequest / WebSocket 引用；无头 Chromium 实测零外部请求、零控制台错误。
- 4 张截图均为 1280×800 JPEG、≤256KiB 的真实渲染（?shot= 确定性场景驱动真实游戏状态）：1-combat.jpg 107845 字节（手牌 / 能量 / 敌人意图 / 牌堆）、2-map.jpg 84709 字节（分支房间地图）、3-shop.jpg 100382 字节（商店）、4-title.jpg 88159 字节（标题）。
- 自动通关验证：贪心自动玩家跑 16 个种子，全部打到 Boss 并完成整局（胜 10 / 负 6），证明一局可完整打通；平衡经三轮调整（初版 0/16 胜 → 放宽敌人与 Boss 数值、加强起始牌与经济后定版）。
- vendor/makefun-game.ts 与工具包 starter 副本 sha256 一致（dc671875…），未改动。

## 提交前还差（等老大确认后由主对话执行）

1. 在 GitHub 建公开仓库 xxinzian-ship-too/makefun-best-roguelike-deckbuilder-game-20261212-1600，推送本地提交，设置 About（website 指向 make.fun、topic 加 makefun）。
2. 用工具包 CLI 打包 transcripts（子代理不能打包 / 提交，需主代理附上本子代理会话的 usage 行后 bundle），跑 check 通过后再 submit。
3. 截止 2026-12-14 00:00（北京时间），提交前请老大确认。
