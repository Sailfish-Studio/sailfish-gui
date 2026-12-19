#!/usr/bin/env node
/**
 * End-to-end smoke test for the Sailfish Studio editor.
 *
 * Boots the production build (vite preview), drives it with a real Chromium and
 * asserts the editor actually works: blocks render, the stage exists, switching
 * the UI language loads the right message bundle, opening the Costumes tab pulls
 * the lazily loaded paint editor, and the console stays clean.
 *
 * Usage: bun run test:e2e
 *   CHROMIUM_PATH  optional path to a Chromium binary (defaults to Playwright's)
 *   E2E_PORT       preview port (default 4178)
 *   E2E_BASE_URL   run the same checks against an already-deployed site (e.g.
 *                  https://sailfish-studio.pages.dev) instead of a local preview
 */
import {spawn} from 'node:child_process';
import process from 'node:process';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const PORT = Number(process.env.E2E_PORT) || 4178;
const EXTERNAL_BASE = process.env.E2E_BASE_URL;
const BASE = EXTERNAL_BASE
    ? (EXTERNAL_BASE.endsWith('/') ? EXTERNAL_BASE : `${EXTERNAL_BASE}/`)
    : `http://127.0.0.1:${PORT}/`;
const CHROMIUM_PATH = process.env.CHROMIUM_PATH || undefined;

const results = [];
const check = async (name, fn) => {
    const started = Date.now();
    try {
        await fn();
        results.push({name, ok: true, ms: Date.now() - started});
        console.log(`  ok   ${name} (${Date.now() - started}ms)`);
    } catch (error) {
        results.push({name, ok: false, ms: Date.now() - started, error: String(error.message || error)});
        console.log(`  FAIL ${name}: ${error.message}`);
    }
};

const startPreview = async () => {
    const server = spawn('bunx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
        stdio: ['ignore', 'pipe', 'pipe'],
        env: process.env
    });
    let output = '';
    server.stdout.on('data', chunk => {
        output += chunk;
    });
    server.stderr.on('data', chunk => {
        output += chunk;
    });
    const deadline = Date.now() + 60000;
    while (Date.now() < deadline) {
        try {
            const response = await fetch(BASE);
            if (response.ok) return server;
        } catch {
            // not up yet
        }
        await new Promise(resolve => setTimeout(resolve, 300));
    }
    server.kill('SIGKILL');
    throw new Error(`vite preview did not start:\n${output}`);
};

const newPage = async browser => {
    const context = await browser.newContext({viewport: {width: 1440, height: 900}});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(`[pageerror] ${error.message.slice(0, 200)}`));
    page.on('console', message => {
        if (message.type() === 'error') errors.push(`[console] ${message.text().slice(0, 200)}`);
    });
    return {context, page, errors};
};

const waitForEditor = async page => {
    await page.waitForSelector('.blocklyDraggable', {timeout: 90000});
    await page.waitForTimeout(1500);
};

