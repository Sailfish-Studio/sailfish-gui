import type {UnknownAction} from 'redux';

import makeToolboxXML from '../lib/make-toolbox-xml';

const UPDATE_TOOLBOX = '@sailfish/gui/toolbox/UPDATE_TOOLBOX';

export interface ToolboxState {
    toolboxXML: string;
}

const initialState: ToolboxState = {
    toolboxXML: makeToolboxXML(true, true, null)
};

const reducer = (state: ToolboxState = initialState, action: UnknownAction): ToolboxState => {
    switch (action.type) {
    case UPDATE_TOOLBOX:
        return Object.assign({}, state, {
            toolboxXML: typeof action.toolboxXML === 'string' ? action.toolboxXML : state.toolboxXML
        });
    default:
        return state;
    }
};

const updateToolbox = (toolboxXML: string) => ({
    type: UPDATE_TOOLBOX,
    toolboxXML
});

export {
    reducer as default,
    initialState as toolboxInitialState,
    updateToolbox
};
