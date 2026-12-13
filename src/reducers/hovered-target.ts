import type {UnknownAction} from 'redux';

const SET_HOVERED_SPRITE = '@sailfish/gui/hovered-target/SET_HOVERED_SPRITE';
const SET_RECEIVED_BLOCKS = '@sailfish/gui/hovered-target/SET_RECEIVED_BLOCKS';

export interface HoveredTargetState {
    sprite: string | null;
    receivedBlocks: boolean;
}

const initialState: HoveredTargetState = {
    sprite: null,
    receivedBlocks: false
};

const reducer = (state: HoveredTargetState = initialState, action: UnknownAction): HoveredTargetState => {
    switch (action.type) {
    case SET_HOVERED_SPRITE:
        return {
            sprite: typeof action.spriteId === 'string' ? action.spriteId : null,
            receivedBlocks: false
        };
    case SET_RECEIVED_BLOCKS:
        return {
            sprite: state.sprite,
            receivedBlocks: Boolean(action.receivedBlocks)
        };
    default:
        return state;
    }
};

const setHoveredSprite = (spriteId: string | null) => ({
    type: SET_HOVERED_SPRITE,
    spriteId,
    meta: {
        throttle: 30
    }
});

const setReceivedBlocks = (receivedBlocks: boolean) => ({
    type: SET_RECEIVED_BLOCKS,
    receivedBlocks
});

export {
    reducer as default,
    initialState as hoveredTargetInitialState,
    setHoveredSprite,
    setReceivedBlocks
};
