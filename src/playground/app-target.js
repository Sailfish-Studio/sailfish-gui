import {createRoot} from 'react-dom/client';
import {setAppElement} from 'react-modal';
import '../css/sailfish-ui.css';

const appTarget = document.getElementById('app');

// Remove everything from the target to fix macOS Safari "Save Page As",
while (appTarget.firstChild) {
    appTarget.removeChild(appTarget.firstChild);
}

setAppElement(appTarget);

const root = createRoot(appTarget);

const render = children => {
    root.render(children);
};

export default render;
