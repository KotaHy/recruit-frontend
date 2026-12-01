/**
 * タイトル・本文の編集フィールドで共有するクラス。
 * Tailwind は同じプロパティのクラスが重なると className の順序では上書きできないため、
 * 余白・行高など表示 / 入力で値が異なるものは共有クラスに含めず、各要素で指定する。
 */
export const fieldStyles = {
  /** タイトル文字（表示・入力共通）: Title 24px / bold */
  titleText: "text-title font-bold",
  /**
   * 本文の白いボックス（表示・入力共通）。スクロールは内側の要素で行い、ボックス自体はスクロールしない。
   * モバイルでは上部をボタンの表示エリアとして空け（上余白は各要素で指定）、本文がボタンに重ならないようにする
   */
  bodyBox: "flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg bg-white",
  /** 本文ボックス内のスクロール領域（表示・入力共通）。余白は各要素で指定する */
  bodyScroll: "min-h-0 flex-1 overflow-y-auto",
  /** 入力欄（タイトル / 本文）共通の枠 */
  input: [
    "w-full border border-brand outline-none",
    "focus-visible:ring-3 focus-visible:ring-surface-dark",
    "aria-invalid:border-error read-only:text-black50",
  ].join(" "),
} as const;
