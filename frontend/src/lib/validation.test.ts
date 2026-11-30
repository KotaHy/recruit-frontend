import { describe, expect, it } from "vitest";

import { countChars, validateBody, validateTitle } from "./validation";

describe("countChars", () => {
  it("サロゲートペア（絵文字）を 1 文字として数える", () => {
    expect(countChars("😀")).toBe(1);
    expect(countChars("あ😀a")).toBe(3);
  });
});

describe("validateTitle（1 文字以上 50 文字以下）", () => {
  it.each([
    ["1 文字", "a"],
    ["50 文字", "あ".repeat(50)],
    ["絵文字 50 文字", "😀".repeat(50)],
  ])("%s は有効", (_, value) => {
    expect(validateTitle(value)).toBeNull();
  });

  it("空文字はエラー", () => {
    expect(validateTitle("")).toBe("タイトルを入力してください");
  });

  it("空白のみはエラー", () => {
    expect(validateTitle("   　")).toBe("タイトルを入力してください");
  });

  it("51 文字はエラー", () => {
    expect(validateTitle("あ".repeat(51))).toBe("タイトルは50文字以内で入力してください");
  });
});

describe("validateBody（10 文字以上 2000 文字以下）", () => {
  it.each([
    ["10 文字", "a".repeat(10)],
    ["2000 文字", "a".repeat(2000)],
  ])("%s は有効", (_, value) => {
    expect(validateBody(value)).toBeNull();
  });

  it("9 文字はエラー", () => {
    expect(validateBody("a".repeat(9))).toBe("本文は10文字以上で入力してください");
  });

  it("前後の空白は最小文字数に含めない", () => {
    expect(validateBody(`   ${"a".repeat(9)}   `)).toBe("本文は10文字以上で入力してください");
  });

  it("2001 文字はエラー", () => {
    expect(validateBody("a".repeat(2001))).toBe("本文は2000文字以内で入力してください");
  });
});
