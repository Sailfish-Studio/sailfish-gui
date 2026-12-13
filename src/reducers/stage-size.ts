import type {UnknownAction} from 'redux';

import {STAGE_DISPLAY_SIZES} from '../lib/layout-constants.js';

const SET_STAGE_SIZE = '@sailfish/gui/StageSize/SET_STAGE_SIZE';

export interface StageSizeState {
    stageSize: string;
}

const initialState: StageSizeState = {
    stageSize: STAGE_DISPLAY_SIZES.full
};

const reducer = (state: StageSizeState = initialState, action: UnknownAction): StageSizeState => {
    switch (action.type) {
    case SET_STAGE_SIZE:
        return {
            stageSize: typeof action.stageSize === 'string' ? action.stageSize : state.stageSize
        };
    default:
        return state;
    }
};

const setStageSize = (stageSize: string) => ({
    type: SET_STAGE_SIZE,
    stageSize
});

export {
    reducer as default,
    initialState as stageSizeInitialState,
    setStageSize
};
