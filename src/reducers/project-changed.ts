import type {UnknownAction} from 'redux';

const SET_PROJECT_CHANGED = '@sailfish/gui/project-changed/SET_PROJECT_CHANGED';

const initialState = false;

const reducer = (state: boolean = initialState, action: UnknownAction): boolean => {
    switch (action.type) {
    case SET_PROJECT_CHANGED:
        return Boolean(action.changed);
    default:
        return state;
    }
};
const setProjectChanged = () => ({
    type: SET_PROJECT_CHANGED,
    changed: true
});
const setProjectUnchanged = () => ({
    type: SET_PROJECT_CHANGED,
    changed: false
});

export {
    reducer as default,
    initialState as projectChangedInitialState,
    setProjectChanged,
    setProjectUnchanged
};
