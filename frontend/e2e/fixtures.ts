import { test as base, expect, type APIRequestContext, type Page } from "@playwright/test";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:3000";

type Content = { id: number; title: string | null; body: string | null };

/** テストの前提データを作るための、バックエンド API の薄いラッパー */
const createApi = (request: APIRequestContext) => ({
  list: async (): Promise<Content[]> => (await request.get(`${API_BASE_URL}/content`)).json(),
  create: async (input: { title: string; body: string }): Promise<Content> =>
    (await request.post(`${API_BASE_URL}/content`, { data: input })).json(),
  remove: async (id: number) => {
    await request.delete(`${API_BASE_URL}/content/${id}`);
  },
});

type Fixtures = {
  api: ReturnType<typeof createApi>;
};

/**
 * 各テストの前に既存ページの ID を記録し、テスト後に「テスト中に増えたページ」をすべて削除する。
 * 画面から作成したページも含めて片付けるため、テストが成功・失敗どちらでも DB の内容は元に戻る。
 */
export const test = base.extend<Fixtures>({
  // 第 2 引数（慣例では use）は、テスト本体を実行する関数。React の use と誤認されないよう名前を変えている
  api: async ({ request }, runTest) => {
    const api = createApi(request);
    const existingIds = new Set((await api.list()).map((content) => content.id));

    await runTest(api);

    const created = (await api.list()).filter((content) => !existingIds.has(content.id));
    for (const content of created) {
      await api.remove(content.id);
    }
  },
});

export { expect };

/**
 * ページを開き、操作できる状態（クライアント側の JavaScript が動き出した状態）になるまで待つ。
 * 読み込み直後にクリックすると、ボタンにまだイベントが結び付いておらず操作が無視されることがあるため。
 */
export const openPage = async (page: Page, path: string) => {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
};

/** サイドバー（ページ一覧） */
export const sidebar = (page: Page) => page.getByRole("navigation", { name: "ページ一覧" });
