import { Button } from "@/components/ui/Button";

type Props = {
  /** 何を編集するか（アクセシブルネームに使用。例: "タイトル"） */
  target: string;
  isEditing: boolean;
  canSave: boolean;
  isPending: boolean;
  onEdit: () => void;
  onCancel: () => void;
};

/** 表示時は Edit、編集時は Cancel / Save を表示するボタン群 */
export const EditActions = ({ target, isEditing, canSave, isPending, onEdit, onCancel }: Props) =>
  isEditing ? (
    <div className="flex gap-2.5">
      <Button
        icon="cancel"
        label="Cancel"
        variant="normal"
        size="compact"
        aria-label={`${target}の編集をキャンセル`}
        disabled={isPending}
        onClick={onCancel}
      />
      <Button
        type="submit"
        icon="save"
        label="Save"
        size="compact"
        aria-label={`${target}を保存`}
        disabled={!canSave}
      />
    </div>
  ) : (
    <Button icon="edit" label="Edit" aria-label={`${target}を編集`} onClick={onEdit} />
  );
