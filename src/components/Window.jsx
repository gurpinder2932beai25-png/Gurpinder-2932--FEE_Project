<<<<<<< HEAD
import { memo, useCallback, useEffect, useRef, useState } from "react";
import AppIcon from "./AppIcon.jsx";

const CLOSE_ANIMATION_MS = 160;
const KEY_STEP = 20;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
=======
import { useRef } from "react";
>>>>>>> Nebula-OS/main

// this component is just the window "frame": the title bar with
// buttons, and a box for whatever app is rendered inside it.
// dragging is done with plain mouse events, nothing fancy.
<<<<<<< HEAD
//
// React.memo: the frame only re-renders when ITS OWN props change. Moving
// window A no longer re-renders window B (see AppWindow in App.jsx).
function Window({ win, isFocused, onClose, onMinimize, onMaximize, onFocus, onMove, children }) {
  const rootRef = useRef(null);
  const dragInfo = useRef(null);
  const [isClosing, setIsClosing] = useState(false);

  // the newest values for the drag listeners (they are created once per drag)
  const latest = useRef({ win, onMove });
  useEffect(() => {
    latest.current = { win, onMove };
  });

  // The two drag listeners are created ONCE and kept in a ref, so addEventListener
  // and removeEventListener always receive the very same function objects.
  const dragHandlers = useRef(null);
  if (dragHandlers.current === null) {
    const move = (e) => {
      if (!dragInfo.current) return;

      const deltaX = e.clientX - dragInfo.current.startMouseX;
      const deltaY = e.clientY - dragInfo.current.startMouseY;

      // keep the title bar reachable: never fully off the screen
      const maxX = window.innerWidth - 80;
      const minX = 80 - latest.current.win.width;
      const maxY = window.innerHeight - 90;

      const newX = Math.min(maxX, Math.max(minX, dragInfo.current.startWinX + deltaX));
      const newY = Math.min(maxY, Math.max(0, dragInfo.current.startWinY + deltaY));

      latest.current.onMove(latest.current.win.id, newX, newY);
    };

    const up = () => {
      dragInfo.current = null;
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
    };

    dragHandlers.current = { move, up };
  }

  const startDrag = (e) => {
    if (e.button !== 0 || e.target.closest("button")) return; // left button on the bar, not on its buttons
    onFocus(win.id);
    if (win.isMaximized) return;
=======
export default function Window({ win, onClose, onMinimize, onMaximize, onFocus, onMove, children }) {
  const dragInfo = useRef(null);

  const startDrag = (e) => {
    if (win.isMaximized) {
      return;
    }

    onFocus(win.id);
>>>>>>> Nebula-OS/main

    dragInfo.current = {
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startWinX: win.x,
      startWinY: win.y,
    };

<<<<<<< HEAD
    document.addEventListener("mousemove", dragHandlers.current.move);
    document.addEventListener("mouseup", dragHandlers.current.up);
  };

  // if the window is closed while being dragged, remove the listeners
  useEffect(() => dragHandlers.current.up, []);

  // when this window becomes the focused one, move keyboard focus into it
  // (but never steal focus from something inside it, like a text box)
  useEffect(() => {
    const root = rootRef.current;
    if (isFocused && !win.isMinimized && root && !root.contains(document.activeElement)) {
      root.focus({ preventScroll: true });
    }
  }, [isFocused, win.isMinimized]);

  // closing: play the shrink animation first, then really remove the window
  const requestClose = useCallback(() => {
    if (prefersReducedMotion()) {
      onClose(win.id);
      return;
    }
    setIsClosing(true);
  }, [onClose, win.id]);

  useEffect(() => {
    if (!isClosing) return;
    const timerId = setTimeout(() => onClose(win.id), CLOSE_ANIMATION_MS);
    return () => clearTimeout(timerId);
  }, [isClosing, onClose, win.id]);

  // keyboard: with the window itself focused, the arrow keys move it
  const handleKeyDown = (e) => {
    if (e.target !== e.currentTarget || win.isMaximized) return;
    const step = e.shiftKey ? KEY_STEP * 3 : KEY_STEP;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      onMove(win.id, Math.max(0, win.x + move[0]), Math.max(0, win.y + move[1]));
    }
  };

  const windowStyle = win.isMaximized
    ? { zIndex: win.zIndex }
    : { top: win.y, left: win.x, width: win.width, height: win.height, zIndex: win.zIndex };

  const className =
    "window" +
    (win.isMaximized ? " window--maximized" : "") +
    (isFocused ? " window--focused" : "") +
    (isClosing ? " window--closing" : "");

  const titleId = "window-title-" + win.id;

  return (
    // a minimized window is only HIDDEN, not removed: the app inside keeps its
    // state (typed text, terminal history, calculator value...)
    <section
      ref={rootRef}
      className={className}
      style={windowStyle}
      hidden={win.isMinimized}
      tabIndex={-1}
      aria-labelledby={titleId}
      onMouseDown={() => onFocus(win.id)}
      onKeyDown={handleKeyDown}
    >
      <div className="window__titlebar" onMouseDown={startDrag} onDoubleClick={(e) => !e.target.closest("button") && onMaximize(win.id)}>
        <span className="window__title" id={titleId}>
          <AppIcon appId={win.id} size={16} />
          {win.title}
        </span>

        <div className="window__buttons">
          <button type="button" className="window__button" aria-label={"Minimize " + win.title} title="Minimize" onClick={() => onMinimize(win.id)}>
=======
    document.addEventListener("mousemove", handleDragging);
    document.addEventListener("mouseup", stopDrag);
  };

  const handleDragging = (e) => {
    if (!dragInfo.current) {
      return;
    }

    const deltaX = e.clientX - dragInfo.current.startMouseX;
    const deltaY = e.clientY - dragInfo.current.startMouseY;

    const newX = dragInfo.current.startWinX + deltaX;
    const newY = Math.max(0, dragInfo.current.startWinY + deltaY);

    onMove(win.id, newX, newY);
  };

  const stopDrag = () => {
    dragInfo.current = null;
    document.removeEventListener("mousemove", handleDragging);
    document.removeEventListener("mouseup", stopDrag);
  };

  if (win.isMinimized) {
    return null;
  }

  const windowStyle = win.isMaximized
    ? { top: 0, left: 0, width: "100%", height: "100%", zIndex: win.zIndex }
    : {
        top: win.y,
        left: win.x,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      };

  return (
    <div
      className={"window " + (win.isMaximized ? "window--maximized" : "")}
      style={windowStyle}
      onMouseDown={() => onFocus(win.id)}
    >
      <div className="window__titlebar" onMouseDown={startDrag}>
        <span className="window__title">
          {win.icon} {win.title}
        </span>

        <div className="window__buttons">
          <button
            type="button"
            className="window__button"
            aria-label="Minimize"
            onClick={() => onMinimize(win.id)}
          >
>>>>>>> Nebula-OS/main
            &#8211;
          </button>
          <button
            type="button"
            className="window__button"
<<<<<<< HEAD
            aria-label={(win.isMaximized ? "Restore " : "Maximize ") + win.title}
            title={win.isMaximized ? "Restore" : "Maximize"}
=======
            aria-label={win.isMaximized ? "Restore" : "Maximize"}
>>>>>>> Nebula-OS/main
            onClick={() => onMaximize(win.id)}
          >
            {win.isMaximized ? "❐" : "☐"}
          </button>
          <button
            type="button"
            className="window__button window__button--close"
<<<<<<< HEAD
            aria-label={"Close " + win.title}
            title="Close"
            onClick={requestClose}
=======
            aria-label="Close"
            onClick={() => onClose(win.id)}
>>>>>>> Nebula-OS/main
          >
            &#10005;
          </button>
        </div>
      </div>

      <div className="window__body">{children}</div>
<<<<<<< HEAD
    </section>
  );
}

export default memo(Window);
=======
    </div>
  );
}
>>>>>>> Nebula-OS/main
