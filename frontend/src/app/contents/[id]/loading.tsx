import { PanelSkeleton } from "@/components/layout/Panel";

// ページ間の遷移（/contents/1 → /contents/2）でも即座にスケルトンを表示するため、セグメント直下にも配置する
export default function Loading() {
  return <PanelSkeleton />;
}
