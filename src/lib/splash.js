/**
 * Boot splash helpers (Sailfish UI v2).
 *
 * The splash markup and its fade-out function live in each entry HTML so the
 * branded loading screen paints before the JS bundle (see static/splash.css and
 * the inline `#sa-splash` block). The app calls `hideSplash()` once the editor
 * is actually ready, so the fade happens after project loading rather than on
 * first paint. A 15s fallback timer in the HTML guarantees it never sticks.
 */
export const hideSplash = () => {
    if (typeof window === 'undefined') return;
    if (typeof window.__saSplashHide === 'function') {
        window.__saSplashHide();
    }
};

/** Let the workspace animate its blocks in after a project has loaded. */
export const announceProjectReady = () => {
    if (typeof document === 'undefined') return;
    document.dispatchEvent(new CustomEvent('sa:project-ready'));
};
