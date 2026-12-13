import {browserFamily, isTablet} from './browser-info.ts';

/**
 * Helper method to request full screen in the browser when on a tablet.
 */
export default function () {
    if (isTablet()) {
        const family = browserFamily();
        if (family !== 'gecko' && document.documentElement.webkitRequestFullScreen) {
            document.documentElement.webkitRequestFullScreen();
        }
        if (family === 'gecko' && document.documentElement.mozRequestFullScreen) {
            document.documentElement.mozRequestFullScreen();
        }
    }
}
