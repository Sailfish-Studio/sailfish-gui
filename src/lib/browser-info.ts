/**
 * Tiny user-agent sniffing helpers.
 *
 * Replaces the `bowser` package (~57 KB) — the editor only needs to know whether
 * it runs on a tablet and whether the primary modifier is Cmd, plus which of the
 * three engine families is in use for a fullscreen fallback.
 */

const ua = () => (typeof navigator === 'undefined' ? '' : navigator.userAgent);

export const isTablet = (): boolean => {
    const agent = ua();
    if (/iPad|Tablet|PlayBook|Silk/i.test(agent)) return true;
    // Android tablets do not carry "Mobile" in their user agent.
    return /Android/i.test(agent) && !/Mobile/i.test(agent);
};

export const isMac = (): boolean => /Mac OS X|Macintosh/i.test(ua()) && !isTablet();

export const browserFamily = (): 'webkit' | 'blink' | 'gecko' | 'other' => {
    const agent = ua();
    if (/Firefox\//.test(agent)) return 'gecko';
    if (/Edg\/|Chrome\/|Chromium\//.test(agent)) return 'blink';
    if (/AppleWebKit\//.test(agent)) return 'webkit';
    return 'other';
};
