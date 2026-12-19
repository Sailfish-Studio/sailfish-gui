/**
 * Cloudflare Pages routing for the Sailfish Studio editor.
 *
 * The editor is a multi-page Vite app (index/player/fullscreen/embed/addons/
 * credits) that uses wildcard routes such as /projects/:id and /projects/:id/editor.
 * Static hosts cannot infer those routes, and Pages `_redirects` placeholders would
 * also swallow root assets (e.g. /favicon.ico), so this Pages Function (advanced
 * mode) rewrites only the known route shapes and lets everything else fall through
 * to the static assets via env.ASSETS.
 *
 *   /                                   editor
 *   /editor                             editor
 *   /home                               homepage / player
 *   /fullscreen, /embed                 player modes
 *   /projects/:id                       player
 *   /projects/:id/editor                editor
 *   /projects/:id/fullscreen            fullscreen player
 *   /projects/:id/embed                 embed
 *   /:id, /:id/editor, ...              legacy wildcard URLs
 *   /addons, /credits                   standalone pages
 */
const ROUTES = [
    [/^\/$/, '/index.html'],
    [/^\/editor\/?$/, '/index.html'],
    [/^\/home\/?$/, '/player.html'],
    [/^\/fullscreen\/?$/, '/fullscreen.html'],
    [/^\/embed\/?$/, '/embed.html'],
    [/^\/addons\/?$/, '/addons.html'],
    [/^\/credits\/?$/, '/credits.html'],
    [/^\/projects\/\d+\/?$/, '/player.html'],
    [/^\/projects\/\d+\/editor\/?$/, '/index.html'],
    [/^\/projects\/\d+\/fullscreen\/?$/, '/fullscreen.html'],
    [/^\/projects\/\d+\/embed\/?$/, '/embed.html'],
    [/^\/(?:\d+)\/?$/, '/player.html'],
    [/^\/(?:\d+)\/editor\/?$/, '/index.html'],
    [/^\/(?:\d+)\/fullscreen\/?$/, '/fullscreen.html'],
    [/^\/(?:\d+)\/embed\/?$/, '/embed.html']
];

export default {
    async fetch (request, env) {
        const url = new URL(request.url);
        if (request.method === 'GET' || request.method === 'HEAD') {
            for (const [pattern, asset] of ROUTES) {
                if (pattern.test(url.pathname)) {
                    const assetUrl = new URL(asset, url.origin);
                    return env.ASSETS.fetch(new Request(assetUrl.toString(), {
                        method: request.method,
                        headers: request.headers
                    }));
                }
            }
        }
        return env.ASSETS.fetch(request);
    }
};
