"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type ContextValue = {
  /** 編集中の欄を登録する。discard は「破棄して移動」を選んだときに編集を終えるための関数 */
  register: (id: string, discard: () => void) => void;
  unregister: (id: string) => void;
  hasUnsavedChanges: () => boolean;
  /** 編集中の欄があれば確認ダイアログを出し、なければそのまま proceed を実行する */
  confirmLeave: (proceed: () => void) => void;
};

/** Provider の外（単体テストなど）では確認せずにそのまま進める */
const UnsavedChangesContext = createContext<ContextValue>({
  register: () => {},
  unregister: () => {},
  hasUnsavedChanges: () => false,
  confirmLeave: (proceed) => proceed(),
});

/**
 * タイトル・本文の編集状態を管理し、編集モードのままページを移動する前に、編集内容を破棄してよいか確認する。
 * 編集欄（メインエリア）と移動の操作（サイドバー・ロゴ）が離れているため、Context で共有する。
 */
export const UnsavedChangesProvider = ({ children }: { children: ReactNode }) => {
  // 編集中の欄の ID → 編集を破棄する関数。表示には使わないので state ではなく ref で持つ
  const discardsRef = useRef(new Map<string, () => void>());
  // 確認ダイアログで「Discard」を選んだときに行う処理。null ならダイアログを閉じている
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null);

  const value = useMemo<ContextValue>(
    () => ({
      register: (id, discard) => {
        discardsRef.current.set(id, discard);
      },
      unregister: (id) => {
        discardsRef.current.delete(id);
      },
      hasUnsavedChanges: () => discardsRef.current.size > 0,
      confirmLeave: (proceed) => {
        if (discardsRef.current.size === 0) {
          proceed();
          return;
        }
        // 関数を state に入れるため、更新関数の形で渡す
        setPendingLeave(() => proceed);
      },
    }),
    [],
  );

  const handleDiscard = () => {
    discardsRef.current.forEach((discard) => discard());
    discardsRef.current.clear();
    pendingLeave?.();
    setPendingLeave(null);
  };

  return (
    <UnsavedChangesContext value={value}>
      {children}
      <ConfirmDialog
        open={pendingLeave !== null}
        title="編集中の内容を破棄しますか？"
        message={"保存していない内容は失われます。\nこの操作は取り消せません。"}
        confirmLabel="Discard"
        onConfirm={handleDiscard}
        onCancel={() => setPendingLeave(null)}
      />
    </UnsavedChangesContext>
  );
};

/** 編集欄から使う。isEditing が true の間、編集中の欄として登録する */
export const useRegisterUnsavedChanges = (isEditing: boolean, discard: () => void) => {
  const { register, unregister } = useContext(UnsavedChangesContext);
  const id = useId();
  // 登録し直さずに最新の discard を呼べるよう、ref に入れておく
  const discardRef = useRef(discard);
  useEffect(() => {
    discardRef.current = discard;
  });

  useEffect(() => {
    if (!isEditing) return;
    register(id, () => discardRef.current());
    return () => unregister(id);
  }, [isEditing, id, register, unregister]);
};

/** ページを移動する側（サイドバー・ロゴ）から使う */
export const useConfirmLeave = () => {
  const router = useRouter();
  const { hasUnsavedChanges, confirmLeave } = useContext(UnsavedChangesContext);

  /** <Link> の onNavigate に渡す。編集中の欄があれば移動を止め、確認後に移動し直す */
  const guardLink = (href: string) => (event: { preventDefault: () => void }) => {
    if (!hasUnsavedChanges()) return;
    event.preventDefault();
    confirmLeave(() => router.push(href));
  };

  return { confirmLeave, guardLink };
};
