import {editorMessagesEn, loadEditorMessages} from '@sailfish/i18n/src/messages.ts';

import {loadAdditionalTranslations, mergeAdditionalTranslations} from '../lib/tw-translations/index.js';

/**
 * Locale message bundles are loaded on demand: the generated catalogs contain
 * every language (several MB) and the GUI only ever needs the active one.
 * English ships statically so the first render never waits for the network.
 */

const cache = new Map();

/**
 * Load the complete message bundle for one locale: Scratch's catalog plus the
 * extra TurboWarp strings.
 * @param {string} locale
 * @returns {Promise<Record<string, string>>}
 */
const loadLocaleMessages = locale => {
    if (locale === 'en') {
        return loadAdditionalTranslations(locale).then(extra => mergeAdditionalTranslations(editorMessagesEn, extra));
    }
    if (cache.has(locale)) {
        return cache.get(locale);
    }
    const promise = Promise.all([
        loadEditorMessages(locale).catch(() => editorMessagesEn),
        loadAdditionalTranslations(locale)
    ]).then(([catalog, extra]) => mergeAdditionalTranslations(catalog, extra));
    cache.set(locale, promise);
    return promise;
};

/** Messages that are always available without any async work. */
const initialMessages = {en: editorMessagesEn};

export {
    initialMessages,
    loadLocaleMessages
};
