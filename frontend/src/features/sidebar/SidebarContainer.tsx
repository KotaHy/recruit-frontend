import { createPageAction, deletePageAction } from "@/app/actions";
import { fetchContents } from "@/lib/api/content";
import type { Content } from "@/lib/types";

import { Sidebar } from "./Sidebar";
import { sidebarStyles } from "./styles";

/** サイドバーのデータ取得を担う Server Component。表示・操作は Client Component の Sidebar に委譲する */
export const SidebarContainer = async () => {
  // サイドバーは全画面共通のレイアウトにあるため、ここで失敗すると画面全体が表示できなくなる。
  // 取得に失敗した場合はサイドバーを空にし、エラーの案内はメインエリア（error.tsx）に任せる
  let contents: Content[];
  try {
    contents = await fetchContents();
  } catch (error) {
    console.error(error);
    return <div className={sidebarStyles.root} />;
  }

  const summaries = contents.map(({ id, title }) => ({ id, title }));

  return (
    <Sidebar contents={summaries} createAction={createPageAction} deleteAction={deletePageAction} />
  );
};
