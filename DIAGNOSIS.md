# MiniGameLab「游戏全部不能玩」诊断报告

日期：2026-12-29。线上 https://jk1186439-dotcom.github.io/minigame-lab/ ，优化提交 d314796 后用户反馈全部不能玩。

## 仓库结构与部署
- 纯静态 GitHub Pages，无构建工具、无 Vite、无 Service Worker。根目录 index.html（壳层）+ games.json（60 款注册表）+ games/{slug}/index.js（按需模块）+ games/{slug}/index.html（SEO 入口）+ shared/ + styles/ + assets/covers/*.webp + sitemap.xml/robots.txt。
- 入口引用均为相对路径：styles/*.css、./shared/*.js、fetch('games.json')、动态 import 经 new URL('../'+game.module, import.meta.url)。games.json 的 module/cover/entry 均为相对路径（games/snake/index.js 等），无 /assets、/games 绝对路径，无需 base href。子路径 /minigame-lab/ 兼容。
- 线上实测 curl：首页、games.json、games/snake/、games/snake/index.js、shared/game-loader.js、styles/shell.css、assets/covers/snake.webp、sitemap.xml 全部 200。排除 404/路径/CSP/混合内容为根因。

## 根因（按可能性排序，附证据）
1. 【确认·主因】本地变量遮蔽 window.history：index.html:167 `let history=store('history')||[]` 把成绩记录数组命名为 history；openGame 在 index.html:641 调用 `history.replaceState(...)`、closeGame 在 678 行同样调用。数组没有 replaceState，点击任意游戏卡片即抛 TypeError，startGame 从未执行，游戏页空白——表现为「全部游戏不能玩」。该调用是优化时新增的 URL ?game= 恢复逻辑，单文件旧版无此调用。
2. 【确认·次因】结算作用域错误：ctx.end 中 prev/better 以 const 声明在 if 块内，块外 tip 行引用 prev/better，游戏结束时抛 ReferenceError，结算弹窗不出现。
3. 已排除：资源 404（线上全 200）、games.json 字段/slug/module 不存在（validate-games ALL PASS，60 模块冒烟 mount PASS）、JS 语法错误（node --check 通过）、localStorage 异常（storage 有内存降级）、SEO 入口路径冲突（相对 ../../ 正确）。

## 修复计划（已执行）
- 两处 history.replaceState 改为 window.history.replaceState，保留成绩记录变量与排行榜逻辑不变。
- ctx.end 将 prev/better 提升为块外 let 声明。
- 新增 tests/regression-open.mjs 回归断言：禁止裸 history.replaceState、要求 window.history、检查 prev/better 作用域、60 模块文件存在、games.json 相对路径。

## 回滚方案
- 本次修复为独立提交；回滚点为优化提交 d314796（回滚修复）或 910af19（回滚整个平台化优化，恢复单文件版）。任何优化回归立即 revert 对应提交。
