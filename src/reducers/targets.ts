import type {UnknownAction} from 'redux';

const UPDATE_TARGET_LIST = '@sailfish/gui/targets/UPDATE_TARGET_LIST';
const HIGHLIGHT_TARGET = '@sailfish/gui/targets/HIGHLIGHT_TARGET';

export interface TargetInfo {
    id: string;
    isStage: boolean;
    order?: number;
    [key: string]: unknown;
}

export interface TargetsState {
    sprites: Record<string, TargetInfo>;
    stage: Partial<TargetInfo>;
    highlightedTargetId: string | null;
    highlightedTargetTime: number | null;
    editingTarget?: string;
}

const initialState: TargetsState = {
    sprites: {},
    stage: {},
    highlightedTargetId: null,
    highlightedTargetTime: null
};

const reducer = (state: TargetsState = initialState, action: UnknownAction): TargetsState => {
    switch (action.type) {
    case UPDATE_TARGET_LIST: {
        const targets = Array.isArray(action.targets) ? action.targets as TargetInfo[] : [];
        const sprites: Record<string, TargetInfo> = {};
        targets
            .filter(target => !target.isStage)
            .forEach((target, listId) => {
                sprites[target.id] = {order: listId, ...target};
            });
        return Object.assign({}, state, {
            sprites,
            stage: targets.find(target => target.isStage) || {},
            editingTarget: typeof action.editingTarget === 'string' ? action.editingTarget : state.editingTarget
        });
    }
    case HIGHLIGHT_TARGET:
        return Object.assign({}, state, {
            highlightedTargetId: typeof action.targetId === 'string' ? action.targetId : null,
            highlightedTargetTime: typeof action.updateTime === 'number' ? action.updateTime : null
        });
    default:
        return state;
    }
};
const updateTargets = (targetList: TargetInfo[], editingTarget: string) => ({
    type: UPDATE_TARGET_LIST,
    targets: targetList,
    editingTarget
});
const highlightTarget = (targetId: string) => ({
    type: HIGHLIGHT_TARGET,
    targetId,
    updateTime: Date.now()
});
export {
    reducer as default,
    initialState as targetsInitialState,
    updateTargets,
    highlightTarget
};
