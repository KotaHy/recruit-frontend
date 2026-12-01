import type { Page } from "@playwright/test";

import { expect, openPage, sidebar, test } from "./fixtures";

/** タイトル・本文の編集フィールド。Edit / Save / Cancel ボタンは両方にあるため、フィールド内に限定して探す */
const titleForm = (page: Page) => page.getByTestId("title-field");
const bodyForm = (page: Page) => page.getByTestId("body-field");

/** サイドバーで、指定したページの行にある削除ボタン */
const deleteButtonOf = (page: Page, title: string) =>
  sidebar(page).getByRole("listitem").filter({ hasText: title }).getByTestId("delete-button");

const VALID_BODY = "E2E テスト用の本文です。十文字以上あります。";

test.describe("ページの一覧表示", () => {
  test("トップページを開くと先頭のページへ移動し、サイドバーに全ページが表示される", async ({ page, api }) => {
    await api.create({ title: "E2E 一覧表示", body: VALID_BODY });
    const contents = await api.list();

    await openPage(page, "/");

    await expect(page).toHaveURL(new RegExp(`/contents/${contents[0].id}$`));
    await expect(sidebar(page).getByRole("link")).toHaveCount(contents.length);
    await expect(sidebar(page).getByRole("link", { name: "E2E 一覧表示" })).toBeVisible();
  });

  test("サイドバーのページをクリックすると、そのページが表示されハイライトされる", async ({ page, api }) => {
    const created = await api.create({ title: "E2E 移動先", body: VALID_BODY });

    await openPage(page, "/");
    await sidebar(page).getByRole("link", { name: "E2E 移動先" }).click();

    await expect(page).toHaveURL(new RegExp(`/contents/${created.id}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E 移動先");
    await expect(page.getByText(VALID_BODY)).toBeVisible();
    await expect(sidebar(page).getByRole("link", { name: "E2E 移動先" })).toHaveAttribute("data-active");
  });

  test("存在しないページを開くと「ページが見つかりません」と表示される", async ({ page }) => {
    await openPage(page, "/contents/999999");

    await expect(page.getByRole("heading", { name: "ページが見つかりません" })).toBeVisible();
  });
});

test.describe("ページの作成", () => {
  test("Edit → New page でページが作成され、作成したページへ移動する", async ({ page, api }) => {
    const before = await api.list();
    await openPage(page, "/");

    await sidebar(page).getByRole("button", { name: "Edit" }).click();
    await sidebar(page).getByRole("button", { name: "New page" }).click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("新しいページ");
    await expect(sidebar(page).getByRole("link")).toHaveCount(before.length + 1);
    await expect(sidebar(page).getByRole("link", { name: "新しいページ" })).toHaveAttribute("data-active");
    await expect(page.getByText("本文がありません。「Edit」から入力してください。")).toBeVisible();

    // API にも保存されている
    expect(await api.list()).toHaveLength(before.length + 1);
  });
});

test.describe("タイトルの編集", () => {
  test("タイトルを変更して保存すると、表示とサイドバーに反映され、再読み込み後も残る", async ({ page, api }) => {
    const created = await api.create({ title: "E2E 編集前", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await titleForm(page).getByRole("button", { name: "Edit" }).click();
    await titleForm(page).getByRole("textbox").fill("E2E 編集後");
    await titleForm(page).getByRole("button", { name: "Save" }).click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E 編集後");
    await expect(sidebar(page).getByRole("link", { name: "E2E 編集後" })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E 編集後");
  });

  test("空・51 文字以上ではエラーが表示され、Save を押せない", async ({ page, api }) => {
    const created = await api.create({ title: "E2E バリデーション", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await titleForm(page).getByRole("button", { name: "Edit" }).click();
    const input = titleForm(page).getByRole("textbox");
    const save = titleForm(page).getByRole("button", { name: "Save" });

    await input.fill("");
    await expect(titleForm(page).getByTestId("field-error")).toHaveText("タイトルを入力してください");
    await expect(save).toBeDisabled();

    await input.fill("あ".repeat(51));
    await expect(titleForm(page).getByTestId("field-error")).toHaveText("タイトルは50文字以内で入力してください");
    await expect(page.getByText("51 / 50")).toBeVisible();
    await expect(save).toBeDisabled();

    // 50 文字ちょうどなら保存できる
    await input.fill("あ".repeat(50));
    await expect(save).toBeEnabled();
  });

  test("Cancel で入力内容を破棄し、元のタイトルに戻る", async ({ page, api }) => {
    const created = await api.create({ title: "E2E キャンセル", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await titleForm(page).getByRole("button", { name: "Edit" }).click();
    await titleForm(page).getByRole("textbox").fill("保存されないタイトル");
    await titleForm(page).getByRole("button", { name: "Cancel" }).click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E キャンセル");
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E キャンセル");
  });
});

test.describe("本文の編集", () => {
  test("本文を変更して保存すると、改行も含めて反映され、再読み込み後も残る", async ({ page, api }) => {
    const created = await api.create({ title: "E2E 本文編集", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await bodyForm(page).getByRole("button", { name: "Edit" }).click();
    await bodyForm(page).getByRole("textbox").fill("一行目の本文です。\n二行目の本文です。");
    await bodyForm(page).getByRole("button", { name: "Save" }).click();

    await expect(bodyForm(page).getByRole("textbox")).toBeHidden();
    await expect(page.getByText("一行目の本文です。")).toBeVisible();

    await page.reload();
    await expect(page.getByText("二行目の本文です。")).toBeVisible();
    const saved = (await api.list()).find((content) => content.id === created.id);
    expect(saved?.body).toBe("一行目の本文です。\n二行目の本文です。");
  });

  test("10 文字未満ではエラーが表示され、Save を押せない", async ({ page, api }) => {
    const created = await api.create({ title: "E2E 本文バリデーション", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await bodyForm(page).getByRole("button", { name: "Edit" }).click();
    await bodyForm(page).getByRole("textbox").fill("123456789");

    await expect(bodyForm(page).getByTestId("field-error")).toHaveText("本文は10文字以上で入力してください");
    await expect(bodyForm(page).getByRole("button", { name: "Save" })).toBeDisabled();
  });

  test("Ctrl + Enter で保存できる", async ({ page, api }) => {
    const created = await api.create({ title: "E2E ショートカット", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await bodyForm(page).getByRole("button", { name: "Edit" }).click();
    const textarea = bodyForm(page).getByRole("textbox");
    await textarea.fill("ショートカットで保存した本文です。");
    await textarea.press("Control+Enter");

    await expect(textarea).toBeHidden();
    await expect(page.getByText("ショートカットで保存した本文です。")).toBeVisible();
  });
});

test.describe("ページの削除", () => {
  test("確認ダイアログで Cancel すると削除されない", async ({ page, api }) => {
    const created = await api.create({ title: "E2E 削除キャンセル", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await sidebar(page).getByRole("button", { name: "Edit" }).click();
    await deleteButtonOf(page, "E2E 削除キャンセル").click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("ページを削除しますか？");
    await expect(dialog).toContainText("「E2E 削除キャンセル」を削除します。");
    await dialog.getByRole("button", { name: "Cancel" }).click();

    await expect(dialog).toBeHidden();
    await expect(sidebar(page).getByRole("link", { name: "E2E 削除キャンセル" })).toBeVisible();
    expect((await api.list()).some((content) => content.id === created.id)).toBe(true);
  });

  test("表示中のページを削除すると、一覧から消えて先頭のページへ移動する", async ({ page, api }) => {
    const created = await api.create({ title: "E2E 削除対象", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await sidebar(page).getByRole("button", { name: "Edit" }).click();
    await deleteButtonOf(page, "E2E 削除対象").click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();

    await expect(sidebar(page).getByRole("link", { name: "E2E 削除対象" })).toBeHidden();
    const [first] = await api.list();
    await expect(page).toHaveURL(new RegExp(`/contents/${first.id}$`));
    expect((await api.list()).some((content) => content.id === created.id)).toBe(false);
  });

  test("表示中でないページを削除しても、表示中のページはそのまま", async ({ page, api }) => {
    const current = await api.create({ title: "E2E 表示中", body: VALID_BODY });
    await api.create({ title: "E2E 別ページ", body: VALID_BODY });
    await openPage(page, `/contents/${current.id}`);

    await sidebar(page).getByRole("button", { name: "Edit" }).click();
    await deleteButtonOf(page, "E2E 別ページ").click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();

    await expect(sidebar(page).getByRole("link", { name: "E2E 別ページ" })).toBeHidden();
    await expect(page).toHaveURL(new RegExp(`/contents/${current.id}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E 表示中");
  });
});
