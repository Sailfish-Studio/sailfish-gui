import type {UnknownAction} from 'redux';

import {detectTheme} from '../lib/themes/themePersistance';

const SET_THEME = '@sailfish/gui/theme/SET_THEME';

export interface ThemeState {
    theme: ReturnType<typeof detectTheme>;
}

const initialState: ThemeState = {
    theme: detectTheme()
};

const reducer = (state: ThemeState = initialState, action: UnknownAction): ThemeState => {
    switch (action.type) {
    case SET_THEME:
        return {...state, theme: (action.theme ?? state.theme) as ThemeState['theme']};
    default:
        return state;
    }
};

const setTheme = (theme: ThemeState['theme']) => ({
    type: SET_THEME,
    theme
});

export {
    reducer as default,
    initialState as themeInitialState,
    setTheme
};
