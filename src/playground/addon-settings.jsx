
/**
 * Copyright (C) 2021 Thomas Weber
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3 as
 * published by the Free Software Foundation.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

import React from 'react';
import downloadBlob from '../lib/download-blob.js';
import Settings, {addonTranslationsReady} from '../addons/settings/settings.jsx';
import render from './app-target';
import {hideSplash} from '../lib/splash.js';

const onExportSettings = settings => {
    const blob = new Blob([JSON.stringify(settings)]);
    downloadBlob('sailfish-addon-settings.json', blob);
};

const renderApp = () => {
    render((
        <Settings
            onExportSettings={onExportSettings}
        />
    ));
    requestAnimationFrame(() => hideSplash());
};

// Wait for the active locale's addon translations before rendering so addon
// names, descriptions and settings labels are localized (not just the page chrome).
addonTranslationsReady.then(renderApp, error => {
    console.error('Failed to load addon translations', error);
    renderApp();
});
