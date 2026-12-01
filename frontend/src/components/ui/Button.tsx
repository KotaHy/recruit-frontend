import type { ButtonHTMLAttributes } from "react";

import { cx } from "@/lib/cx";

import { Icon, type IconName } from "./Icon";

export type ButtonVariant = "primary" | "secondary" | "normal";
export type ButtonSize = "wide" | "compact";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  /** 省略した場合は文字だけのボタンになる（支給アイコンに合うものがない場合） */
  icon?: IconName;
  label: string;
  /** primary: 塗り(青) / secondary: 枠線(青) / normal: 塗り(グレー) */
  variant?: ButtonVariant;
  /** wide: 幅 90px / compact: 幅 40px（2つ並べて 90px に収める場合） */
  size?: ButtonSize;
};

const BASE =
  "inline-flex h-10 min-w-10 shrink-0 cursor-pointer flex-col items-center justify-center rounded border-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed";

/**
 * ボタンのガイドライン（design-7-100_guideline_a03button）の 通常 / hover / pressed / disabled。
 * Tailwind は同じプロパティのクラスを className の順序で上書きできないため、
 * 枠線色は BASE に置かず各バリアントで必ず 1 つだけ指定する。
 */
const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "border-transparent bg-brand text-white enabled:hover:bg-brand-hover enabled:active:bg-brand-pressed disabled:bg-brand-disabled",
  secondary:
    "border-brand bg-white text-brand enabled:hover:bg-black20 enabled:active:bg-black30 disabled:border-brand-disabled disabled:text-brand-disabled",
  normal:
    "border-transparent bg-black30 text-white enabled:hover:bg-black30-hover enabled:active:bg-black30-pressed disabled:bg-black10",
};

const SIZES: Record<ButtonSize, string> = {
  wide: "w-22.5",
  compact: "w-10",
};

/** ボタンのガイドライン（design-7-100_guideline_a03button）に沿った「アイコン + ラベル」ボタン */
export const Button = ({
  icon,
  label,
  variant = "primary",
  size = "wide",
  type = "button",
  className,
  ...rest
}: Props) => (
  <button type={type} className={cx(BASE, VARIANTS[variant], SIZES[size], className)} {...rest}>
    {icon && <Icon name={icon} />}
    {/* アイコンがない場合は、ボタンの高さに合わせて文字を大きくする */}
    <span className={cx("leading-[1.2] font-bold", icon ? "text-minimum" : "text-caption")}>{label}</span>
  </button>
);
