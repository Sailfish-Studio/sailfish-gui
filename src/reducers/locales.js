import {isRtl} from '@sailfish/i18n/src/supported-locales.ts';
import {initialMessages} from '../lib/i18n-loader.js';

import {LANGUAGE_KEY} from '../lib/detect-locale.js';

const UPDATE_LOCALES = '@sailfish/gui/locales/UPDATE_LOCALES';
const SELECT_LOCALE = '@sailfish/gui/locales/SELECT_LOCALE';
const ADD_LOCALE_MESSAGES = '@sailfish/gui/locales/ADD_LOCALE_MESSAGES';

const initialState = {
    isRtl: false,
    locale: 'en',
    messagesByLocale: initialMessages,
    messages: initialMessages.en
};

const reducer = function (state, action) {
    if (typeof state === 'undefined') state = initialState;
    switch (action.type) {
    case SELECT_LOCALE:
        return Object.assign({}, state, {
            isRtl: isRtl(action.locale),
            locale: action.locale,
            messagesByLocale: state.messagesByLocale,
            // Unknown yet: the loader dispatches ADD_LOCALE_MESSAGES when ready.
            messages: state.messagesByLocale[action.locale] || state.messagesByLocale.en
        });
    case ADD_LOCALE_MESSAGES: {
        const messagesByLocale = Object.assign({}, state.messagesByLocale, {
            [action.locale]: action.messages
        });
        if (state.locale !== action.locale) {
            // The user switched again while the bundle was loading.
            return Object.assign({}, state, {messagesByLocale});
        }
        return Object.assign({}, state, {
            isRtl: state.isRtl,
            locale: state.locale,
            messagesByLocale,
            messages: action.messages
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

const addLocaleMessages = function (locale, messages) {
    return {
        type: ADD_LOCALE_MESSAGES,
        locale: locale,
        messages: messages
    };
};

const setLocales = function (localesMessages) {
    return {
        type: UPDATE_LOCALES,
        messagesByLocale: localesMessages
    };
};
const initLocale = function (currentState, locale) {
    // The message bundle may not be loaded yet; the provider loads it and
    // dispatches ADD_LOCALE_MESSAGES.
    return Object.assign(
        {},
        currentState,
        {
            isRtl: isRtl(locale),
            locale: locale,
            messagesByLocale: currentState.messagesByLocale,
            messages: currentState.messagesByLocale[locale] || currentState.messagesByLocale.en
        }
    );
};
export {
    reducer as default,
    initialState as localesInitialState,
    addLocaleMessages,
    initLocale,
    selectLocale,
    setLocales
};
