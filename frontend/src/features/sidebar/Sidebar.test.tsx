import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ContentSummary } from "@/lib/types";

import { Sidebar } from "./Sidebar";

const push = vi.fn();
let currentParams: { id?: string } = {};

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useParams: () => currentParams,
}));

const CONTENTS: ContentSummary[] = [
  { id: 1, title: "こころ" },
  { id: 2, title: "坊ちゃん" },
  { id: 3, title: null },
];

const setup = ({
  createAction = vi.fn().mockResolvedValue({ ok: true, data: { id: 10 } }),
  deleteAction = vi.fn().mockResolvedValue({ ok: true, data: undefined }),
} = {}) => {
  const user = userEvent.setup();
  render(<Sidebar contents={CONTENTS} createAction={createAction} deleteAction={deleteAction} />);
  return { user, createAction, deleteAction };
};

/** 指定したページの行にある削除ボタン */
const deleteButtonOf = (title: string) => {
  const item = screen.getByRole("link", { name: title }).closest("li");
  if (!item) throw new Error(`${title} の行が見つかりません`);
  return within(item).getByTestId("delete-button");
};

describe("Sidebar", () => {
  beforeEach(() => {
    push.mockClear();
    currentParams = { id: "2" };
  });

  it("全ページをリンクとして表示し、表示中のページを強調する", () => {
    setup();

    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(["こころ", "坊ちゃん", "無題のページ"]);
    expect(screen.getByRole("link", { name: "坊ちゃん" })).toHaveAttribute("data-active");
    expect(screen.getByRole("link", { name: "こころ" })).not.toHaveAttribute("data-active");
    expect(screen.getByRole("link", { name: "こころ" })).toHaveAttribute("href", "/contents/1");
  });

  it("Edit で編集モードになり、削除ボタンと New page / Done ボタンを表示する", async () => {
    const { user } = setup();
    expect(screen.queryByTestId("delete-button")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));

    expect(screen.getAllByTestId("delete-button")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "New page" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByTestId("delete-button")).not.toBeInTheDocument();
  });

  it("New page でページを作成し、作成したページへ遷移する", async () => {
    const { user, createAction } = setup();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "New page" }));

    expect(createAction).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(push).toHaveBeenCalledWith("/contents/10"));
  });

  it("削除は確認ダイアログで承認したときだけ実行する", async () => {
    const { user, deleteAction } = setup();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(deleteButtonOf("こころ"));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("ページを削除しますか？");
    expect(dialog).toHaveTextContent("「こころ」を削除します");

    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(deleteAction).not.toHaveBeenCalled();

    await user.click(deleteButtonOf("こころ"));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(deleteAction).toHaveBeenCalledWith(1));
    // 表示中ではないページの削除では遷移しない
    expect(push).not.toHaveBeenCalled();
  });

  it("表示中のページを削除した場合はトップへ遷移する", async () => {
    const { user, deleteAction } = setup();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(deleteButtonOf("坊ちゃん"));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(deleteAction).toHaveBeenCalledWith(2));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
  });

  it("操作に失敗した場合はエラーメッセージを表示する", async () => {
    const { user } = setup({
      createAction: vi.fn().mockResolvedValue({ ok: false, error: "ページの作成に失敗しました" }),
    });

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "New page" }));

    expect(await screen.findByTestId("sidebar-error")).toHaveTextContent("ページの作成に失敗しました");
    expect(push).not.toHaveBeenCalled();
  });
});
