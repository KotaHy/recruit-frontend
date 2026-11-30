/** 条件付きでクラス名を結合する小さなユーティリティ */
export const cx = (...classNames: Array<string | false | null | undefined>): string =>
  classNames.filter(Boolean).join(" ");
