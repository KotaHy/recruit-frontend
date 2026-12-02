"use client";

import Link from "next/link";

import { IconButton } from "@/components/ui/IconButton";
import { useConfirmLeave } from "@/features/unsaved-changes/UnsavedChangesProvider";
import { displayTitle } from "@/lib/constants";
import { cx } from "@/lib/cx";
import { routes } from "@/lib/routes";
import type { ContentSummary } from "@/lib/types";

type Props = {
  content: ContentSummary;
  isActive: boolean;
  isEditing: boolean;
  isDisabled: boolean;
  onDelete: (content: ContentSummary) => void;
};

export const SidebarItem = ({ content, isActive, isEditing, isDisabled, onDelete }: Props) => {
  const title = displayTitle(content.title);
  const href = routes.content(content.id);
  const { guardLink } = useConfirmLeave();

  return (
    <li
      className={cx(
        "flex h-11 items-center gap-2 rounded pr-2.5",
        isActive ? "bg-surface font-bold text-brand-strong" : "hover:bg-surface",
      )}
    >
      <Link
        href={href}
        // 表示中のページへのリンクは移動しないので確認しない
        onNavigate={isActive ? undefined : guardLink(href)}
        className="min-w-0 flex-1 truncate rounded px-2.5 leading-11 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
        aria-current={isActive ? "page" : undefined}
        title={title}
      >
        {title}
      </Link>
      {isEditing && (
        <IconButton
          icon="delete"
          aria-label={`「${title}」を削除`}
          disabled={isDisabled}
          onClick={() => onDelete(content)}
        />
      )}
    </li>
  );
};
