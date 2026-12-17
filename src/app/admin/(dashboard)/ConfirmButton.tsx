"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Modal } from "./Modal";
import { Btn, type BtnSize, type BtnVariant } from "./controls";

/**
 * For actions that cannot be undone (permanent deletes): one click opens a
 * plain-language confirmation that names what will be lost; reversible
 * actions use an undo toast instead (useUndoableStatus).
 */
export function ConfirmButton({
  children,
  title,
  description,
  confirmLabel = "Xoá",
  onConfirm,
  variant = "danger",
  size = "sm",
  disabled,
}: {
  children: ReactNode;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  onConfirm: () => Promise<void> | void;
  variant?: BtnVariant;
  size?: BtnSize;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <Btn variant={variant} size={size} disabled={disabled} onClick={() => setOpen(true)}>
        {children}
      </Btn>
      <Modal open={open} onClose={() => !pending && setOpen(false)}>
        <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <h2 id="confirm-title" className="text-lg font-semibold text-ink">
              {title}
            </h2>
            <div className="text-sm text-ink-2">{description}</div>
          </div>
          <div className="flex justify-end gap-2">
            <Btn autoFocus disabled={pending} onClick={() => setOpen(false)}>
              Huỷ
            </Btn>
            <Btn
              variant="danger"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  await onConfirm();
                  setOpen(false);
                })
              }
            >
              {pending ? "Đang xử lý…" : confirmLabel}
            </Btn>
          </div>
        </div>
      </Modal>
    </>
  );
}
