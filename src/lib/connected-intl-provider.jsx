import React from 'react';
import {IntlProvider as ReactIntlProvider} from 'react-intl';
import {connect} from 'react-redux';

import {addLocaleTranslations} from '../reducers/locales';
import {loadAdditionalTranslations} from './tw-translations/index.js';

/**
 * Loads TurboWarp's extra translations for the active locale on demand (see
 * `lib/tw-translations`). Renders immediately with the base messages and
 * re-renders once the chunk arrives, so the initial bundle stays small.
 */
class LocaleTranslationsLoader extends React.Component {
    componentDidMount () {
        this.loadTranslations();
    }
    componentDidUpdate (prevProps) {
        if (prevProps.locale !== this.props.locale) {
            this.loadTranslations();
        }
    }
    loadTranslations () {
        const locale = this.props.locale;
        loadAdditionalTranslations(locale).then(translations => {
            if (translations) {
                this.props.onTranslationsLoaded(locale, translations);
            }
        });
    }
    render () {
        const {
            locale,
            messages,
            onTranslationsLoaded, // eslint-disable-line no-unused-vars
            ...providerProps
        } = this.props;
        return (
            <ReactIntlProvider
                {...providerProps}
                locale={locale}
                messages={messages}
            />
        );
    }
}

const mapStateToProps = state => ({
    key: state.locales.locale,
    locale: state.locales.locale,
    messages: state.locales.messages
});

const mapDispatchToProps = dispatch => ({
    onTranslationsLoaded: (locale, translations) => {
        dispatch(addLocaleTranslations(locale, translations));
    }
});

export default connect(mapStateToProps, mapDispatchToProps)(LocaleTranslationsLoader);
