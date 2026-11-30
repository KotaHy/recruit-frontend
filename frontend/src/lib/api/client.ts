import "server-only";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * バックエンド API 呼び出しの共通処理。
 * JSON のシリアライズ・エラー変換・空レスポンスの扱いをここに集約する。
 */
export const request = async <T>(path: string, init?: RequestInit): Promise<T | null> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  if (!response.ok) {
    throw new ApiError(response.status, `API request failed: ${init?.method ?? "GET"} ${path}`);
  }

  // 204 や、存在しない ID に対して空ボディが返るケースを null として扱う
  const text = await response.text();
  return text ? (JSON.parse(text) as T) : null;
};
