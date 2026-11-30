/** 新規作成したページに付与するタイトル */
export const DEFAULT_TITLE = "新しいページ";

/** タイトルが未設定（null / 空）のページの表示名 */
export const UNTITLED_LABEL = "無題のページ";

export const SERVICE_NAME = "ServiceName";

/** null / 空文字のタイトルを表示用の文字列に変換する */
export const displayTitle = (title: string | null | undefined): string =>
  title?.trim() ? title : UNTITLED_LABEL;
