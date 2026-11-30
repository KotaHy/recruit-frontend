/** バックエンド API が返すコンテンツ（ページ）のモデル */
export type Content = {
  id: number;
  title: string | null;
  body: string | null;
  createdAt: string;
  updatedAt: string;
};

/** サイドバーの表示に必要な最小限の情報 */
export type ContentSummary = Pick<Content, "id" | "title">;

/** Server Action の戻り値。例外ではなく値で失敗を返し、UI 側で扱いやすくする */
export type ActionResult<T = void> = { ok: true; data: T } | { ok: false; error: string };
