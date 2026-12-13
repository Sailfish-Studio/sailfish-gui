import type {UnknownAction} from 'redux';

const SET_RUNNING_STATE = '@sailfish/gui/vm-status/SET_RUNNING_STATE';
const SET_TURBO_STATE = '@sailfish/gui/vm-status/SET_TURBO_STATE';
const SET_STARTED_STATE = '@sailfish/gui/vm-status/SET_STARTED_STATE';

export interface VMStatusState {
    running: boolean;
    started: boolean;
    turbo: boolean;
}

const initialState: VMStatusState = {
    running: false,
    started: false,
    turbo: false
};

const reducer = (state: VMStatusState = initialState, action: UnknownAction): VMStatusState => {
    switch (action.type) {
    case SET_STARTED_STATE:
        return Object.assign({}, state, {
            started: Boolean(action.started)
        });
    case SET_RUNNING_STATE:
        return Object.assign({}, state, {
            running: Boolean(action.running)
        });
    case SET_TURBO_STATE:
        return Object.assign({}, state, {
            turbo: Boolean(action.turbo)
        });
    default:
        return state;
    }
};

const setStartedState = (started: boolean) => ({
    type: SET_STARTED_STATE,
    started
});

const setRunningState = (running: boolean) => ({
    type: SET_RUNNING_STATE,
    running
});

const setTurboState = (turbo: boolean) => ({
    type: SET_TURBO_STATE,
    turbo
});

export {
    reducer as default,
    initialState as vmStatusInitialState,
    setStartedState,
    setRunningState,
    setTurboState
};
