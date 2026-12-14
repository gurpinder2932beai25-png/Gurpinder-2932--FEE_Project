import { useEffect, useMemo, useRef, useState } from "react";
import AppIcon from "./AppIcon.jsx";
import { searchApps } from "../config/apps.js";

// START MENU: app list + search, recent apps, quick links, profile, settings, logout.
// Keyboard: the search box is focused when it opens, ArrowUp/ArrowDown move through
// the items, Enter opens the first search result, Escape closes it.
export default function StartMenu({ apps, recentIds, user, onOpenApp, onLogout, onClose, startButtonRef }) {
  const [query, setQuery] = useState("");
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  // useMemo: the search only runs again when the text or the list changes
  const results = useMemo(() => searchApps(apps, query), [apps, query]);
  const recentApps = useMemo(
    () => recentIds.map((id) => apps.find((app) => app.id === id)).filter(Boolean),
    [recentIds, apps]
  );

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  // a click anywhere outside the menu (and outside the Start button) closes it
  useEffect(() => {
    const handleOutside = (e) => {
      const onMenu = menuRef.current && menuRef.current.contains(e.target);
      const onStart = startButtonRef?.current && startButtonRef.current.contains(e.target);
      if (!onMenu && !onStart) onClose();
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [onClose, startButtonRef]);

  const launch = (appId, path) => {
    onOpenApp(appId, path);
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      startButtonRef?.current?.focus();
      return;
    }

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const items = Array.from(menuRef.current.querySelectorAll("[data-start-item]"));
      const index = items.indexOf(document.activeElement); // -1 while the search box has focus

      if (e.key === "ArrowUp") {
        // going up from the first item returns to the search box
        if (index <= 0) searchRef.current?.focus();
        else items[index - 1].focus();
      } else if (items.length > 0) {
        items[(index + 1) % items.length].focus(); // wraps from the last item to the first
      }
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter" && results.length > 0) {
      e.preventDefault();
      launch(results[0].id);
    }
  };

  const isSearching = query.trim() !== "";

  return (
    <div id="start-menu" className="start-menu" role="dialog" aria-label="Start menu" ref={menuRef} onKeyDown={handleKeyDown}>
      <div className="start-menu__search">
        <input
          ref={searchRef}
          type="search"
          className="input"
          placeholder="Search apps..."
          aria-label="Search apps"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleSearchKeyDown}
        />
      </div>

      <div className="start-menu__scroll">
        {!isSearching && recentApps.length > 0 && (
          <section aria-labelledby="start-recent">
            <h3 id="start-recent" className="start-menu__heading">Recent</h3>
            <ul className="start-menu__recent">
              {recentApps.map((app) => (
                <li key={app.id}>
                  <button type="button" data-start-item className="start-tile" onClick={() => launch(app.id)}>
                    <AppIcon appId={app.id} size={20} boxed />
                    <span>{app.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="start-apps">
          <h3 id="start-apps" className="start-menu__heading">{isSearching ? "Search results" : "All apps"}</h3>
          {results.length === 0 ? (
            <p className="hint start-menu__empty" role="status">No apps match &ldquo;{query.trim()}&rdquo;.</p>
          ) : (
            <ul className="start-menu__list">
              {results.map((app) => (
                <li key={app.id}>
                  <button
                    type="button"
                    data-start-item
                    className="start-item"
                    onClick={() => launch(app.id)}
                    onMouseEnter={app.preload}
                    onFocus={app.preload}
                  >
                    <AppIcon appId={app.id} size={20} boxed />
                    <span className="start-item__text">
                      <strong>{app.name}</strong>
                      <span className="hint">{app.description}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {!isSearching && (
          <section aria-labelledby="start-links">
            <h3 id="start-links" className="start-menu__heading">Quick links</h3>
            <ul className="start-menu__links">
              <li><button type="button" data-start-item className="chip" onClick={() => launch("shop", "/shop/cart")}>Shopping cart</button></li>
              <li><button type="button" data-start-item className="chip" onClick={() => launch("movies")}>Movie watchlist</button></li>
              {user ? (
                <li><button type="button" data-start-item className="chip" onClick={() => launch("dashboard")}>My dashboard</button></li>
              ) : (
                <li><button type="button" data-start-item className="chip" onClick={() => launch("register", "/register/login")}>Log in</button></li>
              )}
            </ul>
          </section>
        )}
      </div>

      <footer className="start-menu__footer">
        <div className="start-profile">
          <span className="start-profile__avatar" aria-hidden="true">{user ? user.fullName.charAt(0).toUpperCase() : "G"}</span>
          <span className="start-profile__text">
            <strong>{user ? user.fullName : "Guest"}</strong>
            <span className="hint">{user ? user.role : "Not logged in"}</span>
          </span>
        </div>
        <div className="row">
          <button type="button" data-start-item className="btn btn--sm" onClick={() => launch("settings")}>Settings</button>
          {user ? (
            <button
              type="button"
              data-start-item
              className="btn btn--sm btn--danger"
              onClick={() => {
                onLogout();
                onClose();
              }}
            >
              Log out
            </button>
          ) : (
            <button type="button" data-start-item className="btn btn--sm btn--primary" onClick={() => launch("register", "/register/login")}>Log in</button>
          )}
        </div>
      </footer>
    </div>
  );
}
