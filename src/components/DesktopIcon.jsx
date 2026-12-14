import { memo } from "react";
import AppIcon from "./AppIcon.jsx";

// touch screens have no real double-click, so one tap opens the app there
function isTouchScreen() {
  return typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
}

// React.memo: an icon only re-renders if its own props change. onOpen comes from
// useCallback in the window manager, so it keeps the same identity between renders.
function DesktopIcon({ app, onOpen }) {
  const handleClick = (e) => {
    // detail === 0 means the click came from the KEYBOARD (Enter / Space),
    // so keyboard users do not need a double-click
    if (e.detail === 0 || isTouchScreen()) onOpen(app.id);
  };

  return (
    <button
      type="button"
      className="desktop__icon"
      aria-label={"Open " + app.name}
      title={app.description + " (double-click to open)"}
      onClick={handleClick}
      onDoubleClick={() => onOpen(app.id)}
      onMouseEnter={app.preload}
      onFocus={app.preload}
    >
      <AppIcon appId={app.id} size={26} boxed />
      <span className="desktop__icon-label">{app.name}</span>
    </button>
  );
}

export default memo(DesktopIcon);
