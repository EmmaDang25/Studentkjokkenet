import { Loader2Icon } from "lucide-react";
import { Button } from "../ui/button";

type StickySaveBarProps = {
  onCancel: () => void;
  saving: boolean;
  disabled: boolean;
};

export function StickySaveBar({
  onCancel,
  saving,
  disabled,
}: StickySaveBarProps) {
  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transform">
      <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white px-6 py-3 shadow-xl">
        <Button
          variant="outline"
          type="button"
          onClick={onCancel}
          disabled={saving}
        >
          Avbryt
        </Button>
        <Button disabled={disabled} type="submit">
          {saving ? (
            <div className="flex items-center gap-2">
              <Loader2Icon className="h-4 w-4 animate-spin" />
              <span>Lagrer...</span>
            </div>
          ) : (
            "Lagre"
          )}
        </Button>
      </div>
    </div>
  );
}
