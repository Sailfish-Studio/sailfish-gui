import React from 'react';
import {IntlProvider as ReactIntlProvider} from 'react-intl';
import {connect} from 'react-redux';

import {addLocaleMessages} from '../reducers/locales';
import {loadLocaleMessages} from './i18n-loader.js';

/**
 * Loads the active locale's message bundle on demand (see `lib/i18n-loader`) and
 * re-renders once it is available. The initial bundle only carries English, so
 * switching languages fetches a ~30 KB chunk instead of shipping every catalog.
 */
class LocaleMessagesLoader extends React.Component {
    componentDidMount () {
        this.loadMessages();
    }
    componentDidUpdate (prevProps) {
        if (prevProps.locale !== this.props.locale) {
            this.loadMessages();
        }
    }
    loadMessages () {
        const locale = this.props.locale;
        loadLocaleMessages(locale).then(messages => {
            this.props.onMessagesLoaded(locale, messages);
        });
    }
    render () {
        const {
            locale,
            messages,
            onMessagesLoaded, // eslint-disable-line no-unused-vars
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
    onMessagesLoaded: (locale, messages) => {
        dispatch(addLocaleMessages(locale, messages));
    }
});

export default connect(mapStateToProps, mapDispatchToProps)(LocaleMessagesLoader);
