"use server";

import { refresh } from "next/cache";

import { createContent, deleteContent, updateContent } from "@/lib/api/content";
import { DEFAULT_TITLE } from "@/lib/constants";
import type { ActionResult } from "@/lib/types";
import { validateBody, validateTitle } from "@/lib/validation";

const isValidId = (id: number) => Number.isInteger(id) && id > 0;

const INVALID_ID_RESULT = { ok: false, error: "不正なページ ID です" } as const;

/**
 * 例外を ActionResult に変換し、成功時はルーターをリフレッシュして
 * サイドバー・メインエリアの Server Component を最新化する共通ラッパー。
 */
const runMutation = async <T>(
  mutation: () => Promise<T>,
  errorMessage: string,
): Promise<ActionResult<T>> => {
  try {
    const data = await mutation();
    refresh();
    return { ok: true, data };
  } catch (error) {
    console.error(error);
    return { ok: false, error: errorMessage };
  }
};

export async function createPageAction(): Promise<ActionResult<{ id: number }>> {
  return runMutation(async () => {
    const created = await createContent({ title: DEFAULT_TITLE, body: "" });
    return { id: created.id };
  }, "ページの作成に失敗しました");
}

export async function deletePageAction(id: number): Promise<ActionResult> {
  if (!isValidId(id)) return INVALID_ID_RESULT;
  return runMutation(() => deleteContent(id), "ページの削除に失敗しました");
}

export async function updateTitleAction(id: number, title: string): Promise<ActionResult> {
  if (!isValidId(id)) return INVALID_ID_RESULT;
  const validationError = validateTitle(title);
  if (validationError) return { ok: false, error: validationError };

  return runMutation(() => updateContent(id, { title: title.trim() }), "タイトルの保存に失敗しました");
}

export async function updateBodyAction(id: number, body: string): Promise<ActionResult> {
  if (!isValidId(id)) return INVALID_ID_RESULT;
  const validationError = validateBody(body);
  if (validationError) return { ok: false, error: validationError };

  return runMutation(() => updateContent(id, { body }), "本文の保存に失敗しました");
}
