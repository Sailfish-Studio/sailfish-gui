import type {UnknownAction} from 'redux';

const RESTORE_UPDATE = '@sailfish/gui/restore-deletion/RESTORE_UPDATE';

export type RestoreFun = (() => void) | null;

export interface RestoreDeletionState {
    restoreFun: RestoreFun;
    deletedItem: string;
}

const initialState: RestoreDeletionState = {
    restoreFun: null,
    deletedItem: ''
};

const isPartialRestoreState = (value: unknown): value is Partial<RestoreDeletionState> =>
    typeof value === 'object' && value !== null;

const reducer = (state: RestoreDeletionState = initialState, action: UnknownAction): RestoreDeletionState => {
    switch (action.type) {
    case RESTORE_UPDATE: {
        const next = isPartialRestoreState(action.state) ? action.state : {};
        return Object.assign({}, state, next);
    }
    default:
        return state;
    }
};

const setRestore = (state: {restoreFun: RestoreFun; deletedItem: string}) => ({
    type: RESTORE_UPDATE,
    state: {
        restoreFun: state.restoreFun,
        deletedItem: state.deletedItem
    }
});

export {
    reducer as default,
    initialState as restoreDeletionInitialState,
    setRestore
};
