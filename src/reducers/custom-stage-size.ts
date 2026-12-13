import type {UnknownAction} from 'redux';

const SET_CUSTOM_STAGE_SIZE = 'tw/custom-stage-size/SET';

export interface StageDimensions {
    width: number;
    height: number;
}

const getDimensions = (): StageDimensions | null => {
    // Running in node.js
    if (typeof URLSearchParams === 'undefined') {
        return null;
    }

    const urlParameters = new URLSearchParams(location.search);
    const dimensionsQuery = urlParameters.get('size');
    if (dimensionsQuery === null) {
        return null;
    }
    const match = dimensionsQuery.match(/^(\d+)[^\d]+(\d+)$/);
    if (!match) {
        // eslint-disable-next-line no-alert
        alert('Could not parse custom stage size');
        return null;
    }
    const [, widthText, heightText] = match;
    if (!widthText || !heightText) {
        return null;
    }

    const width = Math.max(0, Math.min(4096, Number(widthText)));
    const height = Math.max(0, Math.min(4096, Number(heightText)));
    return {
        width,
        height
    };
};

const defaultStageSize: StageDimensions = {
    width: 480,
    height: 360
};

const initialState: StageDimensions = getDimensions() || defaultStageSize;

const reducer = (state: StageDimensions = initialState, action: UnknownAction): StageDimensions => {
    switch (action.type) {
    case SET_CUSTOM_STAGE_SIZE:
        return Object.assign({}, state, {
            width: Number(action.width),
            height: Number(action.height)
        });
    default:
        return state;
    }
};

const setCustomStageSize = (width: number, height: number) => ({
    type: SET_CUSTOM_STAGE_SIZE,
    width,
    height
});

export {
    reducer as default,
    initialState as customStageSizeInitialState,
    defaultStageSize,
    setCustomStageSize
};
