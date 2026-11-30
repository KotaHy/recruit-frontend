/*
 * 高さ 60px のフッター。文字の縦位置はデザイン仕様に合わせ、上端から 22px に置く
 * （上下中央揃えにすると、デザインより 1px 上になる）。
 */
export const Footer = () => (
  <footer className="flex h-15 shrink-0 items-start justify-between pt-5.5 text-caption">
    <small className="text-caption">Copyright © 2021 Sample</small>
    <span>運営会社</span>
  </footer>
);
