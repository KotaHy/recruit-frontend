import type { FormEvent, ReactNode } from "react";

import { cx } from "@/lib/cx";

type Props = {
  /** 本文フィールドのように残りの高さを埋める場合に指定 */
  grow?: boolean;
  actions: ReactNode;
  children: ReactNode;
  onSubmit: () => void;
  /** テストで要素を探すための目印（data-testid） */
  testId: string;
};

/**
 * 「左: 内容 / 右: 操作ボタン（幅 90px）」の 2 カラムレイアウトを持つ編集可能フィールドの枠。
 * form 要素にすることで、Save ボタン (type=submit) とタイトル欄の Enter キーで送信できる。
 */
export const EditableField = ({ grow = false, actions, children, onSubmit, testId }: Props) => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form
      className={cx(
        "grid grid-cols-[minmax(0,1fr)_--spacing(22.5)] gap-5 max-md:gap-2",
        // 同じプロパティのクラスが重ならないよう、モバイルの列指定は grow の有無で出し分ける
        grow
          ? // 本文: 残りの高さを埋める。モバイルでは幅を確保するため 1 カラムにし、ボタンを本文ボックスの右上に重ねる
            "relative min-h-0 flex-1 grid-rows-[minmax(0,1fr)] max-md:grid-cols-[minmax(0,1fr)]"
          : "max-md:grid-cols-[minmax(0,1fr)_auto]",
      )}
      onSubmit={handleSubmit}
      noValidate
      data-testid={testId}
    >
      <div className="relative flex min-h-0 min-w-0 flex-col">{children}</div>
      <div
        className={cx(
          "flex items-start justify-end",
          // 本文ボックスの上余白（モバイル時 pt-14）の中に収まる位置
          grow && "max-md:absolute max-md:top-2 max-md:right-2 max-md:z-1",
        )}
      >
        {actions}
      </div>
    </form>
  );
};
