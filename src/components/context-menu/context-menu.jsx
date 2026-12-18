import React from 'react';
import {createPortal} from 'react-dom';
import classNames from 'classnames';

import styles from './context-menu.module.css';

const OPEN_EVENT = 'sailfish:context-menu-open';
const CLOSE_EVENT = 'sailfish:context-menu-close';

/**
 * In-repo replacement for `react-contextmenu`, which is unmaintained and relies
 * on React APIs removed in React 19.
 *
 * Contract mirrors the old library: a `ContextMenuTrigger` with an `id` opens
 * the `ContextMenu` registered with the same `id` at the pointer position.
 */
const ContextMenu = ({id, children, className}) => {
    const [position, setPosition] = React.useState(null);
    const menuRef = React.useRef(null);

    React.useEffect(() => {
        const handleOpen = event => {
            if (event.detail?.id === id) {
                setPosition({x: event.detail.x, y: event.detail.y});
            }
        };
        const handleClose = event => {
            if (!event.detail || event.detail.id === id) setPosition(null);
        };
        document.addEventListener(OPEN_EVENT, handleOpen);
        document.addEventListener(CLOSE_EVENT, handleClose);
        // Addon compatibility: the Scratch Addons context menu API dispatches this.
        window.addEventListener('REACT_CONTEXTMENU_HIDE', handleClose);
        return () => {
            document.removeEventListener(OPEN_EVENT, handleOpen);
            document.removeEventListener(CLOSE_EVENT, handleClose);
            window.removeEventListener('REACT_CONTEXTMENU_HIDE', handleClose);
        };
    }, [id]);

    React.useEffect(() => {
        if (!position) return undefined;
        // Clicking inside the menu must not close it before its click handler runs
        // (the menu is portaled to <body>, so the target is not inside the trigger).
        const handleMouseDown = event => {
            if (menuRef.current && menuRef.current.contains(event.target)) return;
            setPosition(null);
        };
        const close = () => setPosition(null);
        document.addEventListener('mousedown', handleMouseDown, true);
        document.addEventListener('wheel', close, true);
        window.addEventListener('resize', close);
        return () => {
            document.removeEventListener('mousedown', handleMouseDown, true);
            document.removeEventListener('wheel', close, true);
            window.removeEventListener('resize', close);
        };
    }, [position]);

    // Portaled to <body> so it is never clipped or painted under a transformed /
    // scrollable ancestor, and always mounted (hidden until opened) because the
    // addon API looks the <nav> up on the `contextmenu` event before React has
    // re-rendered the menu as open.
    return createPortal(
        <nav
            className={classNames('react-contextmenu', styles.contextMenu, className)}
            data-sailfish-context-menu-id={id}
            ref={menuRef}
            style={position ?
                {
                    left: position.x,
                    position: 'fixed',
                    top: position.y,
                    zIndex: 20000
                } : {display: 'none'}}
        >{children}</nav>,
        document.body
    );
};

const MenuItem = ({children, onClick, attributes, disabled}) => (
    <div
        {...attributes}
        aria-disabled={disabled || undefined}
        className={classNames(
            'react-contextmenu-item',
            attributes?.className,
            styles.menuItem,
            disabled ? styles.menuItemDisabled : null
        )}
        role="menuitem"
        tabIndex={-1}
        onClick={event => {
            if (disabled) return;
            event.stopPropagation();
            document.dispatchEvent(new CustomEvent(CLOSE_EVENT));
            if (onClick) onClick(event, {}, event.currentTarget);
        }}
    >{children}</div>
);

const StyledContextMenu = props => (
    <ContextMenu
        {...props}
        className={styles.contextMenu}
    />
);

const StyledMenuItem = props => (
    <MenuItem
        {...props}
        attributes={{className: styles.menuItem}}
    />
);

const BorderedMenuItem = props => (
    <MenuItem
        {...props}
        attributes={{className: classNames(styles.menuItem, styles.menuItemBordered)}}
    />
);

const DangerousMenuItem = props => (
    <MenuItem
        {...props}
        attributes={{className: classNames(styles.menuItem, styles.menuItemBordered, styles.menuItemDanger)}}
    />
);

const ContextMenuTrigger = React.forwardRef(({
    id,
    children,
    attributes,
    disable,
    trigger = 'onContextMenu',
    ...rest
}, ref) => {
    const handleContextMenu = event => {
        if (disable) return;
        event.preventDefault();
        event.stopPropagation();
        document.dispatchEvent(new CustomEvent(OPEN_EVENT, {
            detail: {id, x: event.clientX, y: event.clientY}
        }));
    };

    return (
        <div
            {...attributes}
            {...rest}
            className={classNames('react-contextmenu-wrapper', attributes?.className)}
            data-sailfish-context-menu-id={id}
            onContextMenu={handleContextMenu}
            ref={ref}
        >{children}</div>
    );
});

ContextMenuTrigger.displayName = 'ContextMenuTrigger';

export {
    BorderedMenuItem,
    ContextMenuTrigger,
    DangerousMenuItem,
    StyledContextMenu as ContextMenu,
    StyledMenuItem as MenuItem
};
