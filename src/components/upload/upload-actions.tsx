import { Button } from "@/components/ui/button";
import { Upload, X } from "lucide-react";
import { useLocation } from "wouter";

type UploadActionsProps = {
  isPending: boolean;
};

export function UploadActions({ isPending }: UploadActionsProps) {
  const [, setLocation] = useLocation();

  return (
    <div className="flex items-center justify-end gap-3">
      <Button
        type="button"
        variant="ghost"
        onClick={() => setLocation("/")}
        className="h-12 px-6 rounded-lg font-semibold text-muted-foreground hover:text-foreground"
      >
        <X className="mr-2 h-4 w-4" />
        Cancel
      </Button>
      <Button
        type="submit"
        disabled={isPending}
        className="h-12 px-8 rounded-lg bg-primary font-bold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
      >
        {isPending ? (
          <>
            <Upload className="mr-2 h-4 w-4 animate-spin" />
            Creating Asset...
          </>
        ) : (
          <>
            <Upload className="mr-2 h-4 w-4" />
              Add to Workflow
          </>
        )}
      </Button>
    </div>
  );
}