const main = async () => {
    let server = null;
    if (EXTERNAL_BASE) {
        console.log(`testing deployed site ${BASE}`);
    } else {
        console.log(`starting vite preview on ${PORT}`);
        server = await startPreview();
    }
    const browser = await chromium.launch({
        executablePath: CHROMIUM_PATH,
        args: ['--no-sandbox', '--no-proxy-server', '--use-gl=swiftshader']
    });
    const metrics = {};
    try {
        await check('english: editor boots with 100+ blocks, a stage and a sprite list', async () => {
            const {context, page, errors} = await newPage(browser);
            const started = Date.now();
            await page.goto(BASE, {waitUntil: 'domcontentloaded', timeout: 90000});
            await waitForEditor(page);
            metrics.firstBlockMs = Date.now() - started;
            const info = await page.evaluate(() => ({
                title: document.title,
                blocks: document.querySelectorAll('.blocklyDraggable').length,
                canvas: Boolean(document.querySelector('canvas')),
                sprites: document.querySelectorAll("[class*='sprite-selector_sprite-wrapper']").length,
                text: document.body.innerText
            }));
            assert.ok(info.title.includes('Sailfish Studio'), `unexpected title: ${info.title}`);
            assert.ok(info.blocks >= 100, `expected >=100 blocks, got ${info.blocks}`);
            assert.ok(info.canvas, 'stage canvas missing');
            assert.ok(info.sprites >= 1, 'sprite list missing');
            assert.ok(info.text.includes('Code') && info.text.includes('Costumes'), 'editor chrome missing');
            assert.equal(errors.length, 0, `console errors: ${errors.join(' | ')}`);
            await context.close();
        });

        await check('File > Save to separate file downloads a valid .sb3', async () => {
            const {context, page, errors} = await newPage(browser);
            await page.goto(BASE, {waitUntil: 'domcontentloaded', timeout: 90000});
            await waitForEditor(page);
            await page.click("div[class*='menu-bar_menu-bar-item']:has-text('File')");
            await page.waitForSelector("li[class^='menu_menu-item']", {timeout: 15000});
            // JSZip is loaded on demand (sailfish-vm#4), so this also covers the async save path.
            let save = null;
            for (const handle of await page.$$("li[class^='menu_menu-item']")) {
                if ((await handle.innerText()).trim().startsWith('Save to separate file')) {
                    save = handle;
                    break;
                }
            }
            assert.ok(save, 'save menu item not found');
            const downloadPromise = page.waitForEvent('download', {timeout: 30000});
            await save.click();
            const download = await downloadPromise;
            const buffer = await readFile(await download.path());
            assert.equal(buffer.subarray(0, 2).toString('latin1'), 'PK', 'downloaded file is not a zip');
            assert.ok(buffer.length > 500, `sb3 too small: ${buffer.length} bytes`);
            assert.equal(errors.length, 0, `console errors: ${errors.join(' | ')}`);
            await context.close();
        });

        await check('landing: splash fades out, hero renders, featured projects load', async () => {
            const {context, page, errors} = await newPage(browser);
            await page.addInitScript(() => {
                window.__splashFadeSeen = false;
                document.addEventListener('DOMContentLoaded', () => {
                    const splash = document.getElementById('sa-splash');
                    if (!splash) return;
                    new MutationObserver(() => {
                        if (splash.classList.contains('sa-splash--out')) window.__splashFadeSeen = true;
                    }).observe(splash, {attributes: true, attributeFilter: ['class']});
                });
            });
            await page.goto(`${BASE}player.html`, {waitUntil: 'domcontentloaded', timeout: 90000});
            await page.waitForSelector('.sa-hero', {timeout: 30000});
            await page.waitForFunction(() => !document.getElementById('sa-splash'), {timeout: 30000});
            await page.waitForSelector("[class*='studioview_studioview-project_']", {timeout: 30000});
            const info = await page.evaluate(() => ({
                splashFaded: window.__splashFadeSeen === true,
                heroTitle: document.querySelector('.sa-hero__title')?.innerText.trim() || '',
                searchInput: Boolean(document.querySelector("[class*='project-input_input_']")),
                cards: document.querySelectorAll("[class*='studioview_studioview-project_']").length,
                editorLink: document.querySelector('.sa-btn--primary')?.getAttribute('href') || '',
                footer: Boolean(document.querySelector("[class*='interface_footer_']"))
            }));
            assert.ok(info.splashFaded, 'splash did not fade out');
            assert.ok(info.heroTitle.includes('Sailfish'), `hero title missing: ${info.heroTitle}`);
            assert.ok(info.searchInput, 'project search input missing');
            assert.ok(info.cards > 0, 'featured projects did not render');
            assert.ok(info.editorLink === '/' || info.editorLink.endsWith('/editor'), `unexpected editor link: ${info.editorLink}`);
            assert.ok(info.footer, 'footer missing');
            assert.equal(errors.length, 0, `console errors: ${errors.join(' | ')}`);
            await context.close();
        });

        await check('chinese locale: message bundle loads on demand', async () => {
            const {context, page, errors} = await newPage(browser);
            await page.addInitScript(() => localStorage.setItem('tw:language', 'zh-cn'));
            await page.goto(BASE, {waitUntil: 'domcontentloaded', timeout: 90000});
            await waitForEditor(page);
            const text = await page.evaluate(() => document.body.innerText);
            assert.ok(text.includes('文件') && text.includes('造型'), 'Chinese UI strings missing');
            // Addon strings (l10n-entries chunks) must load on startup too, not just the editor chrome.
            await page.waitForFunction(
                () => Boolean(document.querySelector('.sa-find-bar') || document.querySelector('.sa-mcp-input')),
                {timeout: 30000}
            );
            const sprite = await page.$("[class*='sprite-selector_sprite-wrapper']");
            assert.ok(sprite, 'sprite item not found');
            await sprite.click({button: 'right'});
            const folderItem = await page.waitForSelector('.sa-folders-create-folder', {timeout: 15000});
            const folderLabel = (await folderItem.innerText()).trim();
            assert.ok(folderLabel.includes('创建文件夹'), `addon label not localized: ${folderLabel}`);
            assert.equal(errors.length, 0, `console errors: ${errors.join(' | ')}`);
            await context.close();
        });

        await check('language menu: switches to Chinese at runtime and localizes blocks', async () => {
            const {context, page, errors} = await newPage(browser);
            await page.goto(BASE, {waitUntil: 'domcontentloaded', timeout: 90000});
            await waitForEditor(page);
            const englishBlocks = await page.evaluate(() => document.body.innerText.includes('Motion'));
            assert.ok(englishBlocks, 'English block toolbox missing before switch');
            await page.click("div[class*='menu-bar_menu-bar-item']:has-text('Settings')");
            const languageItem = await page.waitForSelector(
                "li[class^='menu_menu-item']:has-text('Language')",
                {timeout: 10000}
            );
            await languageItem.hover();
            await page.waitForTimeout(800);
            let zh = null;
            for (const handle of await page.$$("li[class^='menu_menu-item']")) {
                if ((await handle.innerText()).trim() === '简体中文') {
                    zh = handle;
                    break;
                }
            }
            assert.ok(zh, 'Chinese menu item not found');
            await zh.scrollIntoViewIfNeeded();
            await zh.click();
            // Block catalogs and UI message bundles are loaded on demand per locale
            // (sailfish-blocks#3, GUI i18n split), so wait for both to arrive.
            await page.waitForFunction(
                () => (document.body.innerText.includes('运动') || document.body.innerText.includes('外观')) &&
                    document.body.innerText.includes('文件'),
                {timeout: 30000}
            );
            const result = await page.evaluate(() => ({
                zhMenu: document.body.innerText.includes('文件'),
                zhBlocks: document.body.innerText.includes('运动') || document.body.innerText.includes('外观'),
                localeChunk: performance.getEntriesByType('resource').some(entry => /assets\/zh-cn-/.test(entry.name))
            }));
            assert.ok(result.zhMenu, 'UI strings were not localized');
            assert.ok(result.zhBlocks, 'block toolbox was not localized');
            assert.ok(result.localeChunk, 'zh-cn chunk was not loaded on demand');
            // Addon messages must reload when the locale changes at runtime.
            await page.waitForFunction(
                () => Boolean(document.querySelector('.sa-find-bar') || document.querySelector('.sa-mcp-input')),
                {timeout: 30000}
            );
            const sprite = await page.$("[class*='sprite-selector_sprite-wrapper']");
            assert.ok(sprite, 'sprite item not found');
            await sprite.click({button: 'right'});
            const folderItem = await page.waitForSelector('.sa-folders-create-folder', {timeout: 15000});
            const folderLabel = (await folderItem.innerText()).trim();
            assert.ok(folderLabel.includes('创建文件夹'), `addon label not localized after runtime switch: ${folderLabel}`);
            assert.equal(errors.length, 0, `console errors: ${errors.join(' | ')}`);
            await context.close();
        });

        await check('addons settings page: Chinese locale localizes addon names and descriptions', async () => {
            const {context, page, errors} = await newPage(browser);
            await page.goto(`${BASE}addons.html?locale=zh-cn`, {waitUntil: 'domcontentloaded', timeout: 90000});
            await page.waitForSelector("[class*='settings_addon_']", {timeout: 45000});
            await page.waitForFunction(() => {
                const el = document.querySelector("[class*='settings_addon-title-text_']");
                return Boolean(el) && el.textContent.trim() === '调试器';
            }, {timeout: 30000});
            await page.waitForFunction(() => !document.getElementById('sa-splash'), {timeout: 15000});
            const info = await page.evaluate(() => {
                const clean = value => (value || '').replace(/\s+/g, ' ').trim();
                return {
                    lang: document.documentElement.lang,
                    title: document.title,
                    splashGone: !document.getElementById('sa-splash'),
                    names: [...document.querySelectorAll("[class*='settings_addon-title-text_']")].slice(0, 6)
                        .map(element => clean(element.textContent)),
                    body: clean(document.body.innerText)
                };
            });
            assert.equal(info.lang, 'zh-cn', `unexpected lang: ${info.lang}`);
            assert.ok(info.title.includes('插件设置'), `page title not localized: ${info.title}`);
            assert.ok(info.splashGone, 'splash did not fade out');
            assert.ok(info.names.includes('调试器'), `addon names not localized: ${info.names.join(', ')}`);
            assert.ok(info.names.includes('开发者工具'), `developer tools name missing: ${info.names.join(', ')}`);
            assert.ok(info.body.includes('为编辑器添加了新的菜单选项'), 'addon description not localized');
            assert.ok(!info.body.includes('Adds new menu options'), 'untranslated English description still present');
            assert.equal(errors.length, 0, `console errors: ${errors.join(' | ')}`);
            await context.close();
        });

        await check('costumes tab: lazily loads the paint editor', async () => {
            const {context, page, errors} = await newPage(browser);
            await page.goto(BASE, {waitUntil: 'domcontentloaded', timeout: 90000});
            await waitForEditor(page);
            const tab = await page.$('[role="tab"]:has-text("Costumes")');
            assert.ok(tab, 'Costumes tab not found');
            await tab.click();
            await page.waitForSelector('[class*="paint-editor"]', {timeout: 60000});
            await page.waitForTimeout(1000);
            const loaded = await page.evaluate(() => {
                const scriptFiles = performance.getEntriesByType('resource').map(entry => entry.name);
                return {
                    paintEditor: Boolean(document.querySelector('[class*="paint-editor"]')),
                    lazyChunk: scriptFiles.some(name => /assets\/src-|assets\/paint/.test(name))
                };
            });
            assert.ok(loaded.paintEditor, 'paint editor did not mount');
            assert.ok(loaded.lazyChunk, 'paint editor chunk was not loaded on demand');
            assert.equal(errors.length, 0, `console errors: ${errors.join(' | ')}`);
            await context.close();
        });

        await check('addons: sprite context menu gains folder actions and creating a folder works', async () => {
            const {context, page, errors} = await newPage(browser);
            await page.goto(BASE, {waitUntil: 'domcontentloaded', timeout: 90000});
            await waitForEditor(page);
            // Addons are loaded during idle time after the first render.
            await page.waitForFunction(
                () => Boolean(document.querySelector('.sa-find-bar') || document.querySelector('.sa-mcp-input')),
                {timeout: 30000}
            );
            const sprite = await page.$("[class*='sprite-selector_sprite-wrapper']");
            assert.ok(sprite, 'sprite item not found');
            await sprite.click({button: 'right'});
            await page.waitForSelector('.sa-folders-create-folder', {timeout: 15000});
            await page.click('.sa-folders-create-folder');
            const nameInput = await page.waitForSelector("input[class*='prompt_']", {timeout: 15000});
            await nameInput.fill('MyFolder');
            await page.click("[class*='prompt_ok-button']");
            await page.waitForFunction(
                () => document.querySelectorAll("[class*='sa-folders-folder']").length > 0,
                {timeout: 15000}
            );
            const state = await page.evaluate(() => ({
                folders: document.querySelectorAll("[class*='sa-folders-folder']").length,
                text: document.body.innerText
            }));
            assert.ok(state.folders >= 1, 'folder was not created');
            assert.ok(state.text.includes('MyFolder'), 'folder name missing from the sprite list');
            assert.equal(errors.length, 0, `console errors: ${errors.join(' | ')}`);
            await context.close();
        });

        await check('sounds tab: switches tab and does not preload the sound editor', async () => {
            const {context, page, errors} = await newPage(browser);
            await page.goto(BASE, {waitUntil: 'domcontentloaded', timeout: 90000});
            await waitForEditor(page);
            const tab = await page.$('[role="tab"]:has-text("Sounds")');
            assert.ok(tab, 'Sounds tab not found');
            await tab.click();
            await page.waitForSelector('[class*="asset-panel_wrapper"]', {timeout: 30000});
            const state = await page.evaluate(() => ({
                selected: [...document.querySelectorAll('[role="tab"]')]
                    .some(element => element.textContent.includes('Sounds') && element.getAttribute('aria-selected') === 'true'),
                // The default project has no sounds, so the (heavy) sound editor must
                // not be loaded just by opening the tab.
                soundEditorLoaded: [...performance.getEntriesByType('resource')]
                    .some(entry => /assets\/sound-editor-/.test(entry.name))
            }));
            assert.ok(state.selected, 'Sounds tab did not become active');
            assert.equal(state.soundEditorLoaded, false, 'sound editor chunk loaded too early');
            assert.equal(errors.length, 0, `console errors: ${errors.join(' | ')}`);
            await context.close();
        });
    } finally {
        await browser.close();
        if (server) server.kill('SIGTERM');
    }

    const failed = results.filter(result => !result.ok);
    console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
    console.log(`first block rendered after ~${metrics.firstBlockMs}ms`);
    if (failed.length) {
        process.exitCode = 1;
    }
};

await main();
