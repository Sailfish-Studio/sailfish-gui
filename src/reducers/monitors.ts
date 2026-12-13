import type {UnknownAction} from 'redux';

const UPDATE_MONITORS = '@sailfish/gui/monitors/UPDATE_MONITORS';

export interface MonitorStateEntry {
    id: string;
    opcode: string;
    params: Record<string, unknown>;
    mode: string;
    [key: string]: unknown;
}

export type MonitorsState = MonitorStateEntry[] | null;

const initialState: MonitorsState = null;

const reducer = (state: MonitorsState = initialState, action: UnknownAction): MonitorsState => {
    switch (action.type) {
    case UPDATE_MONITORS:
        return Array.isArray(action.monitors) ? action.monitors as MonitorStateEntry[] : state;
    default:
        return state;
    }
};

const updateMonitors = (monitors: MonitorStateEntry[]) => ({
    type: UPDATE_MONITORS,
    monitors
});

export {
    reducer as default,
    initialState as monitorsInitialState,
    updateMonitors
};
