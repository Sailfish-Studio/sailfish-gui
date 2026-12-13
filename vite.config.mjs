import {defineConfig} from 'vite';
import {visualizer} from 'rollup-plugin-visualizer';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {inlineNodeReads} from './vite-plugins/inline-node-reads.mjs';
import {blocksMedia} from './vite-plugins/blocks-media.mjs';
import {jsonImport} from './vite-plugins/json-import.mjs';
import postcssImport from 'postcss-import';
import postcssSimpleVars from 'postcss-simple-vars';
import autoprefixer from 'autoprefixer';
import {twRecolor} from './vite-plugins/tw-recolor.mjs';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.ROOT || '/';

// @why 这 7 个包是纯 CommonJS（vm 里 514 处 require、render 54、audio 23、storage 34、
// svg 27、parser 89、fonts 7），源码里没有任何 import/export。Vite 的 dev server 直接
// 把源码发给浏览器执行，遇到 require 会抛 "require is not defined"。
// @constraint 必须显式列进 optimizeDeps.include。它们是 pnpm 的 workspace 软链接，
// Vite 默认把 linked 包当源码（不预打包），只有写进 include 才会交给 esbuild 转成 ESM。
// @constraint 新增 CJS 包时要同步加进来，否则症状是运行时报 require 未定义，不是构建失败。
const CJS_PACKAGES = [
    // org 自有、但上游就是 CJS 的运行时库：预打包后浏览器才能用。
    '@sailfish/nanolog',
    '@sailfish/jszip',
    '@sailfish/startaudiocontext',
    '@sailfish/sb3fix',
    '@sailfish/ancient-hull.js',
    '@sailfish/paper',
    // @why 这些外部包的 CJS 依赖藏在 vm 的预打包产物里，Vite 的静态扫描看不到。
    // 不在启动时一次列全，浏览器加载时会逐批发现新依赖并触发二次预打包，
    // 已发出的请求全部 504 (Outdated Optimize Dep) + 自动 reload，
    // 表现为页面反复白屏闪烁，且每次刷新的报错都不一样。
    '@microbit/microbit-universal-hex',
    'balance-text',
    'bowser',
    'classnames',
    'computed-style-to-inline-style',
    'dapjs',
    'js-base64',
    'lodash.debounce',
    'lodash.defaultsdeep',
    'lodash.throttle',
    'omggif',
    'papaparse',
    'query-string',
    'react-draggable',
    'react-intl',
    'react-modal',
    'react-redux',
    'react-responsive',
    'react-tabs',
    'react-virtualized',
    'redux',
    'wav-encoder',
    'xhr',
];

