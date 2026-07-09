import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link as LinkIcon } from "lucide-react";

type LinkUploadProps = {
  url: string;
  onUrlChange: (value: string) => void;
};

export function LinkUpload({ url, onUrlChange }: LinkUploadProps) {
  return (
    <div>
      <Label htmlFor="asset-url" className="text-[10px] font-bold uppercase text-muted-foreground/60 tracking-widest px-1">Asset URL</Label>
      <div className="relative mt-2">
        <LinkIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
        <Input
          id="asset-url"
          type="url"
          placeholder="https://example.com/asset"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          className="pl-11 h-12 rounded-xl border-slate-200 dark:border-slate-800 bg-background/50 focus:bg-background transition-all"
          required
        />
      </div>
    </div>
  );
}
