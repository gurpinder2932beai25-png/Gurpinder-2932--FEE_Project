import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { DEFAULT_WALLPAPER, sanitizeWallpaper } from "../config/wallpapers.js";

// CONTEXT API (1 of 3): theme + wallpaper.
// Any component (desktop, settings, the pages) can read them.
//   theme         what the user CHOSE: "dark", "light" or "system"
//   resolvedTheme what is really shown: "dark" or "light"
const ThemeContext = createContext(null);

const THEMES = ["dark", "light", "system"];
const DARK_QUERY = "(prefers-color-scheme: dark)";

function systemPrefersDark() {
  return typeof window !== "undefined" && window.matchMedia ? window.matchMedia(DARK_QUERY).matches : true;
}

export function ThemeProvider({ children }) {
  const [storedTheme, setTheme] = useLocalStorage("nebula-theme", "dark");
  const [storedWallpaper, setWallpaper] = useLocalStorage("nebula-wallpaper", DEFAULT_WALLPAPER);
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  // never trust what is in localStorage
  const theme = THEMES.includes(storedTheme) ? storedTheme : "dark";
  const wallpaper = sanitizeWallpaper(storedWallpaper);
  const resolvedTheme = theme === "system" ? (systemDark ? "dark" : "light") : theme;

  // follow the operating system when the user chose "system"
  useEffect(() => {
    if (!window.matchMedia) return;
    const query = window.matchMedia(DARK_QUERY);
    const onChange = (e) => setSystemDark(e.matches);
    query.addEventListener?.("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }, []);

  // CSS reads the theme from <html data-theme="...">, so portals (modals) get it too
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", resolvedTheme);
  }, [resolvedTheme]);

  // useMemo: the same object is reused until something really changes, so
  // components reading the context do not re-render for no reason
  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, wallpaper, setWallpaper }),
    [theme, resolvedTheme, setTheme, wallpaper, setWallpaper]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
