import { Input } from "@/components/ui/input";
import { PlatformSelect } from "@/components/ui/platform-select";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { TagInput } from "@/components/ui/tag-input";
import { ColorPicker } from "@/components/ui/color-picker";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import type { User } from "@shared/schema";

type AssetMetadataFormProps = {
  formData: {
    title: string;
    description: string;
    dueDate: string;
    status: string;
    priority: string;
  };
  tags: string[];
  colors: string[];
  platforms: string[];
  orientation: string;
  campaign: string;
  users: User[];
  onInputChange: (field: string, value: string) => void;
  onMetadataChange: (field: string, value: any) => void;
  showBasicInfo?: boolean;
  showTags?: boolean;
  showAdvancedMetadata?: boolean;
};

const PLATFORM_OPTIONS = [
  { label: "Instagram", value: "instagram" },
  { label: "Facebook", value: "facebook" },
  { label: "Twitter / X", value: "twitter" },
  { label: "LinkedIn", value: "linkedin" },
  { label: "TikTok", value: "tiktok" },
  { label: "YouTube", value: "youtube" },
  { label: "Pinterest", value: "pinterest" },
  { label: "Snapchat", value: "snapchat" },
  { label: "Website", value: "website" },
  { label: "Other", value: "other" },
];

import { Link } from "wouter";
import { useSubscription } from "@/hooks/use-subscription";
import { Lock } from "lucide-react";
export function AssetMetadataForm({
  formData,
  tags,
  colors,
  platforms,
  orientation,
  campaign,
  users,
  onInputChange,
  onMetadataChange,
  showBasicInfo = true,
  showTags = true,
  showAdvancedMetadata = true,
}: AssetMetadataFormProps) {
  const { hasFeature } = useSubscription();
  const canUseAdvancedMetadata = hasFeature('advancedMetadata');

  return (
    <>
      {showBasicInfo && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="title" className="text-[10px] font-bold uppercase text-muted-foreground/60 tracking-widest px-1">Title *</Label>
              <Input
                id="title"
                placeholder="Enter asset title"
                value={formData.title}
                onChange={(e) => onInputChange("title", e.target.value)}
                required
                className="mt-2 rounded-xl border-slate-200 dark:border-slate-800"
              />
            </div>
          </div>

          <div className="mt-4">
            <Label htmlFor="description" className="text-[10px] font-bold uppercase text-muted-foreground/60 tracking-widest px-1">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the asset and its purpose..."
              value={formData.description}
              onChange={(e) => onInputChange("description", e.target.value)}
              rows={3}
              className="mt-2 rounded-xl border-slate-200 dark:border-slate-800"
            />
          </div>
        </>
      )}

      {showTags && (
        <div className="space-y-2 mt-6">
          <Label htmlFor="tags" className="text-[10px] font-bold uppercase text-muted-foreground/60 tracking-widest px-1">Content Tags</Label>
          <TagInput
            id="tags"
            tags={tags}
            setTags={(newTags) => onMetadataChange('tags', newTags)}
            className="mt-2 border-slate-200 dark:border-slate-800"
          />
          <p className="text-[11px] text-muted-foreground font-medium px-1">
            Press Enter or comma to add tags. These help in searching and filtering.
          </p>
        </div>
      )}

      {showAdvancedMetadata && (
        <div className="relative mt-4">
          {!canUseAdvancedMetadata && (
            <div className="absolute inset-x-[-20px] inset-y-[-20px] z-10 bg-background/60 backdrop-blur-[2px] flex items-center justify-center rounded-lg border border-dashed">
              <div className="text-center p-8 bg-card shadow-2xl border rounded-lg max-w-sm">
                <div className="flex justify-center mb-4">
                  <div className="p-3 bg-warning/10 rounded-full">
                    <Lock className="h-5 w-5 text-warning" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-foreground tracking-tight">Advanced Metadata</h3>
                <p className="text-xs text-muted-foreground font-medium mb-6 leading-relaxed">Upgrade to Pro to unlock brand colors, platform tracking, and automated orientation tagging.</p>
                <Link href="/billing">
                  <Button size="sm" className="h-10 px-6 rounded-lg font-bold bg-primary">
                    Unlock Pro Features
                  </Button>
                </Link>
              </div>
            </div>
          )}

          <div className={cn("space-y-6 pt-2", !canUseAdvancedMetadata && "opacity-50 pointer-events-none")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="colors" className="text-[10px] font-bold uppercase text-muted-foreground/60 tracking-widest px-1">Brand Colors</Label>
                <div className="mt-2">
                  <ColorPicker
                    colors={colors}
                    onChange={(newColors) => onMetadataChange('colors', newColors)}
                    disabled={!canUseAdvancedMetadata}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="platforms" className="text-[10px] font-bold uppercase text-muted-foreground/60 tracking-widest px-1">Platforms</Label>
                <div className="mt-2">
                  <PlatformSelect
                    options={PLATFORM_OPTIONS}
                    selected={platforms}
                    onChange={(newPlatforms) => onMetadataChange('platforms', newPlatforms)}
                    disabled={!canUseAdvancedMetadata}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="orientation" className="text-[10px] font-bold uppercase text-muted-foreground/60 tracking-widest px-1">Orientation</Label>
                <Select
                  value={orientation}
                  onValueChange={(value) => onMetadataChange("orientation", value)}
                  disabled={!canUseAdvancedMetadata}
                >
                  <SelectTrigger className="mt-2 rounded-xl border-slate-200 dark:border-slate-800">
                    <SelectValue placeholder="Select orientation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="landscape">Landscape</SelectItem>
                    <SelectItem value="portrait">Portrait</SelectItem>
                    <SelectItem value="square">Square</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="campaign" className="text-[10px] font-bold uppercase text-muted-foreground/60 tracking-widest px-1">Campaign Name</Label>
                <Input
                  id="campaign"
                  placeholder="e.g. Q1 Summer Launch"
                  value={campaign}
                  onChange={(e) => onMetadataChange("campaign", e.target.value)}
                  className="mt-2 rounded-xl border-slate-200 dark:border-slate-800"
                  disabled={!canUseAdvancedMetadata}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
