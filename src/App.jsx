import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "./context/ThemeContext.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import { useToast } from "./context/ToastContext.jsx";
import { useActivityStore } from "./store/activityStore.js";
import { useWindowManager } from "./hooks/useWindowManager.js";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts.js";
import { useWindowAnnouncements } from "./hooks/useWindowAnnouncements.js";
import { appList, findApp } from "./config/apps.js";
import Desktop from "./components/Desktop.jsx";
import Taskbar from "./components/Taskbar.jsx";
import StartMenu from "./components/StartMenu.jsx";
import AppWindow from "./components/AppWindow.jsx";
import OfflineBanner from "./components/ui/OfflineBanner.jsx";

// THE DESKTOP. App.jsx only puts the pieces together:
//   useWindowManager      the list of windows + routing  (hooks/useWindowManager.js)
//   useKeyboardShortcuts  Ctrl+Space, Alt+Tab, Escape    (hooks/useKeyboardShortcuts.js)
//   <Desktop>             the icons          <AppWindow>  one window per open app
//   <Taskbar>             start button, open windows, tray, clock
export default function App() {
  const { wallpaper } = useTheme();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const recentIds = useActivityStore((state) => state.recent);

  const manager = useWindowManager(appList);
  const { windows, focusedId, openApp, openAppByName, closeWindow, minimizeWindow, maximizeWindow, focusWindow, moveWindow, toggleFromTaskbar, switchWindow } = manager;

  const [isStartOpen, setIsStartOpen] = useState(false);
  const startButtonRef = useRef(null);
  const announcement = useWindowAnnouncements(windows, focusedId);

  const closeStart = useCallback(() => setIsStartOpen(false), []);
  const toggleStart = useCallback(() => setIsStartOpen((open) => !open), []);

  useKeyboardShortcuts({
    onToggleStart: toggleStart,
    onEscape: closeStart,
    onSwitchWindow: switchWindow,
  });

  // ERROR HANDLING: error boundaries cannot catch errors from promises that nobody
  // handled, so we listen for them here and show a polite message
  // (the details only go to the console, never to the screen).
  useEffect(() => {
    const onRejection = (event) => {
      console.error("[Nebula OS] unhandled promise rejection", event.reason);
      showToast("Something went wrong. Please try again.", "error");
    };
    window.addEventListener("unhandledrejection", onRejection);
    return () => window.removeEventListener("unhandledrejection", onRejection);
  }, [showToast]);

  return (
    <div className="desktop" style={{ background: wallpaper }}>
      <OfflineBanner />

      <main className="desktop__main" aria-label="Desktop">
        <Desktop appList={appList} onOpenApp={openApp} />

        {windows.map((win) => (
          <AppWindow
            key={win.id}
            win={win}
            app={findApp(win.id)}
            isFocused={win.id === focusedId}
            openAppByName={openAppByName}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onMaximize={maximizeWindow}
            onFocus={focusWindow}
            onMove={moveWindow}
          />
        ))}
      </main>

      {isStartOpen && (
        <StartMenu
          apps={appList}
          recentIds={recentIds}
          user={user}
          onOpenApp={openApp}
          onLogout={logout}
          onClose={closeStart}
          startButtonRef={startButtonRef}
        />
      )}

      <Taskbar
        windows={windows}
        focusedId={focusedId}
        onToggleWindow={toggleFromTaskbar}
        isStartOpen={isStartOpen}
        onToggleStart={toggleStart}
        onOpenApp={openApp}
        startButtonRef={startButtonRef}
      />

      {/* invisible, read out by screen readers when windows open / close */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}
