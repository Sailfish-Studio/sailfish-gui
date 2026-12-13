/**
 * TurboWarp's extra translations live outside Scratch's message catalogs.
 *
 * They used to be merged into every locale at startup, which pulled a ~500 KB
 * JSON file into the initial bundle. The data is now split per locale by
 * `scripts/split-tw-translations.mjs` and loaded on demand: English needs none
 * of it (the strings fall back to `defaultMessage`), every other locale fetches
 * a ~10 KB chunk after the first paint and the provider re-renders.
 */

const cache = new Map();

/** Locales whose translations live under a different file name. */
const ALIASES = {
    'es-419': 'es'
};

const chunkFor = locale => ALIASES[locale] || locale;

/**
 * Load the TurboWarp additions for one locale. Resolves to `null` when there is
 * no translation for it.
 * @param {string} locale
 * @returns {Promise<Record<string, string> | null>}
 */
const loadAdditionalTranslations = locale => {
    const key = chunkFor(String(locale).toLowerCase());
    if (cache.has(key)) {
        return cache.get(key);
    }
    const promise = import(`./generated/${key}.json`)
        .then(module => module.default)
        .catch(() => null);
    cache.set(key, promise);
    return promise;
};

/**
 * Merge extra translations into one locale's messages without mutating either.
 * @param {Record<string, string>} messages
 * @param {Record<string, string> | null} translations
 * @returns {Record<string, string>}
 */
const mergeAdditionalTranslations = (messages, translations) => {
    if (!translations) {
        return messages;
    }
    return Object.assign({}, messages, translations);
};

export {
    loadAdditionalTranslations,
    mergeAdditionalTranslations
};
export default loadAdditionalTranslations;
