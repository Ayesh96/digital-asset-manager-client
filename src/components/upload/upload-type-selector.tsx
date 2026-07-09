import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { FileUp, Link2 } from "lucide-react";

type UploadTypeSelectorProps = {
  uploadType: "file" | "link";
  onUploadTypeChange: (value: "file" | "link") => void;
};

export function UploadTypeSelector({
  uploadType,
  onUploadTypeChange,
}: UploadTypeSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-bold text-muted-foreground/60 ">
          Upload Source
        </Label>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <button
          type="button"
          onClick={() => onUploadTypeChange("file")}
          className={cn(
            "group relative flex flex-col items-center gap-3 p-6 rounded-[1.5rem] border-2 transition-all text-left overflow-hidden bg-card",
            uploadType === "file"
              ? "border-primary shadow-lg shadow-primary/10"
              : "border-slate-200 dark:border-slate-800 hover:border-primary/20 hover:bg-muted/40"
          )}
        >
          {uploadType === "file" && <div className="absolute inset-0 bg-primary/5 pointer-events-none" />}
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center",
            uploadType === "file" ? "bg-primary text-white" : "bg-muted text-muted-foreground"
          )}>
            <FileUp className="w-5 h-5" />
          </div>
          <div className="text-center">
            <p className={cn("text-sm font-bold relative z-10", uploadType === "file" ? "text-primary" : "text-foreground")}>Local File</p>
            <p className="text-sm text-muted-foreground font-medium relative z-10">Images, Videos, Docs</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onUploadTypeChange("link")}
          className={cn(
            "hidden group relative flex-col items-center gap-3 p-6 rounded-[1.5rem] border-2 transition-all text-left overflow-hidden bg-card",
            uploadType === "link"
              ? "border-primary shadow-lg shadow-primary/10"
              : "border-slate-200 dark:border-slate-800 hover:border-primary/20 hover:bg-muted/40"
          )}
        >
          {uploadType === "link" && <div className="absolute inset-0 bg-primary/5 pointer-events-none" />}
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center",
            uploadType === "link" ? "bg-primary text-white" : "bg-muted text-muted-foreground"
          )}>
            <Link2 className="w-5 h-5" />
          </div>
          <div className="text-center">
            <p className={cn("text-sm font-bold relative z-10", uploadType === "link" ? "text-primary" : "text-foreground")}>Magic Link</p>
            <p className="text-sm text-muted-foreground font-medium relative z-10">External URL or Embed</p>
          </div>
        </button>
      </div>
    </div>
  );
}
