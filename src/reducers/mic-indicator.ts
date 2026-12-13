import type {UnknownAction} from 'redux';

const UPDATE = '@sailfish/gui/mic-indicator/UPDATE';

const initialState = false;

const reducer = (state: boolean = initialState, action: UnknownAction): boolean => {
    switch (action.type) {
    case UPDATE:
        return Boolean(action.visible);
    default:
        return state;
    }
};

const updateMicIndicator = (visible: boolean) => ({
    type: UPDATE,
    visible
});

export {
    reducer as default,
    initialState as micIndicatorInitialState,
    updateMicIndicator
};
