import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

interface PlatformSelectProps {
  options: { label: string; value: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
}

export function PlatformSelect({
  options,
  selected,
  onChange,
  disabled,
}: PlatformSelectProps) {
  const [open, setOpen] = useState(false);

  const handleSelect = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const handleRemove = (value: string) => {
    onChange(selected.filter((item) => item !== value));
  };

  return (
    <div className="flex flex-wrap gap-2">
      {selected.map((item) => {
        const option = options.find((o) => o.value === item);
        return (
          <Badge
            key={item}
            variant="secondary"
            className="rounded-full bg-background border border-slate-200 dark:border-slate-800 text-foreground font-medium pl-3 pr-1 py-1 flex items-center gap-1 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            {option?.label || item}
            <button
              onClick={() => handleRemove(item)}
              className="w-4 h-4 rounded-full hover:bg-slate-200 flex items-center justify-center ml-1 text-slate-400 hover:text-slate-600 transition-colors"
              disabled={disabled}
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        );
      })}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-7 rounded-full border-dashed border-slate-300 text-slate-500 hover:text-primary hover:border-primary/50 hover:bg-primary/5 text-xs font-medium"
            disabled={disabled}
          >
            <Plus className="w-3 h-3 mr-1" />
            Add Platform
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0 rounded-xl" align="start">
          <Command>
            <CommandInput placeholder="Search platform..." className="h-9" />
            <CommandList>
              <CommandEmpty>No platform found.</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => handleSelect(option.value)}
                    className="cursor-pointer"
                  >
                    <span className={cn(
                      "flex-1",
                      selected.includes(option.value) && "font-medium text-primary"
                    )}>
                      {option.label}
                    </span>
                    {selected.includes(option.value) && (
                      <Check className="ml-2 h-4 w-4 text-primary" />
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
