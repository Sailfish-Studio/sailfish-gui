import type {UnknownAction} from 'redux';

const ACTIVATE_CUSTOM_PROCEDURES = '@sailfish/gui/custom-procedures/ACTIVATE_CUSTOM_PROCEDURES';
const DEACTIVATE_CUSTOM_PROCEDURES = '@sailfish/gui/custom-procedures/DEACTIVATE_CUSTOM_PROCEDURES';
const SET_CALLBACK = '@sailfish/gui/custom-procedures/SET_CALLBACK';

export type Mutator = Element;

export interface CustomProceduresState {
    active: boolean;
    mutator: Mutator | null;
    callback: ((mutator: Mutator) => void) | null;
}

const initialState: CustomProceduresState = {
    active: false,
    mutator: null,
    callback: null
};

const reducer = (state: CustomProceduresState = initialState, action: UnknownAction): CustomProceduresState => {
    switch (action.type) {
    case ACTIVATE_CUSTOM_PROCEDURES:
        return Object.assign({}, state, {
            active: true,
            mutator: (action.mutator ?? null) as Mutator | null,
            callback: (action.callback ?? null) as CustomProceduresState['callback']
        });
    case DEACTIVATE_CUSTOM_PROCEDURES: {
        const mutator = action.mutator as Mutator | null;
        // Can be called without a mutator to deactivate without new procedure
        // i.e. when clicking on the modal background
        if (mutator && state.callback) {
            state.callback(mutator);
        }
        return Object.assign({}, state, {
            active: false,
            mutator: null,
            callback: null
        });
    }
    case SET_CALLBACK:
        return Object.assign({}, state, {
            callback: (action.callback ?? null) as CustomProceduresState['callback']
        });
    default:
        return state;
    }
};

/**
 * Action creator to open the custom procedures modal.
 * @param mutator The XML node of the mutator for the procedure.
 * @param callback The function to call when done editing procedure.
 */
const activateCustomProcedures = (mutator: Mutator, callback: (mutator: Mutator) => void) => ({
    type: ACTIVATE_CUSTOM_PROCEDURES,
    mutator,
    callback
});

/**
 * Action creator to close the custom procedures modal.
 * @param mutator The new mutator, or null if the callback should not be called.
 */
const deactivateCustomProcedures = (mutator: Mutator | null) => ({
    type: DEACTIVATE_CUSTOM_PROCEDURES,
    mutator
});

export {
    reducer as default,
    initialState as customProceduresInitialState,
    activateCustomProcedures,
    deactivateCustomProcedures
};
