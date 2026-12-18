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

对外服务地址集中在 `src/lib/service-endpoints.js`，部署时用环境变量覆盖；默认暂时沿用上游 TurboWarp 的公开服务（0 成本、免运维），自有服务就绪后改默认值即可。

| 环境变量 | 用途 | 默认值 |
|----------|------|--------|
| `VITE_SAILFISH_CLOUD_HOST` | 云变量 WebSocket | `wss://clouddata.turbowarp.org` |
| `VITE_SAILFISH_EXTENSIONS_ORIGIN` | 扩展商店 / 扩展元数据 | `https://extensions.turbowarp.org` |
| `VITE_SAILFISH_DOCS_ORIGIN` | 文档站 | `https://docs.turbowarp.org` |
| `VITE_SAILFISH_PROJECT_META_ORIGIN` | 项目元数据（标题/作者） | `https://trampoline.turbowarp.org` |
| `VITE_SAILFISH_PACKAGER_ORIGIN` | 打包器 | `https://packager.turbowarp.org` |
| `VITE_SAILFISH_DESKTOP_ORIGIN` | 桌面版下载 | `https://desktop.turbowarp.org` |

### 云变量（可选自建）

默认连接 TurboWarp 的公共云变量服务器，客户端实现（`src/lib/cloud-provider.js`）与之协议兼容，`?cloud_host=wss://...` 还能在运行时临时覆盖。

需要自有云变量时，直接用 TurboWarp 开源实现 [TurboWarp/cloud-server](https://github.com/TurboWarp/cloud-server)，不建议自己写：

- **Fly.io Free plan（最省事，额度内 $0）**：个人组织每月 $5 免费额度（需绑卡），最小机器 `shared-cpu-1x` 256MB 为 $2.19/月，纯内存版 [Puddle](https://github.com/TurboWarp/cloud-server/tree/master/puddle) 无状态零配置即可跑；需要持久化用 [Droplet](https://github.com/TurboWarp/cloud-server/tree/master/droplet) + 卷（$0.15/GB/月）。Fly 自动签发 `wss://<app>.fly.dev` 证书。
- **Cloudflare Workers + Durable Objects（$0，不绑卡）**：免费计划 10 万请求/天（WebSocket 消息按 20:1 计费，约 200 万条/天）+ SQLite 5GB；需要按协议自己实现 Worker/DO。
- 不推荐：Render Free（15 分钟无流量休眠，新连接唤醒约 1 分钟）；Railway 固定 $5/月；VPS（Hetzner ~€3.8/月、Oracle Always Free）虽便宜但要自己运维 TLS/进程。

自建后设置 `VITE_SAILFISH_CLOUD_HOST=wss://<your-host>` 重新构建，或发布时用 `?cloud_host=` 覆盖。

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
