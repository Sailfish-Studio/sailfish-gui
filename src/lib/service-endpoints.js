// 所有对外服务地址的唯一来源。
//
// @why 上游把域名散落在二三十个组件里，换自有域名要全局搜索，很容易漏。
// 集中到这里之后，部署侧只要设置对应的环境变量即可切换，代码里不再出现硬编码域名。
//
// @constraint 云变量已由自有服务提供（sailfish-cloud，Cloudflare 免费套餐，入口是
// Pages 域名；见 sailfish-cloud 仓库）。扩展商店 / 项目元数据 / 文档站 / 打包器等
// 目前仍由上游提供服务，默认值暂时指向上游；自有服务就绪后改这里（或用 VITE_
// 环境变量覆盖），不需要动业务代码。品牌相关的地址已经指向 Sailfish-Studio 的仓库。

const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};

const pick = (key, fallback) => env[key] || fallback;

// Sailfish 自有
export const ORG_GITHUB_URL = 'https://github.com/Sailfish-Studio';
export const WEBSITE = pick('VITE_SAILFISH_WEBSITE', ORG_GITHUB_URL);

// 自有服务：Scratch 3 云变量服务端（Cloudflare Workers + Durable Objects，免费套餐）。
// 入口用 Pages 域名做反代，因为 workers.dev 在部分网络不可达；详见 sailfish-cloud 仓库。
export const CLOUD_HOST = pick('VITE_SAILFISH_CLOUD_HOST', 'wss://sailfish-cloud.pages.dev');

// 过渡期沿用上游的服务（待自有域名/服务就绪后替换）
export const EXTENSIONS_ORIGIN = pick('VITE_SAILFISH_EXTENSIONS_ORIGIN', 'https://extensions.turbowarp.org');
export const DOCS_ORIGIN = pick('VITE_SAILFISH_DOCS_ORIGIN', 'https://docs.turbowarp.org');
export const PROJECT_META_ORIGIN = pick('VITE_SAILFISH_PROJECT_META_ORIGIN', 'https://trampoline.turbowarp.org');
export const PROJECT_META_FALLBACK_ORIGIN = pick(
    'VITE_SAILFISH_PROJECT_META_FALLBACK_ORIGIN',
    'https://trampoline.turbowarp.xyz'
);
export const WINDCHIME_ENDPOINT = pick('VITE_SAILFISH_WINDCHIME_ENDPOINT', 'https://windchimes.turbowarp.org/api/chime');
export const PACKAGER_ORIGIN = pick('VITE_SAILFISH_PACKAGER_ORIGIN', 'https://packager.turbowarp.org');
export const DESKTOP_ORIGIN = pick('VITE_SAILFISH_DESKTOP_ORIGIN', 'https://desktop.turbowarp.org');
export const AVATARS_ORIGIN = pick('VITE_SAILFISH_AVATARS_ORIGIN', 'https://trampoline.turbowarp.org');

// 第三方参考文档（sb3fix 是上游的独立库，文档链接只能指回它的主页）
export const SB3FIX_HOMEPAGE = 'https://github.com/TurboWarp/sb3fix';

// 扩展元数据与示例项目
export const EXTENSIONS_METADATA_URL = `${EXTENSIONS_ORIGIN}/generated-metadata/extensions-v0.json`;

export const DOCS_HOSTNAME = new URL(DOCS_ORIGIN).host;
export const EXTENSIONS_HOSTNAME = new URL(EXTENSIONS_ORIGIN).host;

// 上游项目的源码地址：署名与许可证要求保留的引用。
export const UPSTREAM_GUI_URL = 'https://github.com/TurboWarp/scratch-gui';
