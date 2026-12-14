import { useEffect, useRef, useState } from "react";

// SCREEN-READER ANNOUNCEMENTS: sighted users SEE a window open or close, blind
// users cannot. This hook compares the window list with the previous one and
// returns a sentence like "Notes opened", which is placed in a hidden
// aria-live region (see App.jsx).
export function useWindowAnnouncements(windows, focusedId) {
  const [message, setMessage] = useState("");
  const previous = useRef({ windows: [], focusedId: null });

  useEffect(() => {
    const before = previous.current;
    let text = "";

    const opened = windows.find((win) => !before.windows.some((old) => old.id === win.id));
    const closed = before.windows.find((old) => !windows.some((win) => win.id === old.id));
    const minimized = windows.find((win) => win.isMinimized && before.windows.some((old) => old.id === win.id && !old.isMinimized));

    if (opened) text = opened.title + " opened";
    else if (closed) text = closed.title + " closed";
    else if (minimized) text = minimized.title + " minimized";
    else if (focusedId && focusedId !== before.focusedId) {
      const focused = windows.find((win) => win.id === focusedId);
      if (focused) text = focused.title + " in front";
    }

    previous.current = { windows, focusedId };
    if (text) setMessage(text);
  }, [windows, focusedId]);

  return message;
}
