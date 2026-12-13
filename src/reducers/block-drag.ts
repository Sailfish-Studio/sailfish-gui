import type {UnknownAction} from 'redux';

const BLOCK_DRAG_UPDATE = '@sailfish/gui/block-drag/BLOCK_DRAG_UPDATE';

const initialState = false;

const reducer = (state: boolean = initialState, action: UnknownAction): boolean => {
    switch (action.type) {
    case BLOCK_DRAG_UPDATE:
        return Boolean(action.areBlocksOverGui);
    default:
        return state;
    }
};

const updateBlockDrag = (areBlocksOverGui: boolean) => ({
    type: BLOCK_DRAG_UPDATE,
    areBlocksOverGui,
    meta: {
        throttle: 30
    }
});

export {
    reducer as default,
    initialState as blockDragInitialState,
    updateBlockDrag
};
