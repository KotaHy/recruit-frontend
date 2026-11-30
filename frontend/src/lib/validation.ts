/**
 * タイトル・本文のバリデーション。
 * クライアント（入力中のフィードバック）と Server Action（最終防衛線）の両方から利用する。
 */

export const TITLE_MIN_LENGTH = 1;
export const TITLE_MAX_LENGTH = 50;
export const BODY_MIN_LENGTH = 10;
export const BODY_MAX_LENGTH = 2000;

/** サロゲートペア（絵文字など）を 1 文字として数える */
export const countChars = (value: string): number => Array.from(value).length;

type LengthRule = {
  label: string;
  min: number;
  max: number;
};

const validateLength = (value: string, { label, min, max }: LengthRule): string | null => {
  // 空白のみの入力は「入力なし」とみなす
  if (countChars(value.trim()) < min) {
    return min === 1 ? `${label}を入力してください` : `${label}は${min}文字以上で入力してください`;
  }
  if (countChars(value) > max) {
    return `${label}は${max}文字以内で入力してください`;
  }
  return null;
};

export const validateTitle = (value: string): string | null =>
  validateLength(value, { label: "タイトル", min: TITLE_MIN_LENGTH, max: TITLE_MAX_LENGTH });

export const validateBody = (value: string): string | null =>
  validateLength(value, { label: "本文", min: BODY_MIN_LENGTH, max: BODY_MAX_LENGTH });
