import { useId, useLayoutEffect, useRef } from "react";
import { useDashboard } from "../hooks/useDashboard";
import Icon from "./Icon";
import Toasts from "./Toasts";
import s from "../styles/AdminDashboard.module.css";

// Dialogs can be stacked and may close in any order, so the page unlocks with the last one.
let openDialogs = 0;
let pageOverflow = "";

/**
 * Modal or side drawer built on the native <dialog>, which supplies the focus
 * trap, Escape handling, inert background and focus restoration.
 */
export default function Dialog({ title, icon, variant = "modal", wide, sheetClass = "", keepOnBackdrop, footer, onClose, children }) {
  const { panels, backPanel, closePanel } = useDashboard();
  const close = onClose ?? closePanel;
  const ref = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    if (openDialogs === 0) {
      pageOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    openDialogs += 1;
    return () => {
      dialog.close();
      openDialogs -= 1;
      if (openDialogs === 0) document.body.style.overflow = pageOverflow;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`${s.dialog} ${variant === "drawer" ? s.dialogDrawer : ""}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget && !keepOnBackdrop) close();
      }}
    >
      <div className={`${s.sheet} ${wide ? s.sheetWide : ""} ${sheetClass}`}>
        <header className={s.sheetHeader}>
          {panels.length > 1 ? (
            <button type="button" className={s.iconButton} onClick={backPanel} aria-label="Back">
              <Icon name="arrowLeft" />
            </button>
          ) : (
            icon && (
              <span className={s.sheetIcon}>
                <Icon name={icon} />
              </span>
            )
          )}
          <h2 id={titleId}>{title}</h2>
          <button type="button" className={s.iconButton} onClick={close} aria-label="Close">
            <Icon name="close" />
          </button>
        </header>
        <div className={s.sheetBody}>{children}</div>
        {footer && <footer className={s.sheetFooter}>{footer}</footer>}
      </div>
      <Toasts />
    </dialog>
  );
}
