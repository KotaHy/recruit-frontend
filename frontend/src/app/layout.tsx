import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import { Suspense } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { SidebarContainer } from "@/features/sidebar/SidebarContainer";
import { SidebarErrorBoundary } from "@/features/sidebar/SidebarErrorBoundary";
import { SidebarSkeleton } from "@/features/sidebar/SidebarSkeleton";
import { UnsavedChangesProvider } from "@/features/unsaved-changes/UnsavedChangesProvider";
import { SERVICE_NAME } from "@/lib/constants";

import "./globals.css";

const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: SERVICE_NAME,
  description: "ページの作成・編集・削除ができるシンプルなドキュメントアプリ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={notoSansJp.variable}>
      <body>
        {/* 編集中にサイドバーやロゴから移動するときの確認を、画面全体で共有する */}
        <UnsavedChangesProvider>
          <AppShell
            sidebar={
              // サイドバーはリクエストごとに最新を取得するため、Suspense でストリーミングする。
              // 取得に失敗しても画面全体が壊れないよう、エラー境界で囲む
              <SidebarErrorBoundary>
                <Suspense fallback={<SidebarSkeleton />}>
                  <SidebarContainer />
                </Suspense>
              </SidebarErrorBoundary>
            }
          >
            {children}
          </AppShell>
        </UnsavedChangesProvider>
      </body>
    </html>
  );
}
