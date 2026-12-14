import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// MODAL: a dialog that sits on top of the page.
// The parent decides when it is open (isOpen) and what happens on close.
//
// ACCESSIBILITY CHECKLIST (all done here):
//   - role="dialog" + aria-modal + aria-labelledby (a screen reader announces the title)
//   - focus moves INTO the dialog when it opens
//   - Tab / Shift+Tab stay inside the dialog (a "focus trap")
//   - Escape closes it
//   - when it closes, focus returns to the button that opened it
//   - rendered with a portal into <body>, so it always covers the whole screen
//     instead of being trapped inside one window's stacking order
export default function Modal({ title, isOpen, onClose, children }) {
  const titleId = useId();
  const dialogRef = useRef(null);

  // always call the newest onClose without re-running the effect below
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;

    const opener = document.activeElement; // remember who opened us
    dialogRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const items = Array.from(dialogRef.current.querySelectorAll(FOCUSABLE));
        if (items.length === 0) {
          e.preventDefault();
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];

        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (opener && opener.focus && document.contains(opener)) opener.focus();
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return createPortal(
    <div
      className="modal-overlay"
      onMouseDown={(e) => {
        // only a click on the dark background closes it, not a click inside the dialog
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} ref={dialogRef}>
        <div className="modal__header">
          <h2 id={titleId} className="modal__title">
            {title}
          </h2>
          <button type="button" className="modal__close" aria-label="Close dialog" onClick={onClose}>
            &#10005;
          </button>
        </div>

        <div className="modal__body">{children}</div>
      </div>
    </div>,
    document.body
  );
}
