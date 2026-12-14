// WINDOW MANAGER LOGIC as plain functions + one reducer.
// A reducer takes (oldState, action) and returns the NEW state. Keeping the
// rules here (instead of inside a component) makes them easy to test.
//
// window shape: { id, title, icon, path, x, y, width, height,
//                 isMinimized, isMaximized, zIndex }
// there is one window per app, so the window id is the app id.

export function topZIndex(windows) {
  return Math.max(0, ...windows.map((win) => win.zIndex)) + 1;
}

// the focused window is the visible one that is on top
export function getFocusedId(windows) {
  const visible = windows.filter((win) => !win.isMinimized);
  if (visible.length === 0) return null;
  return visible.reduce((top, win) => (win.zIndex > top.zIndex ? win : top)).id;
}

// a new window never starts bigger than the screen
export function makeWindow(app, windows, path = "") {
  const screenW = typeof window === "undefined" ? 1280 : window.innerWidth;
  const screenH = typeof window === "undefined" ? 800 : window.innerHeight;
  const step = windows.length % 8; // cascade, then start over so it never leaves the screen

  return {
    id: app.id,
    title: app.name,
    icon: app.icon,
    path,
    x: 90 + step * 26,
    y: 50 + step * 26,
    width: Math.min(app.width, Math.max(260, screenW - 24)),
    height: Math.min(app.height, Math.max(220, screenH - 110)),
    isMinimized: false,
    isMaximized: false,
    zIndex: topZIndex(windows),
  };
}

function raise(windows, id, extra = {}) {
  const z = topZIndex(windows);
  return windows.map((win) => (win.id === id ? { ...win, ...extra, isMinimized: false, zIndex: z } : win));
}

export function windowsReducer(windows, action) {
  switch (action.type) {
    // opens the app's window, or brings the existing one to the front
    // (this is how duplicate windows are prevented)
    case "open": {
      const exists = windows.some((win) => win.id === action.app.id);
      if (!exists) return [...windows, makeWindow(action.app, windows, action.path)];
      return raise(windows, action.app.id, action.path === undefined ? {} : { path: action.path });
    }
    case "focus":
      return windows.some((win) => win.id === action.id) ? raise(windows, action.id) : windows;
    case "close":
      return windows.filter((win) => win.id !== action.id);
    case "minimize":
      return windows.map((win) => (win.id === action.id ? { ...win, isMinimized: true } : win));
    case "toggleMaximize":
      return windows.map((win) => (win.id === action.id ? { ...win, isMaximized: !win.isMaximized } : win));
    case "move":
      return windows.map((win) => (win.id === action.id ? { ...win, x: action.x, y: action.y } : win));
    default:
      return windows;
  }
}

// next window id for Alt+Tab style switching (wraps around). Minimized windows
// are included: switching to one restores it.
export function getNextWindowId(windows, direction = 1) {
  if (windows.length === 0) return null;
  const ordered = [...windows].sort((a, b) => a.zIndex - b.zIndex); // bottom -> top
  const focusedId = getFocusedId(windows);
  const index = ordered.findIndex((win) => win.id === focusedId);

  if (index === -1) return ordered[ordered.length - 1].id;
  // direction 1: the window just behind the top one; -1: the bottom one comes up
  return direction === 1
    ? ordered[(index - 1 + ordered.length) % ordered.length].id
    : ordered[(index + 1) % ordered.length].id;
}
