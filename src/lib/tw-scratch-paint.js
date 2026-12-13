import React from 'react';

/**
 * The paint editor is the heaviest part of the GUI (paper.js alone is a few MB of
 * JavaScript), so it is loaded on demand instead of being part of the initial
 * bundle. The reducer still has to be synchronous for Redux, so this module keeps
 * the loaded module around and forwards actions once it is available.
 */

let paintModule = null;
let paintPromise = null;
let seeded = false;

const loadPaint = () => {
    if (!paintPromise) {
        paintPromise = import('@sailfish/paint').then(module => {
            paintModule = module;
            return module;
        });
    }
    return paintPromise;
};

const ScratchPaintReducer = (state, action) => {
    if (action && action.type === '@sailfish/gui/navigation/ACTIVATE_TAB' && action.activeTabIndex === 1) {
        // Warm the chunk as soon as the user picks the Costumes tab.
        loadPaint();
    }
    if (!paintModule) {
        return state === undefined ? {} : state;
    }
    if (!seeded) {
        // First action after the chunk arrived: let the real reducer build its
        // initial state, then apply the action like Redux would on startup.
        seeded = true;
        state = paintModule.ScratchPaintReducer(undefined, action);
        return state;
    }
    return paintModule.ScratchPaintReducer(state, action);
};

const PaintEditor = React.lazy(() => loadPaint().then(module => ({default: module.default})));

export {
    PaintEditor as default,
    ScratchPaintReducer,
    loadPaint
};
