import type {UnknownAction} from 'redux';

const SET_FULL_SCREEN = '@sailfish/gui/mode/SET_FULL_SCREEN';
const SET_PLAYER = '@sailfish/gui/mode/SET_PLAYER';

export interface ModeState {
    isEmbedded: boolean;
    isFullScreen: boolean;
    isPlayerOnly: boolean;
    hasEverEnteredEditor: boolean;
}

const initialState: ModeState = {
    isEmbedded: false,
    isFullScreen: false,
    isPlayerOnly: false,
    hasEverEnteredEditor: true
};

const reducer = (state: ModeState = initialState, action: UnknownAction): ModeState => {
    switch (action.type) {
    case SET_FULL_SCREEN:
        return Object.assign({}, state, {
            isFullScreen: Boolean(action.isFullScreen)
        });
    case SET_PLAYER: {
        const isPlayerOnly = Boolean(action.isPlayerOnly);
        return Object.assign({}, state, {
            isPlayerOnly,
            hasEverEnteredEditor: state.hasEverEnteredEditor || !isPlayerOnly
        });
    }
    default:
        return state;
    }
};

const setFullScreen = (isFullScreen: boolean) => ({
    type: SET_FULL_SCREEN,
    isFullScreen
});
const setPlayer = (isPlayerOnly: boolean) => ({
    type: SET_PLAYER,
    isPlayerOnly
});

export {
    reducer as default,
    initialState as modeInitialState,
    setFullScreen,
    setPlayer
};
