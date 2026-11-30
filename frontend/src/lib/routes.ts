/** アプリ内のパス生成を一箇所に集約する */
export const routes = {
  home: () => "/",
  content: (id: number) => `/contents/${id}`,
} as const;
