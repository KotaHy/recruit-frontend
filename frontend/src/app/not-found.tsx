import Link from "next/link";

import { PanelMessage } from "@/components/layout/Panel";
import { routes } from "@/lib/routes";


export default function NotFound() {
  return (
    <PanelMessage title="ページが見つかりません" description="削除されたか、URL が間違っている可能性があります。">
      <Link href={routes.home()} className="font-bold text-brand underline">
        トップへ戻る
      </Link>
    </PanelMessage>
  );
}
