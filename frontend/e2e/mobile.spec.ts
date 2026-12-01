import { expect, openPage, sidebar, test } from "./fixtures";

test.describe("モバイル表示", () => {
  test("サイドバーはハンバーガーメニューから開き、ページを選ぶと閉じる", async ({ page, api }) => {
    const created = await api.create({ title: "E2E モバイル", body: "モバイル表示の確認用の本文です。" });
    await openPage(page, "/");

    const menuButton = page.getByTestId("menu-button");
    // ドロワーは画面外にあるため、閉じている間はリンクが画面内に入っていない
    await expect(sidebar(page).getByRole("link", { name: "E2E モバイル" })).not.toBeInViewport();

    await menuButton.click();
    await expect(sidebar(page).getByRole("link", { name: "E2E モバイル" })).toBeInViewport();

    await sidebar(page).getByRole("link", { name: "E2E モバイル" }).click();

    await expect(page).toHaveURL(new RegExp(`/contents/${created.id}$`));
    await expect(sidebar(page).getByRole("link", { name: "E2E モバイル" })).not.toBeInViewport();
  });
});
