"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useConfirmLeave } from "@/features/unsaved-changes/UnsavedChangesProvider";
import { displayTitle } from "@/lib/constants";
import { routes } from "@/lib/routes";
import type { ActionResult, ContentSummary } from "@/lib/types";

import { SidebarItem } from "./SidebarItem";
import { sidebarStyles } from "./styles";

type Props = {
  contents: ContentSummary[];
  createAction: () => Promise<ActionResult<{ id: number }>>;
  deleteAction: (id: number) => Promise<ActionResult>;
};

export const Sidebar = ({ contents, createAction, deleteAction }: Props) => {
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const activeId = params.id ? Number(params.id) : null;

  const [isEditing, setIsEditing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ContentSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { confirmLeave } = useConfirmLeave();

  // 作成後は新しいページへ移動するため、編集中の内容があれば先に破棄してよいか確認する
  const handleCreate = () =>
    confirmLeave(() => {
      setError(null);
      startTransition(async () => {
        const result = await createAction();
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push(routes.content(result.data.id));
      });
    });

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setError(null);
    startTransition(async () => {
      const result = await deleteAction(target.id);
      setDeleteTarget(null);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      // 表示中のページを削除した場合はトップ（先頭ページへリダイレクト）へ戻す
      if (target.id === activeId) router.push(routes.home());
    });
  };

  return (
    <nav className={sidebarStyles.root} aria-label="ページ一覧">
      {contents.length > 0 ? (
        <ul className={sidebarStyles.list}>
          {contents.map((content) => (
            <SidebarItem
              key={content.id}
              content={content}
              isActive={content.id === activeId}
              isEditing={isEditing}
              isDisabled={isPending}
              onDelete={setDeleteTarget}
            />
          ))}
        </ul>
      ) : (
        <p className="flex-1 pr-5 pl-12.5 text-caption text-black50">ページがありません</p>
      )}

      {error && (
        <p className="py-2 pr-5 pl-10 text-caption text-error" role="alert">
          {error}
        </p>
      )}

      {/* key でボタンを区別し、モード切り替え時に DOM を使い回して色がトランジションするのを防ぐ */}
      <div className={sidebarStyles.footer}>
        {isEditing ? (
          <>
            <Button
              key="new"
              icon="plus"
              label="New page"
              variant="secondary"
              onClick={handleCreate}
              disabled={isPending}
            />
            <Button
              key="done"
              icon="done"
              label="Done"
              // 画面デザイン（design-2-02_menu_edit）は塗りの青だが、採用担当の回答に従いボタンのガイドライン（design-7-100_guideline_a03button）の枠線の青を正とする
              variant="secondary"
              onClick={() => setIsEditing(false)}
              disabled={isPending}
            />
          </>
        ) : (
          <Button
            key="edit"
            icon="edit"
            label="Edit"
            aria-label="ページ一覧を編集"
            className="ml-auto"
            onClick={() => setIsEditing(true)}
          />
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="ページを削除しますか？"
        message={deleteTarget ? `「${displayTitle(deleteTarget.title)}」を削除します。\nこの操作は取り消せません。` : ""}
        confirmLabel="Delete"
        isPending={isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </nav>
  );
};
