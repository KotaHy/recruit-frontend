"use client";

import { useState, useTransition } from "react";

import { useRegisterUnsavedChanges } from "@/features/unsaved-changes/UnsavedChangesProvider";
import type { ActionResult } from "@/lib/types";

type Options = {
  /** 保存済みの値（Server Component から渡される最新値） */
  value: string;
  validate: (draft: string) => string | null;
  save: (draft: string) => Promise<ActionResult>;
};

/**
 * 「表示 ⇄ 編集」を切り替えるインライン編集の状態管理。
 * タイトル・本文で入力 UI は異なるが、編集開始 / キャンセル / 検証 / 保存の流れは共通なのでここに集約する。
 */
export const useInlineEdit = ({ value, validate, save }: Options) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const validationError = isEditing ? validate(draft) : null;
  const canSave = validationError === null && !isPending;

  const startEditing = () => {
    setDraft(value);
    setSubmitError(null);
    setIsEditing(true);
  };

  const cancel = () => {
    if (isPending) return;
    setSubmitError(null);
    setIsEditing(false);
  };

  const submit = () => {
    if (!canSave) return;
    // 変更がなければ API を呼ばずに編集を終える
    if (draft === value) {
      setIsEditing(false);
      return;
    }
    // 保存中は isPending が true になり、ボタンや入力欄を操作できないようにする
    startTransition(async () => {
      const result = await save(draft);
      if (result.ok) {
        setIsEditing(false);
      } else {
        setSubmitError(result.error);
      }
    });
  };

  // 編集モードの間は、ページ移動の前に確認ダイアログを出す
  useRegisterUnsavedChanges(isEditing, cancel);

  const changeDraft = (next: string) => {
    setDraft(next);
    setSubmitError(null);
  };

  return {
    isEditing,
    isPending,
    draft,
    error: submitError ?? validationError,
    canSave,
    startEditing,
    cancel,
    submit,
    changeDraft,
  };
};
