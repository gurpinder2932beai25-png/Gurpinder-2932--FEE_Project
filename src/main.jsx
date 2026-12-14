import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./index.css";
import "./pages.css";

// The providers wrap everything, so every window can use the theme,
// the toast notifications and the logged-in user (Context API).
// The outer ErrorBoundary is the last safety net: if the whole desktop ever
// crashes, the user sees a friendly screen with a reload button, not a white page.
// (Each app window also has its own boundary, see components/AppWindow.jsx.)
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary name="Nebula OS" fullScreen onReset={() => window.location.reload()}>
      <BrowserRouter>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
