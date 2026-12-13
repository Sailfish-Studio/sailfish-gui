import type {UnknownAction} from 'redux';

const SET_PROJECT_TITLE = 'projectTitle/SET_PROJECT_TITLE';

// we are initializing to a blank string instead of an actual title,
// because it would be hard to localize here
const initialState = '';

const reducer = (state: string = initialState, action: UnknownAction): string => {
    switch (action.type) {
    case SET_PROJECT_TITLE:
        return typeof action.title === 'string' ? action.title : state;
    default:
        return state;
    }
};

const setProjectTitle = (title: string) => ({
    type: SET_PROJECT_TITLE,
    title
});

export {
    reducer as default,
    initialState as projectTitleInitialState,
    setProjectTitle
};
