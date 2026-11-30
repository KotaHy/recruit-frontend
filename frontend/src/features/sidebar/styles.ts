/** Sidebar と SidebarSkeleton で共有するレイアウトのクラス */
export const sidebarStyles = {
  root: "flex min-h-0 flex-1 flex-col",
  list: "min-h-0 flex-1 overflow-y-auto pl-10 max-md:pl-6",
  footer: "flex h-15 shrink-0 items-center justify-between bg-surface pr-2.5 pl-10 max-md:pl-6",
} as const;
