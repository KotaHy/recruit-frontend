"use client";

import { useEffect, useId, useRef } from "react";

import { Button } from "./Button";

type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  isPending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * ネイティブの <dialog> を使った確認ダイアログ。
 * フォーカストラップや背景の操作不可はブラウザ標準のモーダル挙動に任せる。
 */
export const ConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel,
  isPending = false,
  onConfirm,
  onCancel,
}: Props) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="m-auto w-[min(400px,calc(100vw-32px))] rounded-lg p-6 text-center text-black80 shadow-[0_8px_32px_rgb(0_0_0/0.16)] backdrop:bg-black/30"
      aria-labelledby={titleId}
      onCancel={(event) => {
        // Esc キーでのクローズも親の状態経由で行い、表示状態を一元管理する
        event.preventDefault();
        if (!isPending) onCancel();
      }}
    >
      <h2 id={titleId} className="mb-3 text-body font-bold">
        {title}
      </h2>
      {/* message 内の改行（\n）をそのまま改行として表示する */}
      <p className="mb-6 whitespace-pre-line wrap-anywhere">{message}</p>
      <div className="flex justify-center gap-2.5">
        <Button
          icon="cancel"
          label="Cancel"
          variant="normal"
          onClick={onCancel}
          disabled={isPending}
        />
        <Button icon="delete" label={confirmLabel} onClick={onConfirm} disabled={isPending} />
      </div>
    </dialog>
  );
};
