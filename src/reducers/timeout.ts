import type {UnknownAction} from 'redux';

const SET_AUTOSAVE_TIMEOUT_ID = 'timeout/SET_AUTOSAVE_TIMEOUT_ID';

export interface TimeoutState {
    autoSaveTimeoutId: ReturnType<typeof setTimeout> | null;
}

const initialState: TimeoutState = {
    autoSaveTimeoutId: null
};

const reducer = (state: TimeoutState = initialState, action: UnknownAction): TimeoutState => {
    switch (action.type) {
    case SET_AUTOSAVE_TIMEOUT_ID:
        return Object.assign({}, state, {
            autoSaveTimeoutId: (action.id ?? null) as TimeoutState['autoSaveTimeoutId']
        });
    default:
        return state;
    }
};

const setAutoSaveTimeoutId = (id: ReturnType<typeof setTimeout> | null) => ({
    type: SET_AUTOSAVE_TIMEOUT_ID,
    id
});

export {
    reducer as default,
    initialState as timeoutInitialState,
    setAutoSaveTimeoutId
};
