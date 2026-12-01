import type { ComponentProps, ReactNode } from "react";

import { cx } from "@/lib/cx";

/** メインエリアの角丸パネル。ページ表示・ローディング・エラー表示で共通の枠として使う */
export const Panel = ({ className, ...rest }: ComponentProps<"div">) => (
  <div
    className={cx(
      "flex h-full min-h-0 flex-col gap-5 rounded-2xl bg-surface p-7.5 max-md:rounded-lg max-md:p-4",
      className,
    )}
    {...rest}
  />
);

/** データ取得中に表示するパネル（loading.tsx 用） */
export const PanelSkeleton = () => (
  <Panel aria-busy="true" aria-label="読み込み中">
    <div className="h-10 w-2/5 rounded-lg bg-black10" />
    <div className="mr-27.5 flex-1 rounded-lg bg-white max-md:mr-0" />
  </Panel>
);

type MessageProps = {
  title: string;
  description?: string;
  children?: ReactNode;
};

/** パネル内に案内文を表示する（空状態・404・エラー用） */
export const PanelMessage = ({ title, description, children }: MessageProps) => (
  <Panel className="items-center justify-center text-center">
    <h1 className="text-title font-bold">{title}</h1>
    {description && <p className="text-black50">{description}</p>}
    {children}
  </Panel>
);
