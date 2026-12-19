# Sailfish Studio

A professional block programming editor. Sailfish Studio runs Scratch 3 projects and is built on top of [TurboWarp](https://github.com/TurboWarp), which is itself a fork of Scratch.

This repository is the GUI (formerly "editor"): block workspace, stage, sprite and costume panels, menus, settings, addons, theme system, and the player/embed/fullscreen entry points.

## Development

要求 Bun 1.4+。本仓独立安装：依赖通过 `github:Sailfish-Studio/<repo>#master` 引用其它仓库。

```bash
bun install
bun run dev      # Vite dev server，默认 http://localhost:8601
```

`bun run build` 产出多页产物（index/player/embed/fullscreen/addons/credits）。

## Structure

| Path | Contents |
|------|----------|
| `src/components` | React components: menu bar, stage, sprite selector, modals, settings |
| `src/containers` | Redux-connected wrappers |
| `src/lib/themes` | Accent, GUI and block color themes. The Sailfish blue accent is the default |
| `src/lib/brand.js` | Product name used across the UI |
| `src/addons` | Optional editor addons |
| `static` | Favicons, web app manifest, privacy page |

## 界面与动效（UI v2）

界面层统一到 `src/css/sailfish-ui.css`（设计 + 动效）+ `static/splash.css`（启动页）；组件 CSS Modules 保持原样，设计层按可读类名前缀（`[class*='menu-bar_menu-bar_']`）叠加，深浅色跟随主题（`html[data-sa-theme]`）。

**配色规则（硬约束）**

- **只有一个品牌色**：Sailfish 蓝 `#1f74d8`（悬停 `#1668c4`、浅底 `#eaf2fd`、文字 `#155fa8`）；其它全是中性色（墨蓝 `#1e2a3b`、次级 `#3c4a5e`、弱化 `#5b6b80`、画布 `#edf2f9`、白卡片、`#e3e9f2` 细边）。
- **渐变只允许出现在两块整版大背景**：启动页（`static/splash.css`）和首页 Hero（`body [class*='interface_homepage_']::before`，蓝/靛蓝渐变 + 柔和光晕）。编辑器页面是纯色 `#edf2f9`，**没有任何渐变**。
- **控件一律纯色**：按钮、标签胶囊、扩展按钮、筛选/标签、弹窗标题栏都是实色；不发光、不撒青/紫/粉点缀。彩色来自积木、作品缩略图、扩展图标等内容本身。
- 白名单由 `node .tools/audit-ui.mjs` 自动校验（脚本扫描所有 CSS；当前 8 处允许 = 启动页 4 + 首页 Hero 3 + 画布点阵 1，违规 0）。

**布局**

- 全幅铺满：无整页窗口/外框、无页边距；内容贴边 4px，面板间距 4px；**无分隔横线**。
- 顶栏：浅色玻璃（白 86% + 模糊，轻投影、无下边线、高 48px），与工作区同一色系，不再割裂；左鱼标 + `Sailfish` 字标、菜单、项目标题胶囊（浅蓝灰底）、右 `See Project Page`（白底细边）+ `Feedback`（纯蓝实心）。深色模式自动变深灰玻璃。
- 标签栏：通栏；激活 = 纯蓝实心胶囊白字白图标，其余显示原色图标 + 悬停浅蓝底；`Find` 靠最右。
- 编辑区：白卡圆角 10px；积木画布淡蓝点阵；工具箱保留积木分类圆点（内容色），选中浅蓝底蓝字；舞台/精灵选中蓝描边 + 浅蓝光圈；扩展按钮纯蓝。
- 首页：唯一大渐变块 —— 深蓝→靛蓝 Hero（顶栏透明融入、白字、白鱼标、白色搜索框、纯蓝实心主按钮、半透明幽灵次按钮、蓝/青柔和光晕），下方浅色页面 + 白卡作品网格 + 页脚。
- 弹窗/扩展库/插件设置：白卡 + 浅色标题栏 + 细边；筛选/标签激活 = 蓝实心胶囊；卡片悬停轻抬升。

**动效**

- 启动 Splash：各入口 HTML 内联 `#sa-splash`（先于 JS 绘制），就绪后由 `src/lib/splash.js` 的 `hideSplash()` 淡出（0.54s，缩放 + 模糊），15s 兜底定时器；插件设置页也会等语言包加载完再渲染再淡出。
- 积木交错入场：项目加载完成时 `render-interface` 派发 `sa:project-ready`，`blocks.jsx` 给 `g.blocklyDraggable` 写 `--sa-i` 并临时加 `sa-blocks-enter`；切分类时 flyout 交错（`sa-flyout-enter`）。使用独立 `translate`/`scale` 属性，不与 Blockly 的 `transform` 定位冲突。
- 微交互：标签图标弹跳、分类气泡旋转缩放、鱼标悬停摆动、下拉箭头旋转与条目位移、卡片/按钮悬停抬升与按压回弹、搜索聚焦图标旋转变色、弹窗缩放入场、卡片错落出现；`prefers-reduced-motion` 下全部关闭。
- React 19：`ProjectInput` 改写为 hooks 函数组件；入口仍用 `createRoot`；动效通过 CustomEvent + CSS 变量衔接，不引动画库。

**插件翻译（2026-12 修复）**

- 根因 1：`src/addons/settings/settings.jsx` 把懒加载的语言包函数当同步对象用（`messagesByLocale[locale]()` 返回 Promise），导致插件设置页只有页面框架是中文，插件名/描述/设置项全是英文。现在入口 `playground/addon-settings.jsx` 等 `addonTranslationsReady` 后再渲染。
- 根因 2：`src/addons/api.js` 加载 `l10n-entries` 时直接把 Vite 动态 import 的模块命名空间并入（少了 `.default` 解包），且语言只在启动时读取一次；导致编辑器里插件自带文案（如文件夹右键「创建文件夹」）始终英文、运行时切语言也不更新。现在正确解包、并在 `SELECT_LOCALE`/`ADD_LOCALE_MESSAGES` 时重载。
- 回归保护：e2e 新增「中文初始加载插件右键文案」「运行时切中文后插件文案」「插件设置页中文名称/描述」三项（共 9 项）。

**e2e（9 项）**

编辑器启动、导出 `.sb3`、首页 Splash 淡出 + Hero + 精选作品、中文语言包按需加载 + 插件右键中文、运行时切中文 + 插件文案、插件设置页中文、造型编辑器、插件右键建文件夹、声音页。本地与线上（`E2E_BASE_URL=https://sailfish-studio.pages.dev`）均 9/9。

**验证脚本**

- `node .tools/audit-ui.mjs` — 渐变白名单审计（0 违规）。
- `AUDIT_BASE_URL=http://127.0.0.1:8601 node .tools/audit-contrast.mjs` — 对比度审计（编辑器浅/深、首页、插件设置页；当前 0 失败，首页/顶栏 13 处大渐变上的文字人工核对）。

## Self-hosting backend services

对外服务地址集中在 `src/lib/service-endpoints.js`，全部指向 Sailfish 自有的 Cloudflare Pages / Workers 部署（免费套餐）；部署到自有域名时用环境变量覆盖即可，不需要改业务代码。

| 环境变量 | 用途 | 默认值 |
|----------|------|--------|
| `VITE_SAILFISH_CLOUD_HOST` | 云变量 WebSocket | `wss://sailfish-cloud.pages.dev`（[sailfish-cloud](https://github.com/Sailfish-Studio/sailfish-cloud)） |
| `VITE_SAILFISH_EXTENSIONS_ORIGIN` | 扩展商店 / 扩展元数据 | `https://sailfish-extensions.pages.dev` |
| `VITE_SAILFISH_DOCS_ORIGIN` | 文档站 | `https://sailfish-docs.pages.dev` |
| `VITE_SAILFISH_PROJECT_META_ORIGIN` | 项目元数据（标题/作者/令牌） | `https://sailfish-sandbox.pages.dev` |
| `VITE_SAILFISH_AVATARS_ORIGIN` | 作者头像 | `https://sailfish-sandbox.pages.dev` |
| `VITE_SAILFISH_PACKAGER_ORIGIN` | 打包器 | `https://sailfish-packager.pages.dev` |
| `VITE_SAILFISH_DESKTOP_ORIGIN` | 桌面版（GitHub Releases 未发布构建前指向仓库） | `https://github.com/Sailfish-Studio/sailfish-desktop` |

### 云变量

默认连接自有云变量服务 **`wss://sailfish-cloud.pages.dev`**（源码：[sailfish-cloud](https://github.com/Sailfish-Studio/sailfish-cloud)）。

- 跑在 Cloudflare **免费套餐**（Workers + Durable Objects，无需绑卡）：客户端连 `*.pages.dev`，由 Pages Function 反代到 Worker（`*.workers.dev` 在部分网络不可达），Worker 再用 Durable Object 做房间广播、状态回放和 SQLite 持久化。
- 客户端实现是 `src/lib/cloud-provider.js`（Scratch 3 云变量协议），握手/`set`/回放逻辑与服务端对齐；`?cloud_host=wss://...` 可运行时切到别的服务器，`VITE_SAILFISH_CLOUD_HOST` 可构建时覆盖。
- 免费额度：Workers + Pages Functions 共享 10 万请求/天（WebSocket 消息按 20:1 计费）、DO SQLite 5GB；超限会失败但不会扣费。要更高额度时再考虑 Workers Paid（$5/月）或自建 [TurboWarp/cloud-server](https://github.com/TurboWarp/cloud-server)（Fly.io Free plan 的 $5/月额度内可 $0 跑 Puddle/Droplet；Railway 固定 $5/月）。

## Deployment（Cloudflare Pages）

生产站点：**https://sailfish-studio.pages.dev**（Cloudflare Pages 免费套餐，无需绑卡）。

```bash
bun run build:pages   # ROOT=/ ROUTING_STYLE=wildcard bun run build
bun run deploy:pages  # 构建并部署到 Pages 项目 sailfish-studio（需要 CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID）
E2E_BASE_URL=https://sailfish-studio.pages.dev bun run test:e2e   # 对线上部署跑同一套 e2e
```

路由由 `static/_worker.js`（Pages Function，advanced mode）负责，静态资源经 `env.ASSETS` 返回：

| URL | 页面 |
|---|---|
| `/`、`/editor` | 编辑器 |
| `/home` | 首页 / 播放器（项目输入、示例） |
| `/projects/:id` | 播放器 |
| `/projects/:id/editor` | 打开该作品的编辑器 |
| `/projects/:id/fullscreen`、`/projects/:id/embed` | 全屏 / 嵌入 |
| `/addons`、`/credits` | 插件设置 / 致谢 |
| `/:id`、`/:id/editor`、`/:id/fullscreen`、`/:id/embed` | 兼容旧 wildcard 链接 |

`src/lib/tw-state-manager-hoc.jsx` 的 `WildcardRouter` 生成并解析 `/projects/:id` 形式；入口 HTML 带 `<base href="/">`，保证嵌套路径下的相对链接（credits / privacy）仍指向站点根。默认构建（不设 `ROOT`/`ROUTING_STYLE`）仍是 `filehash` 路由，本地开发与 e2e 不受影响。

## License

Sailfish Studio's modifications are licensed under the GNU General Public License v3.0. See LICENSE or https://www.gnu.org/licenses/ for details.

The following is the original license for scratch-gui, which we are required to retain. This is NOT the license of this project.

```
Copyright (c) 2016, Massachusetts Institute of Technology
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

src/lib/default-project/dango.svg is based on [Twemoji](https://twemoji.twitter.com/) and is licensed under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
