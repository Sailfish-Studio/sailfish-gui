import type {UnknownAction} from 'redux';

const ACTIVATE_TAB = '@sailfish/gui/navigation/ACTIVATE_TAB';

// Constants use numbers to make it easier to work with react-tabs
const BLOCKS_TAB_INDEX = 0;
const COSTUMES_TAB_INDEX = 1;
const SOUNDS_TAB_INDEX = 2;

export interface EditorTabState {
    activeTabIndex: number;
}

const initialState: EditorTabState = {
    activeTabIndex: BLOCKS_TAB_INDEX
};

const reducer = (state: EditorTabState = initialState, action: UnknownAction): EditorTabState => {
    switch (action.type) {
    case ACTIVATE_TAB:
        return Object.assign({}, state, {
            activeTabIndex: Number(action.activeTabIndex)
        });
    default:
        return state;
    }
};

const activateTab = (tab: number) => ({
    type: ACTIVATE_TAB,
    activeTabIndex: tab
});

export {
    reducer as default,
    initialState as editorTabInitialState,
    activateTab,
    BLOCKS_TAB_INDEX,
    COSTUMES_TAB_INDEX,
    SOUNDS_TAB_INDEX
};
