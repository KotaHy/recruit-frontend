import { redirect } from "next/navigation";

import { PanelMessage } from "@/components/layout/Panel";
import { fetchContents } from "@/lib/api/content";
import { routes } from "@/lib/routes";

/** トップページ: 先頭のページへリダイレクトする。ページが 1 件もなければ案内を表示 */
export default async function HomePage() {
  const contents = await fetchContents();
  const [first] = contents;
  if (first) redirect(routes.content(first.id));

  return (
    <PanelMessage
      title="ページがありません"
      description="サイドバーの「Edit」→「New page」から新しいページを作成してください。"
    />
  );
}
