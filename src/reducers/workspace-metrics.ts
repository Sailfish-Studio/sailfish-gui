import type {UnknownAction} from 'redux';

const UPDATE_METRICS = '@sailfish/gui/workspace-metrics/UPDATE_METRICS';

export interface TargetMetrics {
    scrollX: number;
    scrollY: number;
    scale: number;
}

export interface WorkspaceMetricsState {
    targets: Record<string, TargetMetrics>;
}

const initialState: WorkspaceMetricsState = {
    targets: {}
};

const reducer = (state: WorkspaceMetricsState = initialState, action: UnknownAction): WorkspaceMetricsState => {
    switch (action.type) {
    case UPDATE_METRICS: {
        const targetID = String(action.targetID);
        return Object.assign({}, state, {
            targets: Object.assign({}, state.targets, {
                [targetID]: {
                    scrollX: Number(action.scrollX),
                    scrollY: Number(action.scrollY),
                    scale: Number(action.scale)
                }
            })
        });
    }
    default:
        return state;
    }
};

const updateMetrics = (metrics: {targetID: string; scrollX: number; scrollY: number; scale: number}) => ({
    type: UPDATE_METRICS,
    ...metrics
});

export {
    reducer as default,
    initialState as workspaceMetricsInitialState,
    updateMetrics
};
