import { useState } from "react";
import { X, Plus, Paintbrush } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface ColorPickerProps {
  colors: string[];
  onChange: (colors: string[]) => void;
  disabled?: boolean;
}

const PRESET_COLORS = [
  "#000000", "#FFFFFF", "#F87171", "#FB923C", 
  "#FACC15", "#4ADE80", "#2DD4BF", "#60A5FA", 
  "#818CF8", "#A78BFA", "#F472B6", "#FB7185"
];

export function ColorPicker({ colors, onChange, disabled }: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customColor, setCustomColor] = useState("#000000");

  const handleAddColor = (color: string) => {
    if (!colors.includes(color)) {
      onChange([...colors, color]);
    }
  };

  const handleRemoveColor = (colorToRemove: string) => {
    onChange(colors.filter((c) => c !== colorToRemove));
  };

  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((color) => (
        <div
          key={color}
          className="flex items-center gap-1.5 pl-1.5 pr-2 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-card shadow-sm"
        >
          <div 
            className="w-4 h-4 rounded-full border border-slate-100" 
            style={{ backgroundColor: color }}
          />
          <span className="text-xs font-mono font-medium text-slate-600 uppercase">
            {color}
          </span>
          <button
            onClick={() => handleRemoveColor(color)}
            className="ml-1 text-slate-400 hover:text-slate-600 outline-none"
            disabled={disabled}
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-8 rounded-full border-dashed border-slate-300 text-slate-500 hover:text-primary hover:border-primary/50 hover:bg-primary/5"
            disabled={disabled}
          >
            <Plus className="w-3 h-3 mr-1" />
            Add Color
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-3 rounded-xl shadow-xl border-slate-100" align="start">
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 block">Presets</label>
              <div className="grid grid-cols-6 gap-2">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    className="w-6 h-6 rounded-full border border-slate-200 hover:scale-110 transition-transform focus:outline-none focus:ring-2 focus:ring-primary/20"
                    style={{ backgroundColor: color }}
                    onClick={() => handleAddColor(color)}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
               <label className="text-xs font-bold text-slate-500 block">Custom</label>
               <div className="flex gap-2">
                 <div className="relative flex-1">
                   <div 
                     className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border border-slate-200"
                     style={{ backgroundColor: customColor }}
                   />
                   <Input 
                     value={customColor}
                     onChange={(e) => setCustomColor(e.target.value)}
                     className="pl-8 h-9 font-mono text-xs uppercase"
                     placeholder="#000000"
                   />
                 </div>
                 <div className="relative w-9 h-9 overflow-hidden rounded-md border border-slate-200 hover:border-primary/50 transition-colors">
                   <input
                     type="color"
                     value={customColor}
                     onChange={(e) => {
                       setCustomColor(e.target.value);
                       // Optional: auto-add on change? No, better to let user verify.
                     }}
                     className="absolute -top-2 -left-2 w-[200%] h-[200%] cursor-pointer p-0 border-0"
                   />
                   <Paintbrush className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                 </div>
                 <Button 
                   size="sm" 
                   className="h-9 w-9 px-0"
                   onClick={() => handleAddColor(customColor)}
                 >
                   <Plus className="w-4 h-4" />
                 </Button>
               </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
