import React, {useCallback, useEffect, useRef, useState} from 'react';
import {connect} from 'react-redux';
import Tooltip from '../tooltip/tooltip.jsx';
import {defineMessages} from 'react-intl';
import injectIntl from '../../lib/inject-intl';
import {defaultProjectId} from '../../reducers/project-state';
import styles from './project-input.module.css';
import {setProjectId} from '../../lib/tw-navigation-utils';

const PROJECT_BASE = 'https://scratch.mit.edu/projects/';

const messages = defineMessages({
    tooltip: {
        defaultMessage: 'Copy and paste a Scratch project link here!',
        description: 'Project ID input tooltip',
        id: 'tw.input.tooltip'
    }
});

const extractProjectId = text => {
    const numberMatch = text.match(/\d+/);
    return numberMatch ? numberMatch[0] : null;
};

/**
 * Project ID / URL input shown on the landing page and under the player.
 * Rewritten as a function component for React 19 (hooks instead of lifecycle
 * methods + instance fields).
 */
const ProjectInput = ({projectId, intl, setProjectId: navigate}) => {
    const [value, setValue] = useState(projectId);
    const inputRef = useRef(null);
    const tooltipRef = useRef(null);

    useEffect(() => {
        if (projectId === defaultProjectId) {
            const input = inputRef.current;
            if (input) {
                input.focus();
                input.selectionStart = input.value.length;
            }
        } else if (inputRef.current) {
            inputRef.current.blur();
        }
        setValue(projectId);
    }, [projectId]);

    useEffect(() => () => {
        Tooltip.hide(tooltipRef.current);
    }, []);

    const commit = useCallback(() => {
        if (value && value !== projectId) {
            navigate(value);
        }
        Tooltip.hide(tooltipRef.current);
    }, [navigate, projectId, value]);

    const handleChange = useCallback(event => {
        setValue(extractProjectId(event.target.value) || defaultProjectId);
    }, []);

    const handleKeyDown = useCallback(event => {
        if (event.key === 'Enter' && value) {
            inputRef.current?.blur();
        }
    }, [value]);

    const handleFocus = useCallback(event => {
        if (extractProjectId(event.target.value)) {
            event.target.select();
        }
        Tooltip.show(tooltipRef.current);
    }, []);

    const displayId = value === defaultProjectId ? '' : value || '';
    return (
        <div
            ref={tooltipRef}
            data-tip={intl.formatMessage(messages.tooltip)}
        >
            <Tooltip
                className={styles.tooltip}
                effect="solid"
            />
            <input
                ref={inputRef}
                spellCheck="false"
                type="text"
                value={`${PROJECT_BASE}${displayId}`}
                className={styles.input}
                aria-label={intl.formatMessage(messages.tooltip)}
                placeholder="https://scratch.mit.edu/projects/"
                onKeyDown={handleKeyDown}
                onChange={handleChange}
                onBlur={commit}
                onFocus={handleFocus}
            />
        </div>
    );
};

const mapStateToProps = state => ({
    projectId: state.scratchGui.projectState.projectId
});

const mapDispatchToProps = dispatch => ({
    setProjectId: id => setProjectId(dispatch, id)
});

export default injectIntl(connect(
    mapStateToProps,
    mapDispatchToProps
)(ProjectInput));
