import { notFound } from "next/navigation";

import { ContentView } from "@/features/content/ContentView";
import { fetchContent } from "@/lib/api/content";

const parseId = (value: string): number | null => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export default async function ContentPage({ params }: PageProps<"/contents/[id]">) {
  const id = parseId((await params).id);
  const content = id === null ? null : await fetchContent(id);
  if (!content) notFound();

  // key を付けてページ切り替え時に編集状態をリセットする
  return <ContentView key={content.id} content={content} />;
}
