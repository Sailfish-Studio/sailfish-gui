import type {UnknownAction} from 'redux';

const SET_ID = '@sailfish/gui/connection-modal/setId';

export interface ConnectionModalState {
    extensionId: string | null;
}

const initialState: ConnectionModalState = {
    extensionId: null
};

const reducer = (state: ConnectionModalState = initialState, action: UnknownAction): ConnectionModalState => {
    switch (action.type) {
    case SET_ID:
        return Object.assign({}, state, {
            extensionId: typeof action.extensionId === 'string' ? action.extensionId : null
        });
    default:
        return state;
    }
};

const setConnectionModalExtensionId = (extensionId: string) => ({
    type: SET_ID,
    extensionId
});

export {
    reducer as default,
    initialState as connectionModalInitialState,
    setConnectionModalExtensionId
};
