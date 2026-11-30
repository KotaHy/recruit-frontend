import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { EditableBody } from "./EditableBody";

const BODY = "親譲りの無鉄砲で小供の時から損ばかりしている。";

describe("EditableBody", () => {
  it("本文が空の場合は案内文を表示する", () => {
    render(<EditableBody body={null} saveAction={vi.fn()} />);
    expect(screen.getByText("本文がありません。「Edit」から入力してください。")).toBeInTheDocument();
  });

  it("10 文字未満ではエラーを表示し、保存できない", async () => {
    const user = userEvent.setup();
    const saveAction = vi.fn();
    render(<EditableBody body={BODY} saveAction={saveAction} />);

    await user.click(screen.getByRole("button", { name: "本文を編集" }));
    const textarea = screen.getByRole("textbox", { name: "本文" });
    await user.clear(textarea);
    await user.type(textarea, "短い本文");

    expect(screen.getByRole("alert")).toHaveTextContent("本文は10文字以上で入力してください");
    expect(screen.getByRole("button", { name: "本文を保存" })).toBeDisabled();
  });

  it("Enter は改行として扱い、Ctrl + Enter で保存する", async () => {
    const user = userEvent.setup();
    const saveAction = vi.fn().mockResolvedValue({ ok: true, data: undefined });
    render(<EditableBody body={BODY} saveAction={saveAction} />);

    await user.click(screen.getByRole("button", { name: "本文を編集" }));
    const textarea = screen.getByRole("textbox", { name: "本文" });
    await user.type(textarea, "{Enter}二行目");
    expect(saveAction).not.toHaveBeenCalled();

    await user.keyboard("{Control>}{Enter}{/Control}");
    expect(saveAction).toHaveBeenCalledWith(`${BODY}\n二行目`);
  });

  it("Escape キーで編集をキャンセルする", async () => {
    const user = userEvent.setup();
    render(<EditableBody body={BODY} saveAction={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "本文を編集" }));
    await user.type(screen.getByRole("textbox", { name: "本文" }), "追記{Escape}");

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByText(BODY)).toBeInTheDocument();
  });
});
