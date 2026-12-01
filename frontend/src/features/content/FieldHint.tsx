import { cx } from "@/lib/cx";
import { countChars } from "@/lib/validation";

type Props = {
  id: string;
  value: string;
  max: number;
  error: string | null;
};

/**
 * 入力欄の下に表示するエラーメッセージと文字数カウンター。
 * 入力欄の直下（フィールド間の余白部分）に重ねて表示し、編集時にレイアウトがずれないようにする。
 */
export const FieldHint = ({ id, value, max, error }: Props) => {
  const count = countChars(value);

  return (
    <div
      id={id}
      className="absolute inset-x-0 top-full flex justify-between gap-4 px-2 pt-0.5 text-caption leading-[1.4] text-black50"
    >
      <span className="text-error" role="alert">
        {error}
      </span>
      <span className={cx(count > max && "text-error")} aria-live="polite">
        {count} / {max}
      </span>
    </div>
  );
};
