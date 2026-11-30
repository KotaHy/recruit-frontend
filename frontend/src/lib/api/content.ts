import "server-only";

import type { Content } from "@/lib/types";

import { ApiError, request } from "./client";

export const fetchContents = async (): Promise<Content[]> =>
  (await request<Content[]>("/content")) ?? [];

/** 存在しない ID の場合は null を返す */
export const fetchContent = async (id: number): Promise<Content | null> => {
  try {
    return await request<Content>(`/content/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) return null;
    throw error;
  }
};

export const createContent = async (input: Pick<Content, "title" | "body">): Promise<Content> => {
  const created = await request<Content>("/content", {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (!created) throw new Error("Failed to create content");
  return created;
};

export const updateContent = async (
  id: number,
  input: Partial<Pick<Content, "title" | "body">>,
): Promise<void> => {
  await request<Content>(`/content/${id}`, { method: "PUT", body: JSON.stringify(input) });
};

export const deleteContent = async (id: number): Promise<void> => {
  await request<void>(`/content/${id}`, { method: "DELETE" });
};
