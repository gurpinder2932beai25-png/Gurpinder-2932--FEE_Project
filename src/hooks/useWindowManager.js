import { useReducer, useRef, useCallback, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { windowsReducer, getFocusedId, getNextWindowId } from "../utils/windows.js";
import { useActivityStore } from "../store/activityStore.js";

// does this address belong to this app? ("/shop/cart" belongs to the shop)
export function ownsPath(app, pathname) {
  return Boolean(app.route) && (pathname === app.route || pathname.startsWith(app.route + "/"));
}

// HOW ROUTING AND WINDOWS WORK TOGETHER
//  - the address bar always shows the page of the window you are using
//  - when the address changes (link click, back button, typed address),
//    the window that owns that address opens or comes to the front
//  - clicking another window changes the address to that window's page
//
// This hook owns the list of windows (useReducer) and returns stable
// functions (useCallback), so memoized children like <Window> and <Taskbar>
// do not re-render every time an unrelated window changes.
export function useWindowManager(appList) {
  const [windows, dispatch] = useReducer(windowsReducer, []);
  const location = useLocation();
  const navigate = useNavigate();

  // refs always hold the newest values, so callbacks can stay stable
  const windowsRef = useRef(windows);
  const pathRef = useRef(location.pathname);
  const navigateRef = useRef(navigate);
  const openIds = useRef(new Set()); // which apps currently have a window (to count launches once)
  useEffect(() => {
    windowsRef.current = windows;
    pathRef.current = location.pathname;
    navigateRef.current = navigate;
  });

  const findApp = useCallback((id) => appList.find((app) => app.id === id), [appList]);

  // counts a launch only when a NEW window is created
  const trackLaunch = useCallback(
    (app) => {
      if (openIds.current.has(app.id)) return;
      openIds.current.add(app.id);
      const { recordLaunch, logActivity } = useActivityStore.getState();
      recordLaunch(app.id);
      logActivity("Opened " + app.name, "app");
    },
    []
  );

  // address -> window
  useEffect(() => {
    const app = appList.find((item) => ownsPath(item, location.pathname));
    if (!app) return;

    trackLaunch(app);
    dispatch({ type: "open", app, path: location.pathname });
  }, [location.pathname, appList, trackLaunch]);

  // opens an app (optionally on a specific page, like "/register/login")
  const openApp = useCallback(
    (appId, path) => {
      const app = findApp(appId);
      if (!app) return false;

      if (app.route) {
        const target = path || app.route;
        if (pathRef.current === target) {
          // the address will not change, so the effect above will not run
          dispatch({ type: "open", app, path: target });
        } else {
          navigateRef.current(target); // the effect above opens the window
        }
      } else {
        trackLaunch(app);
        dispatch({ type: "open", app, path: "" });
        if (pathRef.current !== "/") navigateRef.current("/");
      }
      return true;
    },
    [findApp, trackLaunch]
  );

  // window -> address
  const focusWindow = useCallback((id) => {
    const win = windowsRef.current.find((w) => w.id === id);
    if (!win) return;

    dispatch({ type: "focus", id });

    const address = win.path || "/";
    if (address !== pathRef.current) navigateRef.current(address);
  }, []);

  const closeWindow = useCallback(
    (id) => {
      const app = findApp(id);
      openIds.current.delete(id);
      dispatch({ type: "close", id });

      if (app && ownsPath(app, pathRef.current)) navigateRef.current("/");
    },
    [findApp]
  );

  const minimizeWindow = useCallback((id) => dispatch({ type: "minimize", id }), []);
  const maximizeWindow = useCallback((id) => dispatch({ type: "toggleMaximize", id }), []);
  const moveWindow = useCallback((id, x, y) => dispatch({ type: "move", id, x, y }), []);

  // taskbar button: restore a minimized window, minimize the focused one,
  // or bring a visible-but-behind window to the front
  const toggleFromTaskbar = useCallback(
    (id) => {
      const current = windowsRef.current;
      const win = current.find((w) => w.id === id);
      if (!win) return;

      if (win.isMinimized || getFocusedId(current) !== id) {
        focusWindow(id);
      } else {
        dispatch({ type: "minimize", id });
      }
    },
    [focusWindow]
  );

  // Alt + Tab
  const switchWindow = useCallback(
    (direction = 1) => {
      const nextId = getNextWindowId(windowsRef.current, direction);
      if (nextId) focusWindow(nextId);
    },
    [focusWindow]
  );

  // used by the terminal: "open shop" or "open Notes"
  const openAppByName = useCallback(
    (typedName) => {
      const match = appList.find((app) => app.name.toLowerCase() === typedName.trim().toLowerCase());
      return match ? openApp(match.id) : false;
    },
    [appList, openApp]
  );

  const focusedId = getFocusedId(windows);

  return useMemo(
    () => ({
      windows,
      focusedId,
      openApp,
      openAppByName,
      focusWindow,
      closeWindow,
      minimizeWindow,
      maximizeWindow,
      moveWindow,
      toggleFromTaskbar,
      switchWindow,
    }),
    [windows, focusedId, openApp, openAppByName, focusWindow, closeWindow, minimizeWindow, maximizeWindow, moveWindow, toggleFromTaskbar, switchWindow]
  );
}
