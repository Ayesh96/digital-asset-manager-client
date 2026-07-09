import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

type ActiveFiltersProps = {
  filters: Record<string, any>;
  onFilterChange: (filterName: string, value: any) => void;
};

export function ActiveFilters({ filters, onFilterChange }: ActiveFiltersProps) {
  const activeFilters = Object.entries(filters).filter(([, value]) => {
    if (Array.isArray(value)) return value.length > 0;
    return !!value;
  });

  if (activeFilters.length === 0) {
    return null;
  }

  const removeFilter = (filterName: string) => {
    if (Array.isArray(filters[filterName])) {
      onFilterChange(filterName, []);
    } else {
      onFilterChange(filterName, "");
    }
  };

  return (
    <div className="mb-6 flex items-center flex-wrap gap-3">
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Active Filters</span>
      {activeFilters.map(([key, value]) => (
        <Badge key={key} variant="secondary" className="flex items-center gap-2 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-800/50 text-foreground transition-all hover:border-primary/30 group">
          <span className="text-[10px] uppercase font-bold text-muted-foreground">{`${key}:`}</span>
          <span className="text-xs font-bold truncate max-w-[150px]">{value}</span>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => removeFilter(key)}
            className="h-4 w-4 p-0 rounded-full hover:bg-rose-500 hover:text-white transition-colors ml-1"
          >
            <X className="h-2.5 w-2.5" />
          </Button>
        </Badge>
      ))}
    </div>
  );
}
