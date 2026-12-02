import type { Page } from "@playwright/test";

import { expect, openPage, sidebar, test } from "./fixtures";

/**
 * 入力エラーの表示はフォーム内に限定して探す。
 * Next.js がページ遷移の読み上げ用に role="alert" の要素を別途置くため、ページ全体から探すと複数見つかる。
 */
const titleForm = (page: Page) => page.getByRole("form", { name: "タイトル" });
const bodyForm = (page: Page) => page.getByRole("form", { name: "本文" });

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
    await expect(sidebar(page).getByRole("link", { name: "E2E 移動先" })).toHaveAttribute("aria-current", "page");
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

    await sidebar(page).getByRole("button", { name: "ページ一覧を編集" }).click();
    await sidebar(page).getByRole("button", { name: "New page" }).click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("新しいページ");
    await expect(sidebar(page).getByRole("link")).toHaveCount(before.length + 1);
    await expect(sidebar(page).getByRole("link", { name: "新しいページ" })).toHaveAttribute("aria-current", "page");
    await expect(page.getByText("本文がありません。「Edit」から入力してください。")).toBeVisible();

    // API にも保存されている
    expect(await api.list()).toHaveLength(before.length + 1);
  });
});

test.describe("タイトルの編集", () => {
  test("タイトルを変更して保存すると、表示とサイドバーに反映され、再読み込み後も残る", async ({ page, api }) => {
    const created = await api.create({ title: "E2E 編集前", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await page.getByRole("button", { name: "タイトルを編集" }).click();
    await page.getByRole("textbox", { name: "タイトル" }).fill("E2E 編集後");
    await page.getByRole("button", { name: "タイトルを保存" }).click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E 編集後");
    await expect(sidebar(page).getByRole("link", { name: "E2E 編集後" })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E 編集後");
  });

  test("空・51 文字以上ではエラーが表示され、Save を押せない", async ({ page, api }) => {
    const created = await api.create({ title: "E2E バリデーション", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await page.getByRole("button", { name: "タイトルを編集" }).click();
    const input = page.getByRole("textbox", { name: "タイトル" });
    const save = page.getByRole("button", { name: "タイトルを保存" });

    await input.fill("");
    await expect(titleForm(page).getByRole("alert")).toHaveText("タイトルを入力してください");
    await expect(save).toBeDisabled();

    await input.fill("あ".repeat(51));
    await expect(titleForm(page).getByRole("alert")).toHaveText("タイトルは50文字以内で入力してください");
    await expect(page.getByText("51 / 50")).toBeVisible();
    await expect(save).toBeDisabled();

    // 50 文字ちょうどなら保存できる
    await input.fill("あ".repeat(50));
    await expect(save).toBeEnabled();
  });

  test("Cancel で入力内容を破棄し、元のタイトルに戻る", async ({ page, api }) => {
    const created = await api.create({ title: "E2E キャンセル", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await page.getByRole("button", { name: "タイトルを編集" }).click();
    await page.getByRole("textbox", { name: "タイトル" }).fill("保存されないタイトル");
    await page.getByRole("button", { name: "タイトルの編集をキャンセル" }).click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E キャンセル");
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E キャンセル");
  });
});

test.describe("本文の編集", () => {
  test("本文を変更して保存すると、改行も含めて反映され、再読み込み後も残る", async ({ page, api }) => {
    const created = await api.create({ title: "E2E 本文編集", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await page.getByRole("button", { name: "本文を編集" }).click();
    await page.getByRole("textbox", { name: "本文" }).fill("一行目の本文です。\n二行目の本文です。");
    await page.getByRole("button", { name: "本文を保存" }).click();

    await expect(page.getByRole("textbox", { name: "本文" })).toBeHidden();
    await expect(page.getByText("一行目の本文です。")).toBeVisible();

    await page.reload();
    await expect(page.getByText("二行目の本文です。")).toBeVisible();
    const saved = (await api.list()).find((content) => content.id === created.id);
    expect(saved?.body).toBe("一行目の本文です。\n二行目の本文です。");
  });

  test("10 文字未満ではエラーが表示され、Save を押せない", async ({ page, api }) => {
    const created = await api.create({ title: "E2E 本文バリデーション", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await page.getByRole("button", { name: "本文を編集" }).click();
    await page.getByRole("textbox", { name: "本文" }).fill("123456789");

    await expect(bodyForm(page).getByRole("alert")).toHaveText("本文は10文字以上で入力してください");
    await expect(page.getByRole("button", { name: "本文を保存" })).toBeDisabled();
  });

  test("Ctrl + Enter で保存できる", async ({ page, api }) => {
    const created = await api.create({ title: "E2E ショートカット", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await page.getByRole("button", { name: "本文を編集" }).click();
    const textarea = page.getByRole("textbox", { name: "本文" });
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

    await sidebar(page).getByRole("button", { name: "ページ一覧を編集" }).click();
    await sidebar(page).getByRole("button", { name: "「E2E 削除キャンセル」を削除" }).click();

    const dialog = page.getByRole("dialog", { name: "ページを削除しますか？" });
    await expect(dialog).toContainText("「E2E 削除キャンセル」を削除します。");
    await dialog.getByRole("button", { name: "Cancel" }).click();

    await expect(dialog).toBeHidden();
    await expect(sidebar(page).getByRole("link", { name: "E2E 削除キャンセル" })).toBeVisible();
    expect((await api.list()).some((content) => content.id === created.id)).toBe(true);
  });

  test("表示中のページを削除すると、一覧から消えて先頭のページへ移動する", async ({ page, api }) => {
    const created = await api.create({ title: "E2E 削除対象", body: VALID_BODY });
    await openPage(page, `/contents/${created.id}`);

    await sidebar(page).getByRole("button", { name: "ページ一覧を編集" }).click();
    await sidebar(page).getByRole("button", { name: "「E2E 削除対象」を削除" }).click();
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

    await sidebar(page).getByRole("button", { name: "ページ一覧を編集" }).click();
    await sidebar(page).getByRole("button", { name: "「E2E 別ページ」を削除" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();

    await expect(sidebar(page).getByRole("link", { name: "E2E 別ページ" })).toBeHidden();
    await expect(page).toHaveURL(new RegExp(`/contents/${current.id}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E 表示中");
  });
});

test.describe("編集中のページ移動", () => {
  const leaveDialog = (page: Page) => page.getByRole("dialog", { name: "編集中の内容を破棄しますか？" });

  test("編集中にサイドバーから移動しようとすると確認され、Cancel で編集に戻る", async ({ page, api }) => {
    const current = await api.create({ title: "E2E 編集中", body: VALID_BODY });
    await api.create({ title: "E2E 移動先候補", body: VALID_BODY });
    await openPage(page, `/contents/${current.id}`);

    await page.getByRole("button", { name: "タイトルを編集" }).click();
    await page.getByRole("textbox", { name: "タイトル" }).fill("E2E 編集途中");
    await sidebar(page).getByRole("link", { name: "E2E 移動先候補" }).click();

    await expect(leaveDialog(page)).toBeVisible();
    await leaveDialog(page).getByRole("button", { name: "Cancel" }).click();

    await expect(leaveDialog(page)).toBeHidden();
    await expect(page).toHaveURL(new RegExp(`/contents/${current.id}$`));
    await expect(page.getByRole("textbox", { name: "タイトル" })).toHaveValue("E2E 編集途中");
  });

  test("Discard を選ぶと編集内容を保存せずに移動する", async ({ page, api }) => {
    const current = await api.create({ title: "E2E 破棄元", body: VALID_BODY });
    const next = await api.create({ title: "E2E 破棄後の移動先", body: VALID_BODY });
    await openPage(page, `/contents/${current.id}`);

    await page.getByRole("button", { name: "本文を編集" }).click();
    await page.getByRole("textbox", { name: "本文" }).fill("保存しない本文です。十文字以上あります。");
    await sidebar(page).getByRole("link", { name: "E2E 破棄後の移動先" }).click();
    await leaveDialog(page).getByRole("button", { name: "Discard" }).click();

    await expect(page).toHaveURL(new RegExp(`/contents/${next.id}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E 破棄後の移動先");
    expect((await api.list()).find((content) => content.id === current.id)?.body).toBe(VALID_BODY);
  });

  test("New page で作成したページでも、編集モードなら内容を変更していなくても確認される", async ({ page, api }) => {
    const other = await api.create({ title: "E2E 作成後の移動先", body: VALID_BODY });
    await openPage(page, `/contents/${other.id}`);

    await sidebar(page).getByRole("button", { name: "ページ一覧を編集" }).click();
    await sidebar(page).getByRole("button", { name: "New page" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("新しいページ");
    const created = page.url();

    await page.getByRole("button", { name: "本文を編集" }).click();
    await sidebar(page).getByRole("link", { name: "E2E 作成後の移動先" }).click();

    await expect(leaveDialog(page)).toBeVisible();
    await leaveDialog(page).getByRole("button", { name: "Cancel" }).click();
    await expect(page).toHaveURL(created);
  });

  test("編集モードでなければ、確認せずに移動する", async ({ page, api }) => {
    const current = await api.create({ title: "E2E 表示モード", body: VALID_BODY });
    const next = await api.create({ title: "E2E 表示モードの移動先", body: VALID_BODY });
    await openPage(page, `/contents/${current.id}`);

    await sidebar(page).getByRole("link", { name: "E2E 表示モードの移動先" }).click();

    await expect(page).toHaveURL(new RegExp(`/contents/${next.id}$`));
    await expect(leaveDialog(page)).toBeHidden();
  });

  test("編集中に New page を押すと確認され、Cancel するとページは作成されない", async ({ page, api }) => {
    const current = await api.create({ title: "E2E 作成前の編集", body: VALID_BODY });
    await openPage(page, `/contents/${current.id}`);
    const before = await api.list();

    await page.getByRole("button", { name: "タイトルを編集" }).click();
    await page.getByRole("textbox", { name: "タイトル" }).fill("E2E 作成前の編集途中");
    await sidebar(page).getByRole("button", { name: "ページ一覧を編集" }).click();
    await sidebar(page).getByRole("button", { name: "New page" }).click();
    await leaveDialog(page).getByRole("button", { name: "Cancel" }).click();

    await expect(page).toHaveURL(new RegExp(`/contents/${current.id}$`));
    expect(await api.list()).toHaveLength(before.length);
  });
});
