import type {UnknownAction} from 'redux';

const DRAG_UPDATE = '@sailfish/gui/asset-drag/DRAG_UPDATE';

export interface AssetDragState {
    dragging: boolean;
    currentOffset: {x: number; y: number} | null;
    img: string | null;
}

const initialState: AssetDragState = {
    dragging: false,
    currentOffset: null,
    img: null
};

const isAssetDragState = (value: unknown): value is Partial<AssetDragState> =>
    typeof value === 'object' && value !== null;

const reducer = (state: AssetDragState = initialState, action: UnknownAction): AssetDragState => {
    switch (action.type) {
    case DRAG_UPDATE: {
        const next = isAssetDragState(action.state) ? action.state : {};
        return Object.assign({}, state, next);
    }
    default:
        return state;
    }
};

const updateAssetDrag = (state: Partial<AssetDragState>) => ({
    type: DRAG_UPDATE,
    state
});

export {
    reducer as default,
    initialState as assetDragInitialState,
    updateAssetDrag
};
