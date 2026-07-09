import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { TagInput } from "@/components/ui/tag-input";
import { ColorPicker } from "@/components/ui/color-picker";
import { PlatformSelect } from "@/components/ui/platform-select";
import { Search, X } from "lucide-react";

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

type AdvancedSearchProps = {
  filters: Record<string, any>;
  onFilterChange: (filterName: string, value: any) => void;
};

export function AdvancedSearch({
  filters: parentFilters,
  onFilterChange,
}: AdvancedSearchProps) {
  const [filters, setFilters] = useState(parentFilters);

  useEffect(() => {
    setFilters(parentFilters);
  }, [parentFilters]);

  const handleInputChange = (name: string, value: any) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleApply = () => {
    Object.keys(filters).forEach(key => {
        onFilterChange(key, filters[key]);
    });
  };

  const handleClear = () => {
    const clearedFilters = {
      search: "",
      workflowStatus: "",
      type: "",
      tags: "",
      colors: "",
      platforms: "",
      orientation: "",
      campaign: "",
    };
    setFilters(clearedFilters);
    Object.keys(clearedFilters).forEach(key => {
        onFilterChange(key, clearedFilters[key]);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Prevent default form submission behavior
      handleApply();
    }
  };

  return (
    <Accordion type="single" collapsible className="mb-6">
      <AccordionItem value="advanced-search">
        <AccordionTrigger>
          <h3 className="font-semibold">Advanced Search & Filters</h3>
        </AccordionTrigger>
        <AccordionContent>
          <div className="p-6 border border-slate-200 dark:border-slate-800 rounded-[2rem] bg-white dark:bg-card shadow-inner">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" onKeyDown={handleKeyDown}>
              {/* Keyword Search */}
              <div className="space-y-2">
                <label>Keyword</label>
                <Input
                  placeholder="Search by title..."
                  value={filters.search}
                  onChange={(e) => handleInputChange("search", e.target.value)}
                />
              </div>

              {/* Status */}
              <div className="space-y-2">
                <label>Status</label>
                <Select
                  value={filters.workflowStatus || "all"}
                  onValueChange={(value) => {
                    const newValue = value === "all" ? "" : value;
                    handleInputChange("workflowStatus", newValue);
                    onFilterChange("workflowStatus", newValue);
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="All Statuses" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="pending-review">Pending Review</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="changes-requested">Changes Requested</SelectItem>
                    <SelectItem value="in-revision">In Revision</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Type */}
              <div className="space-y-2">
                <label>Type</label>
                <Select
                  value={filters.type || "all"}
                  onValueChange={(value) => {
                    const newValue = value === "all" ? "" : value;
                    handleInputChange("type", newValue);
                    onFilterChange("type", newValue);
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="All Types" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="file">Files</SelectItem>
                    <SelectItem value="link">Links</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <label>Tag</label>
                <Input
                  placeholder="Enter a tag..."
                  value={filters.tags}
                  onChange={(e) => handleInputChange("tags", e.target.value)}
                />
              </div>

              {/* Colors */}
              <div className="space-y-2">
                <label>Color</label>
                <ColorPicker
                  colors={filters.colors ? filters.colors.split(',').filter(Boolean) : []}
                  onChange={(newColors) => {
                    const value = newColors.join(',');
                    handleInputChange("colors", value);
                    onFilterChange("colors", value);
                  }}
                />
              </div>

              {/* Platforms */}
              <div className="space-y-2">
                <label>Platform</label>
                <PlatformSelect
                  options={PLATFORM_OPTIONS}
                  selected={filters.platforms ? filters.platforms.split(',').filter(Boolean) : []}
                  onChange={(newPlatforms) => {
                    const value = newPlatforms.join(',');
                    handleInputChange("platforms", value);
                    onFilterChange("platforms", value);
                  }}
                />
              </div>

              {/* Orientation */}
              <div className="space-y-2">
                <label>Orientation</label>
                <Select
                  value={filters.orientation || "all"}
                  onValueChange={(value) => {
                    const newValue = value === "all" ? "" : value;
                    handleInputChange("orientation", newValue);
                    onFilterChange("orientation", newValue);
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Any Orientation" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Orientation</SelectItem>
                    <SelectItem value="landscape">Landscape</SelectItem>
                    <SelectItem value="portrait">Portrait</SelectItem>
                    <SelectItem value="square">Square</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Campaign */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-muted-foreground/60 tracking-widest">Campaign</label>
                <Input
                  placeholder="Campaign name..."
                  value={filters.campaign}
                  onChange={(e) => handleInputChange("campaign", e.target.value)}
                  className="rounded-xl border-slate-200 dark:border-slate-800"
                />
              </div>
            </div>
            <div className="mt-8 flex justify-end gap-3">
              <Button variant="outline" onClick={handleClear} className="rounded-xl h-10 px-6 font-bold hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4 mr-2" />Clear</Button>
              <Button onClick={handleApply} className="rounded-xl h-10 px-6 font-bold bg-primary shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"><Search className="h-4 w-4 mr-2" />Apply Filters</Button>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
