import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { EditableTitle } from "./EditableTitle";

const setup = (saveAction = vi.fn().mockResolvedValue({ ok: true, data: undefined })) => {
  const user = userEvent.setup();
  render(<EditableTitle title="坊ちゃん" saveAction={saveAction} />);
  return { user, saveAction };
};

describe("EditableTitle", () => {
  it("初期表示ではタイトルと Edit ボタンを表示する", () => {
    setup();
    expect(screen.getByRole("heading", { name: "坊ちゃん" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "タイトルを編集" })).toBeInTheDocument();
  });

  it("Edit で入力欄に切り替わり、Save で保存処理が呼ばれて表示に戻る", async () => {
    const { user, saveAction } = setup();

    await user.click(screen.getByRole("button", { name: "タイトルを編集" }));
    const input = screen.getByRole("textbox", { name: "タイトル" });
    expect(input).toHaveValue("坊ちゃん");

    await user.clear(input);
    await user.type(input, "吾輩は猫である");
    await user.click(screen.getByRole("button", { name: "タイトルを保存" }));

    expect(saveAction).toHaveBeenCalledWith("吾輩は猫である");
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
  });

  it("Enter キーで保存できる", async () => {
    const { user, saveAction } = setup();

    await user.click(screen.getByRole("button", { name: "タイトルを編集" }));
    await user.type(screen.getByRole("textbox", { name: "タイトル" }), "！{Enter}");

    expect(saveAction).toHaveBeenCalledWith("坊ちゃん！");
  });

  it("空にするとエラーを表示し、Save を押せない", async () => {
    const { user, saveAction } = setup();

    await user.click(screen.getByRole("button", { name: "タイトルを編集" }));
    await user.clear(screen.getByRole("textbox", { name: "タイトル" }));

    expect(screen.getByRole("alert")).toHaveTextContent("タイトルを入力してください");
    expect(screen.getByRole("button", { name: "タイトルを保存" })).toBeDisabled();
    expect(saveAction).not.toHaveBeenCalled();
  });

  it("50 文字を超えるとエラーを表示する", async () => {
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: "タイトルを編集" }));
    const input = screen.getByRole("textbox", { name: "タイトル" });
    await user.clear(input);
    await user.type(input, "a".repeat(51));

    expect(screen.getByRole("alert")).toHaveTextContent("タイトルは50文字以内で入力してください");
    expect(screen.getByText("51 / 50")).toBeInTheDocument();
  });

  it("Cancel で入力内容を破棄して元のタイトルに戻る", async () => {
    const { user, saveAction } = setup();

    await user.click(screen.getByRole("button", { name: "タイトルを編集" }));
    await user.type(screen.getByRole("textbox", { name: "タイトル" }), "変更");
    await user.click(screen.getByRole("button", { name: "タイトルの編集をキャンセル" }));

    expect(screen.getByRole("heading", { name: "坊ちゃん" })).toBeInTheDocument();
    expect(saveAction).not.toHaveBeenCalled();
  });

  it("変更がなければ保存処理を呼ばずに編集を終える", async () => {
    const { user, saveAction } = setup();

    await user.click(screen.getByRole("button", { name: "タイトルを編集" }));
    await user.click(screen.getByRole("button", { name: "タイトルを保存" }));

    expect(saveAction).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "坊ちゃん" })).toBeInTheDocument();
  });

  it("保存に失敗した場合はエラーを表示し、編集状態を維持する", async () => {
    const { user } = setup(vi.fn().mockResolvedValue({ ok: false, error: "タイトルの保存に失敗しました" }));

    await user.click(screen.getByRole("button", { name: "タイトルを編集" }));
    await user.type(screen.getByRole("textbox", { name: "タイトル" }), "!");
    await user.click(screen.getByRole("button", { name: "タイトルを保存" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("タイトルの保存に失敗しました");
    expect(screen.getByRole("textbox", { name: "タイトル" })).toHaveValue("坊ちゃん!");
  });
});
