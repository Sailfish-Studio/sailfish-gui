import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

const PORT = 4181;
const BASE = `http://127.0.0.1:${PORT}/`;
const server = spawn('bunx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
    stdio: 'ignore',
    env: process.env
});
for (let i = 0; i < 100; i++) {
    try {
        const response = await fetch(BASE);
        if (response.ok) break;
    } catch { /* not up */ }
    await new Promise(resolve => setTimeout(resolve, 300));
}
const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--no-sandbox', '--no-proxy-server', '--use-gl=swiftshader']
});
const page = await browser.newPage({viewport: {width: 1440, height: 900}});
await page.goto(BASE, {waitUntil: 'domcontentloaded'});
await page.waitForSelector('.blocklyDraggable', {timeout: 90000});
await page.waitForTimeout(2500);
const elements = await page.evaluate(() => {
    const found = [];
    for (const element of document.querySelectorAll('*')) {
        const rect = element.getBoundingClientRect();
        // the floating dango cat sits around x=890..920, y=110..150
        if (rect.left > 880 && rect.left < 930 && rect.top > 100 && rect.top < 165 && rect.width > 3 && rect.height > 3 && rect.width < 120 && rect.height < 120) {
            found.push({
                tag: element.tagName,
                cls: String(element.className).slice(0, 80),
                rect: [Math.round(rect.left), Math.round(rect.top), Math.round(rect.width), Math.round(rect.height)],
                src: element.getAttribute && (element.getAttribute('src') || '').slice(0, 60)
            });
        }
    }
    return found.filter(e => !e.cls.includes('monitor') && !e.cls.includes('stage')).slice(0, 20);
});
console.log(JSON.stringify(elements, null, 2));
await browser.close();
server.kill('SIGTERM');
