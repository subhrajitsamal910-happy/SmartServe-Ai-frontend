import { useId, useLayoutEffect, useRef } from "react";
import Icon from "../../admin/components/Icon";
import p from "../styles/ProviderLayout.module.css";

// Windows can be stacked and may close in any order, so the page unlocks with the last one.
let openCount = 0;
let pageOverflow = "";

/** Window built on the native <dialog>: focus trap, Escape and focus return come from the browser. */
export default function Modal({ title, icon, size = "", keepOnBackdrop, footer, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    if (openCount === 0) {
      pageOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    openCount += 1;
    return () => {
      dialog.close();
      openCount -= 1;
      if (openCount === 0) document.body.style.overflow = pageOverflow;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={p.modal}
      data-size={size}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => event.target === event.currentTarget && !keepOnBackdrop && onClose()}
    >
      <div className={p.sheet}>
        <header className={p.sheetHeader}>
          <span className={p.iconTile}><Icon name={icon} size={19} /></span>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className={p.iconButton} aria-label="Close" onClick={onClose}><Icon name="close" size={18} /></button>
        </header>
        <div className={p.sheetBody}>{children}</div>
        {footer && <footer className={p.sheetFooter}>{footer}</footer>}
      </div>
    </dialog>
  );
}

export function ConfirmModal({ title, icon, action, danger, onConfirm, onClose, children }) {
  return (
    <Modal
      title={title}
      icon={icon}
      onClose={onClose}
      footer={
        <>
          <button type="button" className={p.secondary} onClick={onClose}>Cancel</button>
          <button type="button" className={danger ? p.danger : p.primary} onClick={onConfirm}>{action}</button>
        </>
      }
    >
      <div className={p.stack}>{children}</div>
    </Modal>
  );
}
