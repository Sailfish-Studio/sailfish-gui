import type {UnknownAction} from 'redux';

const SET_FONTS_LOADED = 'fontsLoaded/SET_FONTS_LOADED';

const initialState = false;

const reducer = (state: boolean = initialState, action: UnknownAction): boolean => {
    switch (action.type) {
    case SET_FONTS_LOADED:
        return Boolean(action.loaded);
    default:
        return state;
    }
};

const setFontsLoaded = () => ({
    type: SET_FONTS_LOADED,
    loaded: true
});

export {
    reducer as default,
    initialState as fontsLoadedInitialState,
    setFontsLoaded
};
