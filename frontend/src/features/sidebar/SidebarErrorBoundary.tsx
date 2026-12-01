"use client";

import { catchError } from "next/error";

import { sidebarStyles } from "./styles";

/**
 * サイドバー用のエラー境界。
 * サイドバーは全画面共通のレイアウトにあり、error.tsx では受け止められないため、ここで受け止める。
 * 取得に失敗した場合はサイドバーを空にし、エラーの案内はメインエリア（error.tsx）に任せる。
 */
const SidebarErrorFallback = () => <div className={sidebarStyles.root} />;

export const SidebarErrorBoundary = catchError(SidebarErrorFallback);
