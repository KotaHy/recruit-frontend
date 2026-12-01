"use client";

import { useEffect } from "react";

import { PanelMessage } from "@/components/layout/Panel";
import { Button } from "@/components/ui/Button";

type Props = {
  error: unknown;
};

export default function Error({ error }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PanelMessage
      title="データの取得に失敗しました"
      description="バックエンド API が起動しているか確認してから、再度お試しください。"
    >
      {/* サイドバー（別のエラー境界）も含めて取り直すため、ページ全体を再読み込みする */}
      <Button label="再読み込み" onClick={() => window.location.reload()} />
    </PanelMessage>
  );
}
