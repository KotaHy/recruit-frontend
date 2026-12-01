"use client";

import { useEffect } from "react";

import { PanelMessage } from "@/components/layout/Panel";
import { Button } from "@/components/ui/Button";

type Props = {
  error: unknown;
  retry: () => void;
};

export default function Error({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PanelMessage
      title="データの取得に失敗しました"
      description="バックエンド API が起動しているか確認してから、再度お試しください。"
    >
      <Button label="再読み込み" onClick={retry} />
    </PanelMessage>
  );
}
