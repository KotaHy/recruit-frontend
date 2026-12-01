import { cx } from "@/lib/cx";

export type IconName = "cancel" | "delete" | "done" | "edit" | "plus" | "save";

type Props = {
  name: IconName;
  size?: number;
  className?: string;
};

/**
 * デザイン支給の SVG を CSS mask として描画する。
 * 塗りを currentColor（bg-current）にできるため、同じ SVG をボタンの種類・状態に応じた色で再利用できる。
 */
export const Icon = ({ name, size = 24, className }: Props) => (
  <span
    aria-hidden
    className={cx("inline-block shrink-0 bg-current mask-contain mask-center mask-no-repeat", className)}
    style={{ width: size, height: size, maskImage: `url(/icons/${name}.svg)` }}
  />
);
