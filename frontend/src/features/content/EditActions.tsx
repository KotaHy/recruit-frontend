import { Button } from "@/components/ui/Button";

type Props = {
  isEditing: boolean;
  canSave: boolean;
  isPending: boolean;
  onEdit: () => void;
  onCancel: () => void;
};

/** 表示時は Edit、編集時は Cancel / Save を表示するボタン群 */
export const EditActions = ({ isEditing, canSave, isPending, onEdit, onCancel }: Props) =>
  isEditing ? (
    <div className="flex gap-2.5">
      <Button
        icon="cancel"
        label="Cancel"
        variant="normal"
        size="compact"
        disabled={isPending}
        onClick={onCancel}
      />
      <Button
        type="submit"
        icon="save"
        label="Save"
        size="compact"
        disabled={!canSave}
      />
    </div>
  ) : (
    <Button icon="edit" label="Edit" onClick={onEdit} />
  );
