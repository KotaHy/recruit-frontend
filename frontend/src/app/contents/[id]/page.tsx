import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContentView } from "@/features/content/ContentView";
import { fetchContent } from "@/lib/api/content";
import { displayTitle, SERVICE_NAME } from "@/lib/constants";

const parseId = (value: string): number | null => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const loadContent = async (params: PageProps<"/contents/[id]">["params"]) => {
  const id = parseId((await params).id);
  return id === null ? null : fetchContent(id);
};

export async function generateMetadata({ params }: PageProps<"/contents/[id]">): Promise<Metadata> {
  const content = await loadContent(params);
  return { title: content ? `${displayTitle(content.title)} | ${SERVICE_NAME}` : SERVICE_NAME };
}

export default async function ContentPage({ params }: PageProps<"/contents/[id]">) {
  const content = await loadContent(params);
  if (!content) notFound();

  // key を付けてページ切り替え時に編集状態をリセットする
  return <ContentView key={content.id} content={content} />;
}
