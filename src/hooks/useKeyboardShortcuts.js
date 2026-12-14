import { useEffect, useRef } from "react";

// true when the user is typing in a form control
export function isTypingTarget(target) {
  if (!target || !target.tagName) return false;
  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable === true;
}

// GLOBAL KEYBOARD SHORTCUTS for the desktop
//   Escape            close the start menu / overlay
//   Ctrl + Space      open or close the Start menu
//   Alt + Tab         switch to the previous window   (Shift reverses)
//   Alt + `           same as Alt + Tab (see note)
//
// RULES so we never fight with normal typing:
//   - no shortcut is a plain letter key, every one needs Ctrl / Alt (Escape is the only exception)
//   - Ctrl+S (save) is handled inside the Notes app, only while it has focus
// NOTE: most operating systems grab Alt+Tab before the browser sees it, so
// Alt+` is the version that works everywhere.
export function useKeyboardShortcuts({ onToggleStart, onEscape, onSwitchWindow }) {
  // keep the newest callbacks in a ref, so the listener is added only once
  const latest = useRef({ onToggleStart, onEscape, onSwitchWindow });
  useEffect(() => {
    latest.current = { onToggleStart, onEscape, onSwitchWindow };
  });

  useEffect(() => {
    const handleKeyDown = (e) => {
      const actions = latest.current;

      if (e.key === "Escape") {
        actions.onEscape?.();
        return;
      }

      if (e.ctrlKey && !e.altKey && !e.metaKey && (e.code === "Space" || e.key === " ")) {
        e.preventDefault();
        actions.onToggleStart?.();
        return;
      }

      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "Tab" || e.key === "`" || e.code === "Backquote")) {
        e.preventDefault();
        actions.onSwitchWindow?.(e.shiftKey ? -1 : 1);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);
}
