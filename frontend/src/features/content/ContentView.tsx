import { updateBodyAction, updateTitleAction } from "@/app/actions";
import { Panel } from "@/components/layout/Panel";
import type { Content } from "@/lib/types";

import { EditableBody } from "./EditableBody";
import { EditableTitle } from "./EditableTitle";

type Props = {
  content: Content;
};

/** メインエリアのページ表示。ID を bind した Server Action を各編集フィールドへ渡す */
export const ContentView = ({ content }: Props) => (
  <Panel>
    <EditableTitle title={content.title} saveAction={updateTitleAction.bind(null, content.id)} />
    <EditableBody body={content.body} saveAction={updateBodyAction.bind(null, content.id)} />
  </Panel>
);
