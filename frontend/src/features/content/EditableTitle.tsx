"use client";

import { useId, type KeyboardEvent } from "react";

import { displayTitle } from "@/lib/constants";
import { cx } from "@/lib/cx";
import type { ActionResult } from "@/lib/types";
import { TITLE_MAX_LENGTH, validateTitle } from "@/lib/validation";

import { EditActions } from "./EditActions";
import { EditableField } from "./EditableField";
import { FieldHint } from "./FieldHint";
import { fieldStyles } from "./styles";
import { useInlineEdit } from "./useInlineEdit";

type Props = {
  title: string | null;
  /** 保存処理。Server Component から ID を bind した Server Action が渡される */
  saveAction: (title: string) => Promise<ActionResult>;
};

export const EditableTitle = ({ title, saveAction }: Props) => {
  const hintId = useId();
  const edit = useInlineEdit({ value: title ?? "", validate: validateTitle, save: saveAction });

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") edit.cancel();
  };

  return (
    <EditableField
      aria-label="タイトル"
      onSubmit={edit.submit}
      actions={
        <EditActions
          target="タイトル"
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
          <input
            className={cx(
              fieldStyles.input,
              fieldStyles.titleText,
              // 枠線 1px 分を差し引き、表示時のタイトルと文字位置を揃える
              "h-10 rounded-lg bg-white px-7.25 leading-9.5 max-md:px-3.75",
            )}
            value={edit.draft}
            onChange={(event) => edit.changeDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="タイトル"
            aria-invalid={edit.error !== null}
            aria-describedby={hintId}
            readOnly={edit.isPending}
            autoFocus
          />
          <FieldHint id={hintId} value={edit.draft} max={TITLE_MAX_LENGTH} error={edit.error} />
        </>
      ) : (
        <h1 className={cx(fieldStyles.titleText, "min-h-10 px-7.5 leading-10 wrap-anywhere max-md:px-4")}>
          {displayTitle(title)}
        </h1>
      )}
    </EditableField>
  );
};
