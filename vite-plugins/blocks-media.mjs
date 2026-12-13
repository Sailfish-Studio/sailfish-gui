import fs from 'node:fs';
import path from 'node:path';

// Blockly 通过 `<base>/static/blocks-media/<theme>/<file>` 取图标和音效，
// 这些文件在 webpack 时代由 CopyWebpackPlugin 从 @sailfish/blocks/media 拷进产物。
// Vite 的 publicDir（static/）里没有它们，dev 与 Pages 都会 404，症状是积木的
// 绿旗/缩放/下拉箭头等图标缺失，但控制台只有零散的资源 404。
//
// 这里在 dev 用中间件直接读包内文件，构建结束时再落盘到 dist/static/blocks-media，
// 不让仓库里出现一份需要同步的拷贝。
const URL_PREFIX = '/static/blocks-media/';
const MIME = {
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.mp3': 'audio/mpeg',
    '.ogg': 'audio/ogg',
    '.wav': 'audio/wav',
    '.json': 'application/json'
};

export const blocksMedia = editorRoot => {
    // @why 独立仓库布局下 @sailfish/blocks 装在 node_modules 里；旧的
    // `../packages/sailfish-blocks/media` 是 monorepo 时代的路径，已不存在，
    // 保留它会让插件静默不命中 -> /static/blocks-media/* 全部 404 -> 积木碎图。
    const candidates = [
        path.resolve(editorRoot, 'node_modules/@sailfish/blocks/media'),
        path.resolve(editorRoot, '../sailfish-blocks/media')
    ];
    const blocksMediaDir = candidates.find(candidate => fs.existsSync(candidate)) || candidates[0];
    const highContrastDir = path.resolve(
        editorRoot,
        'src/lib/themes/blocks/high-contrast-media/blocks-media'
    );

    // high-contrast 覆盖优先于默认主题。
    const candidatesFor = relative => {
        const [theme, ...rest] = relative.split('/');
        const file = rest.join('/');
        if (theme === 'high-contrast') {
            return [path.join(highContrastDir, file), path.join(blocksMediaDir, file)];
        }
        return [path.join(blocksMediaDir, file)];
    };

    const find = relative => candidatesFor(relative).find(f => {
        try {
            return fs.statSync(f).isFile();
        } catch {
            return false;
        }
    });

    let outDir = null;
    let isBuild = false;

    return {
        name: 'sailfish-blocks-media',

        configResolved (config) {
            outDir = config.build.outDir;
            isBuild = config.command === 'build';
        },

        configureServer (server) {
            server.middlewares.use((req, res, next) => {
                const url = (req.url || '').split('?')[0];
                if (!url.startsWith(URL_PREFIX)) {
                    return next();
                }
                const relative = decodeURIComponent(url.slice(URL_PREFIX.length));
                const file = find(relative);
                if (!file) {
                    return next();
                }
                res.setHeader('Content-Type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
                res.setHeader('Cache-Control', 'no-cache');
                fs.createReadStream(file).pipe(res);
            });
        },

        closeBundle () {
            if (!isBuild) {
                return;
            }
            const target = path.join(outDir, 'static', 'blocks-media');
            if (!fs.existsSync(blocksMediaDir)) {
                this.warn(`blocks media directory not found: ${blocksMediaDir}`);
                return;
            }
            for (const theme of ['default', 'high-contrast']) {
                const dest = path.join(target, theme);
                fs.mkdirSync(dest, {recursive: true});
                // media/ 下有 extensions/ 子目录，必须递归拷贝。
                fs.cpSync(blocksMediaDir, dest, {recursive: true});
                if (theme === 'high-contrast' && fs.existsSync(highContrastDir)) {
                    fs.cpSync(highContrastDir, dest, {recursive: true, force: true});
                }
            }
        }
    };
};
