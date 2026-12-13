import type {UnknownAction} from 'redux';

const ACTIVATE_COLOR_PICKER = '@sailfish/gui/color-picker/ACTIVATE_COLOR_PICKER';
const DEACTIVATE_COLOR_PICKER = '@sailfish/gui/color-picker/DEACTIVATE_COLOR_PICKER';
const SET_CALLBACK = '@sailfish/gui/color-picker/SET_CALLBACK';

export type ColorPickerCallback = (color: string) => void;

export interface ColorPickerState {
    active: boolean;
    callback: ColorPickerCallback;
}

const initialState: ColorPickerState = {
    active: false,
    callback: () => {
        throw new Error('Color picker callback not initialized');
    }
};

const reducer = (state: ColorPickerState = initialState, action: UnknownAction): ColorPickerState => {
    switch (action.type) {
    case ACTIVATE_COLOR_PICKER:
        return Object.assign({}, state, {
            active: true,
            callback: (action.callback ?? state.callback) as ColorPickerCallback
        });
    case DEACTIVATE_COLOR_PICKER:
        // Can be called without a string to deactivate without setting color
        // i.e. when clicking on the modal background
        if (typeof action.color === 'string') {
            state.callback(action.color);
        }
        return Object.assign({}, state, {active: false});
    case SET_CALLBACK:
        return Object.assign({}, state, {
            callback: (action.callback ?? state.callback) as ColorPickerCallback
        });
    default:
        return state;
    }
};

const activateColorPicker = (callback: ColorPickerCallback) => ({type: ACTIVATE_COLOR_PICKER, callback});
const deactivateColorPicker = (color?: string) => ({type: DEACTIVATE_COLOR_PICKER, color});
const setCallback = (callback: ColorPickerCallback) => ({type: SET_CALLBACK, callback});

export {
    reducer as default,
    initialState as colorPickerInitialState,
    activateColorPicker,
    deactivateColorPicker,
    setCallback
};
