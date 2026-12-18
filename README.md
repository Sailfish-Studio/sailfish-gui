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

## Self-hosting backend services

对外服务地址集中在 `src/lib/service-endpoints.js`，部署时用环境变量覆盖。云变量已切到自有服务（`sailfish-cloud`），其余暂时沿用上游 TurboWarp 的公开服务，自有服务就绪后改默认值即可。

| 环境变量 | 用途 | 默认值 |
|----------|------|--------|
| `VITE_SAILFISH_CLOUD_HOST` | 云变量 WebSocket | `wss://sailfish-cloud.pages.dev`（自有，[sailfish-cloud](https://github.com/Sailfish-Studio/sailfish-cloud)） |
| `VITE_SAILFISH_EXTENSIONS_ORIGIN` | 扩展商店 / 扩展元数据 | `https://extensions.turbowarp.org` |
| `VITE_SAILFISH_DOCS_ORIGIN` | 文档站 | `https://docs.turbowarp.org` |
| `VITE_SAILFISH_PROJECT_META_ORIGIN` | 项目元数据（标题/作者） | `https://trampoline.turbowarp.org` |
| `VITE_SAILFISH_PACKAGER_ORIGIN` | 打包器 | `https://packager.turbowarp.org` |
| `VITE_SAILFISH_DESKTOP_ORIGIN` | 桌面版下载 | `https://desktop.turbowarp.org` |

### 云变量

默认连接自有云变量服务 **`wss://sailfish-cloud.pages.dev`**（源码：[sailfish-cloud](https://github.com/Sailfish-Studio/sailfish-cloud)）。

- 跑在 Cloudflare **免费套餐**（Workers + Durable Objects，无需绑卡）：客户端连 `*.pages.dev`，由 Pages Function 反代到 Worker（`*.workers.dev` 在部分网络不可达），Worker 再用 Durable Object 做房间广播、状态回放和 SQLite 持久化。
- 客户端实现是 `src/lib/cloud-provider.js`（Scratch 3 云变量协议），握手/`set`/回放逻辑与服务端对齐；`?cloud_host=wss://...` 可运行时切到别的服务器，`VITE_SAILFISH_CLOUD_HOST` 可构建时覆盖。
- 免费额度：Workers + Pages Functions 共享 10 万请求/天（WebSocket 消息按 20:1 计费）、DO SQLite 5GB；超限会失败但不会扣费。要更高额度时再考虑 Workers Paid（$5/月）或自建 [TurboWarp/cloud-server](https://github.com/TurboWarp/cloud-server)（Fly.io Free plan 的 $5/月额度内可 $0 跑 Puddle/Droplet；Railway 固定 $5/月）。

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
