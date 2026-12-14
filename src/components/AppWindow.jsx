import { memo, Suspense } from "react";
import Window from "./Window.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";
import LoadingScreen from "./ui/LoadingScreen.jsx";
import AppRoutes from "../AppRoutes.jsx";

// What is INSIDE a window. It is wrapped in:
//   - an ErrorBoundary: if this app crashes, only THIS window shows the error screen
//   - Suspense: shows a loading screen while the app's code downloads (lazy loading)
// memo + stable props: dragging a window changes only the frame (x / y), so the
// content inside is NOT re-rendered while you drag.
const AppContent = memo(function AppContent({ app, path, onOpenApp }) {
  const Content = app.component;

  return (
    <ErrorBoundary name={app.name} resetKey={path}>
      <Suspense fallback={<LoadingScreen text={"Loading " + app.name + "..."} />}>
        {app.route ? (
          <div className="app">
            <div className="app__main scroll">
              <AppRoutes path={path} />
            </div>
          </div>
        ) : (
          <Content onOpenApp={onOpenApp} />
        )}
      </Suspense>
    </ErrorBoundary>
  );
});

function AppWindow({ win, app, isFocused, openAppByName, onClose, onMinimize, onMaximize, onFocus, onMove }) {
  return (
    <Window
      win={win}
      isFocused={isFocused}
      onClose={onClose}
      onMinimize={onMinimize}
      onMaximize={onMaximize}
      onFocus={onFocus}
      onMove={onMove}
    >
      <AppContent app={app} path={win.path} onOpenApp={openAppByName} />
    </Window>
  );
}

export default memo(AppWindow);
