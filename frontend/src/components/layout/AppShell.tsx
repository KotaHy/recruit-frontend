"use client";

import { useState, type MouseEvent, type ReactNode } from "react";

import { cx } from "@/lib/cx";

import { Footer } from "./Footer";
import { Logo } from "./Logo";

type Props = {
  sidebar: ReactNode;
  children: ReactNode;
};

const SIDEBAR_ID = "app-sidebar";

/** ハンバーガーアイコン。開いているときは上下の線を回転させて × にする */
const MenuIcon = ({ isOpen }: { isOpen: boolean }) => {
  const line = "absolute left-0 h-0.5 w-full rounded-[1px] bg-black80 transition duration-200";
  return (
    <span aria-hidden className="relative block h-4 w-5.5">
      <span className={cx(line, "top-0", isOpen && "translate-y-1.75 rotate-45")} />
      <span className={cx(line, "top-1.75", isOpen && "opacity-0")} />
      <span className={cx(line, "top-3.5", isOpen && "-translate-y-1.75 -rotate-45")} />
    </span>
  );
};

/**
 * サイドバー + メインエリア + フッターの全体レイアウト。
 * モバイル幅ではサイドバーをドロワーとして表示する。
 */
export const AppShell = ({ sidebar, children }: Props) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const closeDrawer = () => setIsDrawerOpen(false);

  // サイドバー内のリンクでページ遷移したらドロワーを閉じる（イベント委譲）
  const handleSidebarClick = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest("a")) closeDrawer();
  };

  return (
    <div className="grid h-dvh grid-cols-[280px_minmax(0,1fr)] max-md:grid-cols-[minmax(0,1fr)] max-md:grid-rows-[auto_minmax(0,1fr)]">
      {/* モバイル用ヘッダー */}
      <header className="hidden h-14 items-center justify-between border-b border-divider px-4 max-md:flex">
        <Logo />
        <button
          type="button"
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded focus-visible:outline-2 focus-visible:outline-brand"
          aria-label={isDrawerOpen ? "メニューを閉じる" : "メニューを開く"}
          aria-expanded={isDrawerOpen}
          aria-controls={SIDEBAR_ID}
          onClick={() => setIsDrawerOpen((open) => !open)}
        >
          <MenuIcon isOpen={isDrawerOpen} />
        </button>
      </header>

      <aside
        id={SIDEBAR_ID}
        onClick={handleSidebarClick}
        className={cx(
          "relative flex min-h-0 flex-col bg-white",
          // 区切りの縦線。border だと内容幅が 279px に減るため、デザイン通り内容幅 280px の上に重ねて描画する
          "after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:z-1 after:w-px after:bg-divider after:content-['']",
          // モバイル: 左からスライドするドロワー
          "max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-20 max-md:w-[min(280px,85vw)] max-md:transition-transform max-md:duration-250",
          isDrawerOpen ? "max-md:translate-x-0 max-md:shadow-[4px_0_24px_rgb(0_0_0/0.12)]" : "max-md:-translate-x-full",
        )}
      >
        <div className="flex shrink-0 pt-7.5 pb-5 pl-10 max-md:py-4 max-md:pl-6">
          <Logo />
        </div>
        {sidebar}
      </aside>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-10 hidden bg-black/30 max-md:block" onClick={closeDrawer} aria-hidden />
      )}

      <div className="flex min-h-0 min-w-0 flex-col px-10 pt-7.5 max-md:px-4 max-md:pt-4">
        <main className="min-h-0 flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
};
