import { createPageAction, deletePageAction } from "@/app/actions";
import { fetchContents } from "@/lib/api/content";

import { Sidebar } from "./Sidebar";

/** サイドバーのデータ取得を担う Server Component。表示・操作は Client Component の Sidebar に委譲する */
export const SidebarContainer = async () => {
  const contents = await fetchContents();
  const summaries = contents.map(({ id, title }) => ({ id, title }));

  return (
    <Sidebar contents={summaries} createAction={createPageAction} deleteAction={deletePageAction} />
  );
};