export default defineConfig({
    root: dirname,
    base: ROOT,
    // webpack 的 CopyWebpackPlugin 把 static/ 平铺到产物根目录，Vite 用 publicDir 等价实现
    publicDir: path.resolve(dirname, 'static'),
    plugins: [
                // `!raw-loader!` 导入），在 rolldownOptions 侧处理 CJS 包的预打包
        // （vm/render/storage 里的 require('worker-loader!...')）。漏掉任一处都会
        // 出现 "No such file or directory" 而不是语法错误，很难从报错反推。
        ...(process.env.ANALYZE ? [visualizer({filename: 'stats.json', template: 'raw-data', gzipSize: true})] : []),
        twRecolor(),
        inlineNodeReads(),
        blocksMedia(dirname),
        jsonImport(),
        react({
            // @why 上游代码把 JSX 写在 .js 里（scratch-gui 的历史惯例），插件默认只处理
            // .jsx/.tsx，不放宽 include 的话 .js 里的 JSX 会原样进浏览器然后语法报错。
            include: ['**/*.js', '**/*.jsx'],
            // @constraint 项目跑 React 16.14，没有完整的 jsx-runtime 支持，
            // 必须走 classic 运行时（React.createElement），不能自动注入 jsx()。
            jsxRuntime: 'classic'
        })
    ],
    css: {
        // @why 复刻 webpack css-loader {modules:true, camelCase:true} 的类名映射：
        // 既导出原始类名，也导出 - / __ 分隔转驼峰的别名（react-tabs__tab → reactTabsTab）。
        // Vite 内置 camelCaseOnly 只处理单横线，漏掉 BEM 双下划线，会让 tabStyles.reactTabsTab 变 undefined。
        modules: {
            // @constraint 回调的返回值是「导出键名」，值永远是生成的类名，不是类名本身。
            // 只有单横线的类（.stage、.gui）必须回退到原始名，返回 [generated] 会让
            // styles.stage 变 undefined —— 症状是整块布局塌成 0 高，且没有任何报错。
            localsConvention: (original, generated) => {
                const camel = original
                    .replace(/([-_])+([a-zA-Z0-9])/g, (_, _sep, ch) => ch.toUpperCase());
                return camel === original ? original : [original, camel];
            },
            // @why 必须复刻 webpack 的 localIdentName `[name]_[local]_[hash:base64:5]`：
            // 大量上游代码（尤其是 addons 的 userstyle.css 与 addon.tab.scratchClass）
            // 靠 `[class*="gui_tabs"]`、`[class*="input_input-form"]` 这类子串匹配定位元素，
            // Vite 默认的 `_local_hash_line` 不含文件名，会让这些选择器全部静默失效。
            // @constraint 文件名里的 `.module` 要去掉：webpack 的 [name] 对应 input.css → input，
            // 而本仓改名为 input.module.css，不剥离就变成 input.module_input_hash，前缀对不上。
            generateScopedName: (localName, filename) => {
                const file = path.basename(filename)
                    .replace(/\.module\.css$/i, '')
                    .replace(/\.css$/i, '');
                // 与 webpack 无关的稳定短哈希：只用于避免不同模块同名类冲突。
                let hash = 5381;
                const seed = `${file}_${localName}`;
                for (let i = 0; i < seed.length; i++) {
                    hash = ((hash << 5) + hash + seed.charCodeAt(i)) >>> 0;
                }
                const digest = Buffer.from(String(hash)).toString('base64url').slice(0, 5);
                return `${file}_${localName}_${digest}`;
            }
        },
        // @constraint 上游 97 个 css 用 @import、14 个用 $var（postcss-simple-vars），
        // 丢掉任一环都会让样式大面积失效且无报错。Vite 原生 css 走这条 postcss 链。
        postcss: {
            plugins: [postcssImport(), postcssSimpleVars(), autoprefixer()]
        }
    },
    define: {
        // @constraint global / Buffer 是 webpack 自动注入的 Node 全局，vm 与若干
        // 依赖（buffer、events polyfill）在模块初始化时直接读它们。Vite 只跑浏览器
        // ESM，不注入，症状是 "global is not defined" 且发生在预打包产物里
        // —— 源码里搜不到，很容易误判成依赖问题。
        global: 'globalThis',
        Buffer: 'globalThis.Buffer',
        // @why 上游有 src/playground/public-path.js 做 `__webpack_public_path__ = ROOT`，
        // 那是 webpack 运行时全局变量，Vite 里不存在。不定义会在入口第一行抛
        // ReferenceError，页面直接白屏且没有任何网络错误 —— 极难定位。
        // @constraint Vite 的 base 配置已经静态处理了 publicPath，这里给个全局
        // 空壳只为让赋值语句不炸，它不参与资源 URL 解析。
        __webpack_public_path__: 'globalThis.__webpack_public_path__',
        // 运行时引用未定义变量，而不是构建报错 —— 症状是页面白屏 + ReferenceError。
        'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
        'process.env.DEBUG': JSON.stringify(process.env.DEBUG === 'true'),
        'process.env.ROOT': JSON.stringify(ROOT),
        'process.env.ROUTING_STYLE': JSON.stringify(process.env.ROUTING_STYLE || 'filehash'),
        'process.env.ENABLE_SERVICE_WORKER': JSON.stringify(process.env.ENABLE_SERVICE_WORKER || ''),
        'process.env.ENABLE_WINDCHIMES': JSON.stringify(process.env.ENABLE_WINDCHIMES || '')
    },
    resolve: {
        alias: {
            // 两个包在 GUI 内部替换实现
            'text-encoding': path.resolve(dirname, 'src/lib/tw-text-encoder'),
            // vm/render 直接 `class X extends EventEmitter`，必须指到浏览器版 events
            events: path.resolve(dirname, 'node_modules/events/events.js')
        }
    },
    optimizeDeps: {
        include: CJS_PACKAGES,
        // @constraint Vite 8 换成了 Rolldown 内核，esbuildOptions 已标记 deprecated
        // 且不会作用于预打包。插件必须挂在这里，否则 CJS 包里的 inline loader 语法
        // 会在预打包阶段报 "No such file or directory"。
        rolldownOptions: {
            plugins: [inlineNodeReads()]
        }
    },
    build: {
        // @why webpack 时代按 entry 生成 editor/player/embed/fullscreen/addons/credits
        // 六个页面；Vite 走多页构建，必须显式列出，否则只会产出 index.html。
        rollupOptions: {
            input: {
                index: path.resolve(dirname, 'index.html'),
                player: path.resolve(dirname, 'player.html'),
                embed: path.resolve(dirname, 'embed.html'),
                fullscreen: path.resolve(dirname, 'fullscreen.html'),
                addons: path.resolve(dirname, 'addons.html'),
                credits: path.resolve(dirname, 'credits.html')
            }
        }
    },
    server: {
        port: Number(process.env.PORT) || 8601,
        host: '0.0.0.0',
        // @why 共享内存需要跨源隔离，否则 vm 的 workaround 路径会退化。
        // 与 webpack.config.js 的 devServer.headers 保持一致。
        headers: {
            'Document-Isolation-Policy': 'isolate-and-credentialless'
        }
    }
});
