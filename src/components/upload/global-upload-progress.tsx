import { useEffect } from "react";
import { X, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useUploadStore } from "@/hooks/use-upload-store";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export function GlobalUploadProgress() {
  const { tasks, removeTask, clearCompleted } = useUploadStore();
  const taskList = Object.values(tasks);

  const allCompleted = taskList.every(
    (t) => t.status === "success" || t.status === "error"
  );

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!allCompleted && taskList.length > 0) {
        e.preventDefault();
        e.returnValue = "Uploads are still in progress. Are you sure you want to leave?";
        return e.returnValue;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [allCompleted, taskList.length]);

  if (taskList.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 w-80 bg-card/95 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl p-5 z-50 flex flex-col gap-3 backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
        <h4 className="text-sm font-bold text-foreground">
          Uploads ({taskList.length})
        </h4>
        {allCompleted && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearCompleted}
            className="h-6 text-xs text-muted-foreground hover:text-foreground px-2"
          >
            Clear All
          </Button>
        )}
      </div>

      <div className="max-h-64 overflow-y-auto flex flex-col gap-3 pr-1">
        {taskList.map((task) => (
          <div key={task.id} className="flex flex-col gap-1.5 py-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground/80 truncate w-48 tracking-tight">
                {task.fileName}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {task.status === "uploading" && (
                  <span className="text-[10px] font-semibold text-primary">
                    {task.progress}%
                  </span>
                )}
                {task.status === "processing" && (
                  <span className="text-[10px] font-semibold text-amber-500">
                    Processing
                  </span>
                )}
                {(task.status === "pending" || task.status === "processing") && (
                  <Loader2 className="w-3 h-3 text-slate-400 animate-spin" />
                )}
                {task.status === "success" && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                )}
                {task.status === "error" && (
                  <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                )}
                {(task.status === "success" || task.status === "error") && (
                  <button
                    onClick={() => removeTask(task.id)}
                    className="text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            
            {(task.status === "uploading" || task.status === "pending" || task.status === "processing") && (
              <Progress value={task.progress} className="h-1.5" />
            )}
            
            {task.status === "error" && (
              <span className="text-[10px] text-red-500 truncate w-full" title={task.errorMessage}>
                {task.errorMessage || "Upload failed"}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
