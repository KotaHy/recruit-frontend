import path from "node:path";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactStrictMode: false,
  // 開発中に画面左下に表示される Next.js のインジケーター（N アイコン）を非表示にする
  devIndicators: false,
  // 親ディレクトリ（バックエンド）にも package-lock.json があるため、ルートを明示する
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
