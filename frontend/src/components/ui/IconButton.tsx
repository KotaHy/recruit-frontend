import type { ButtonHTMLAttributes } from "react";

import { cx } from "@/lib/cx";

import { Icon, type IconName } from "./Icon";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  icon: IconName;
  /** アイコンのみのボタンのため、スクリーンリーダー向けのラベルを必須にする */
  "aria-label": string;
};

/** ラベルを持たないアイコンだけのボタン（サイドバーの削除ボタン等） */
export const IconButton = ({ icon, type = "button", className, ...rest }: Props) => (
  <button
    type={type}
    className={cx(
      "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-black30",
      "enabled:hover:bg-black10 enabled:hover:text-black30-hover",
      "enabled:active:bg-black20 enabled:active:text-black30-pressed",
      "disabled:cursor-not-allowed disabled:text-black10",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
      className,
    )}
    {...rest}
  >
    <Icon name={icon} />
  </button>
);
