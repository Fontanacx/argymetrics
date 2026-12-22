"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X, Maximize2, Minimize2 } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "fullscreen";
  allowFullscreen?: boolean;
}

/**
 * Reusable modal built on the native <dialog>: the browser traps focus, closes
 * on Escape, hides the rest of the page from screen readers and returns focus
 * to the trigger.
 *
 * The panel is only mounted while open, so its internal state (maximized)
 * resets naturally every time the modal is closed.
 */
export default function Modal(props: ModalProps) {
  if (!props.open) return null;
  return <ModalPanel {...props} />;
}

const ICON_BUTTON =
  "flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-[var(--bg-card-hover)]";

function ModalPanel({ onClose, title, children, size = "md", allowFullscreen = false }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Closing through the element restores focus and then fires `onClose`.
  const close = () => dialogRef.current?.close();

  const fullscreen = isMaximized || size === "fullscreen";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        // Only the area outside the panel belongs to the dialog itself.
        if (e.target === e.currentTarget) close();
      }}
      className={`fixed inset-0 h-dvh max-h-none w-full max-w-none items-start justify-center overflow-y-auto bg-transparent open:flex backdrop:bg-black/40 backdrop:backdrop-blur-sm ${
        fullscreen ? "p-0 sm:p-4" : "p-4 sm:p-8"
      }`}
    >
      <div
        className={`relative flex flex-col animate-fade-in shadow-xl ${
          fullscreen
            ? "w-full h-full max-w-none max-h-none border-0 sm:rounded-2xl sm:border"
            : `w-full rounded-2xl border ${
                size === "sm" ? "max-w-md" : size === "lg" ? "max-w-4xl" : "max-w-2xl"
              }`
        }`}
        style={{
          background: "var(--bg-secondary)",
          borderColor: "var(--border-primary)",
          color: "var(--text-primary)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4 shrink-0"
          style={{ borderColor: "var(--border-primary)" }}
        >
          <h2 id={titleId} className="text-base font-semibold">
            {title}
          </h2>
          <div className="flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
            {allowFullscreen && size !== "fullscreen" && (
              <button
                type="button"
                onClick={() => setIsMaximized(!isMaximized)}
                aria-label={isMaximized ? "Restaurar" : "Maximizar"}
                className={ICON_BUTTON}
              >
                {isMaximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            )}
            <button type="button" onClick={close} aria-label="Cerrar" className={ICON_BUTTON}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className={`p-5 flex flex-col ${fullscreen ? "flex-1 overflow-y-auto min-h-0" : ""}`}>
          {children}
        </div>
      </div>
    </dialog>
  );
}
