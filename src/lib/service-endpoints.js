// 所有对外服务地址的唯一来源。
//
// @why 上游把域名散落在二三十个组件里，换自有域名要全局搜索，很容易漏。
// 集中到这里之后，部署侧只要设置对应的环境变量即可切换，代码里不再出现硬编码域名。
//
// @constraint 所有面向用户的服务都已部署在 Cloudflare Pages 免费套餐上（见各仓库的
// 部署说明）：编辑器 sailfish-studio、文档 sailfish-docs、扩展商店 sailfish-extensions、
// 打包器 sailfish-packager、API 代理 sailfish-sandbox、云变量 sailfish-cloud。默认值
// 指向这些 *.pages.dev 部署，部署到自有域名时用 VITE_SAILFISH_* 环境变量覆盖即可，
// 不需要动业务代码。

const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};

const pick = (key, fallback) => env[key] || fallback;

// Sailfish 自有
export const ORG_GITHUB_URL = 'https://github.com/Sailfish-Studio';
export const WEBSITE = pick('VITE_SAILFISH_WEBSITE', 'https://sailfish-studio.pages.dev');

// 自有服务（均为 Cloudflare Pages / Workers 免费套餐，*.pages.dev）
// 云变量：Workers + Durable Objects，入口经 Pages 反代（workers.dev 在部分网络不可达）。
export const CLOUD_HOST = pick('VITE_SAILFISH_CLOUD_HOST', 'wss://sailfish-cloud.pages.dev');
export const EXTENSIONS_ORIGIN = pick('VITE_SAILFISH_EXTENSIONS_ORIGIN', 'https://sailfish-extensions.pages.dev');
export const DOCS_ORIGIN = pick('VITE_SAILFISH_DOCS_ORIGIN', 'https://sailfish-docs.pages.dev');
// Scratch API 代理与缓存（项目元数据、头像、缩略图、翻译、TTS）
export const PROJECT_META_ORIGIN = pick('VITE_SAILFISH_PROJECT_META_ORIGIN', 'https://sailfish-sandbox.pages.dev');
export const PROJECT_META_FALLBACK_ORIGIN = pick(
    'VITE_SAILFISH_PROJECT_META_FALLBACK_ORIGIN',
    'https://sailfish-sandbox.pages.dev'
);
export const PACKAGER_ORIGIN = pick('VITE_SAILFISH_PACKAGER_ORIGIN', 'https://sailfish-packager.pages.dev');
export const AVATARS_ORIGIN = pick('VITE_SAILFISH_AVATARS_ORIGIN', 'https://sailfish-sandbox.pages.dev');

// 桌面端安装包走 GitHub Releases（尚未发布构建）；文档与反馈见下方链接。
export const DESKTOP_ORIGIN = pick(
    'VITE_SAILFISH_DESKTOP_ORIGIN',
    'https://github.com/Sailfish-Studio/sailfish-desktop'
);

// 使用遥测（默认关闭：ENABLE_WINDCHIMES 未设置时不会请求）。目前没有自有收集端点，
// 如需启用可用 VITE_SAILFISH_WINDCHIME_ENDPOINT 指向自己的 windchime 服务。
export const WINDCHIME_ENDPOINT = pick('VITE_SAILFISH_WINDCHIME_ENDPOINT', 'https://windchimes.turbowarp.org/api/chime');

// 第三方参考文档（sb3fix 是上游的独立库，文档链接只能指回它的主页）
export const SB3FIX_HOMEPAGE = 'https://github.com/TurboWarp/sb3fix';

// 扩展元数据与示例项目
export const EXTENSIONS_METADATA_URL = `${EXTENSIONS_ORIGIN}/generated-metadata/extensions-v0.json`;

export const DOCS_HOSTNAME = new URL(DOCS_ORIGIN).host;
export const EXTENSIONS_HOSTNAME = new URL(EXTENSIONS_ORIGIN).host;

// 上游项目的源码地址：署名与许可证要求保留的引用。
export const UPSTREAM_GUI_URL = 'https://github.com/TurboWarp/scratch-gui';
