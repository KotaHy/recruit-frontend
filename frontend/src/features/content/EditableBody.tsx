"use client";

import { useId, type KeyboardEvent } from "react";

import { cx } from "@/lib/cx";
import type { ActionResult } from "@/lib/types";
import { BODY_MAX_LENGTH, validateBody } from "@/lib/validation";

import { EditActions } from "./EditActions";
import { EditableField } from "./EditableField";
import { FieldHint } from "./FieldHint";
import { fieldStyles } from "./styles";
import { useInlineEdit } from "./useInlineEdit";

type Props = {
  body: string | null;
  /** 保存処理。Server Component から ID を bind した Server Action が渡される */
  saveAction: (body: string) => Promise<ActionResult>;
};

export const EditableBody = ({ body, saveAction }: Props) => {
  const hintId = useId();
  const edit = useInlineEdit({ value: body ?? "", validate: validateBody, save: saveAction });

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") edit.cancel();
    // 本文は改行を入力するため、保存は Ctrl/⌘ + Enter に割り当てる
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      edit.submit();
    }
  };

  return (
    <EditableField
      grow
      aria-label="本文"
      onSubmit={edit.submit}
      actions={
        <EditActions
          target="本文"
          isEditing={edit.isEditing}
          canSave={edit.canSave}
          isPending={edit.isPending}
          onEdit={edit.startEditing}
          onCancel={edit.cancel}
        />
      }
    >
      {edit.isEditing ? (
        <>
          {/* 枠線・フォーカスリング・エラー色はボックス側に付け、上部のボタン表示エリアも含めて囲む */}
          <div
            className={cx(
              fieldStyles.bodyBox,
              "border border-brand has-focus-visible:ring-3 has-focus-visible:ring-surface-dark has-aria-invalid:border-error",
              // 枠線 1px と合わせて、表示時と同じ 56px をボタンの表示エリアにする
              "max-md:pt-13.75",
            )}
          >
            <textarea
              className={cx(
                fieldStyles.bodyScroll,
                "resize-none bg-transparent outline-none read-only:text-black50",
                // 枠線 1px 分を差し引き、表示時の本文と文字位置を揃える
                "px-7.25 pt-6.25 pb-7.25 leading-6 max-md:px-3.75 max-md:pt-0 max-md:pb-3.75",
              )}
              value={edit.draft}
              onChange={(event) => edit.changeDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="本文"
              aria-invalid={edit.error !== null}
              aria-describedby={hintId}
              readOnly={edit.isPending}
              autoFocus
            />
          </div>
          <FieldHint id={hintId} value={edit.draft} max={BODY_MAX_LENGTH} error={edit.error} />
        </>
      ) : (
        // モバイルはボックス上部 56px をボタンの表示エリアにし、本文はその下でスクロールさせる
        <div className={cx(fieldStyles.bodyBox, "max-md:pt-14")}>
          {/* 上余白はデザインのテキスト枠位置（ボックス上端 +26px、行間込みで文字の上端が +30px）に合わせる */}
          <div className={cx(fieldStyles.bodyScroll, "px-7.5 pt-6.5 pb-7.5 max-md:px-4 max-md:pt-0 max-md:pb-4")}>
            {body ? (
              <p className="whitespace-pre-wrap wrap-anywhere">{body}</p>
            ) : (
              <p className="text-black30">本文がありません。「Edit」から入力してください。</p>
            )}
          </div>
        </div>
      )}
    </EditableField>
  );
};
