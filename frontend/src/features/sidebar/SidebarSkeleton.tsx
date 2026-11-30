import { sidebarStyles } from "./styles";

const SKELETON_ROWS = 6;

export const SidebarSkeleton = () => (
  <div className={sidebarStyles.root} aria-busy="true" aria-label="ページ一覧を読み込み中">
    <ul className={sidebarStyles.list}>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <li
          key={index}
          className="my-3 mr-5 ml-2.5 h-5 animate-shimmer rounded bg-linear-90 from-surface via-black10 to-surface bg-size-[200%_100%]"
        />
      ))}
    </ul>
    <div className={sidebarStyles.footer} />
  </div>
);
