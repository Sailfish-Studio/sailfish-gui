import {isRtl} from '@sailfish/i18n';
import editorMessages from '@sailfish/i18n/locales/editor-msgs';
import {mergeAdditionalTranslations} from '../lib/tw-translations/index.js';

import {LANGUAGE_KEY} from '../lib/detect-locale.js';

const UPDATE_LOCALES = '@sailfish/gui/locales/UPDATE_LOCALES';
const SELECT_LOCALE = '@sailfish/gui/locales/SELECT_LOCALE';
const ADD_LOCALE_TRANSLATIONS = '@sailfish/gui/locales/ADD_LOCALE_TRANSLATIONS';

const initialState = {
    isRtl: false,
    locale: 'en',
    messagesByLocale: editorMessages,
    messages: editorMessages.en
};

const reducer = function (state, action) {
    if (typeof state === 'undefined') state = initialState;
    switch (action.type) {
    case SELECT_LOCALE:
        return Object.assign({}, state, {
            isRtl: isRtl(action.locale),
            locale: action.locale,
            messagesByLocale: state.messagesByLocale,
            messages: state.messagesByLocale[action.locale]
        });
    case ADD_LOCALE_TRANSLATIONS: {
        if (state.locale !== action.locale) {
            // The user switched again while the chunk was loading.
            return state;
        }
        const messages = mergeAdditionalTranslations(state.messages, action.translations);
        return Object.assign({}, state, {
            isRtl: state.isRtl,
            locale: state.locale,
            messagesByLocale: Object.assign({}, state.messagesByLocale, {[action.locale]: messages}),
            messages
        });
    }
    case UPDATE_LOCALES:
        return Object.assign({}, state, {
            isRtl: state.isRtl,
            locale: state.locale,
            messagesByLocale: action.messagesByLocale,
            messages: action.messagesByLocale[state.locale]
        });
    default:
        return state;
    }
};

const selectLocale = function (locale) {
    // tw: store language in localStorage
    try {
        localStorage.setItem(LANGUAGE_KEY, locale);
    } catch (e) { /* ignore */ }
    return {
        type: SELECT_LOCALE,
        locale: locale
    };
};

const addLocaleTranslations = function (locale, translations) {
    return {
        type: ADD_LOCALE_TRANSLATIONS,
        locale: locale,
        translations: translations
    };
};

const setLocales = function (localesMessages) {
    return {
        type: UPDATE_LOCALES,
        messagesByLocale: localesMessages
    };
};
const initLocale = function (currentState, locale) {
    if (Object.prototype.hasOwnProperty.call(currentState.messagesByLocale, locale)) {
        return Object.assign(
            {},
            currentState,
            {
                isRtl: isRtl(locale),
                locale: locale,
                messagesByLocale: currentState.messagesByLocale,
                messages: currentState.messagesByLocale[locale]
            }
        );
    }
    // don't change locale if it's not in the current messages
    return currentState;
};
export {
    reducer as default,
    initialState as localesInitialState,
    addLocaleTranslations,
    initLocale,
    selectLocale,
    setLocales
};
