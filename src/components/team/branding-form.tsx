import { useState, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Team } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { Upload, Image as ImageIcon, X, Palette } from "lucide-react";

const brandingSchema = z.object({
  primaryColor: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid hex color").optional().or(z.literal("")),
});

type BrandingFormProps = {
  teamId: string;
  initialValues?: (Team["brandingConfig"] & { logoUrl?: string }) | null;
  onChange?: (values: any) => void;
  onLogoChange?: (preview: string | null) => void;
};

export function BrandingForm({ teamId, initialValues, onChange, onLogoChange }: BrandingFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const baseURL = import.meta.env.VITE_ASSET_URL || "";
  const [logoPreview, setLogoPreview] = useState<string | null>(() => {
    const url = initialValues?.logoUrl;
    if (!url) return null;
    return url.startsWith("http") ? url : baseURL + url;
  });

  const form = useForm<z.infer<typeof brandingSchema>>({
    resolver: zodResolver(brandingSchema),
    defaultValues: {
      primaryColor: initialValues?.primaryColor || "#3b82f6",
    },
  });

  const watchedValues = useWatch({ control: form.control });
 
  // Sync changes to parent for live preview, only when values actually change
  useEffect(() => {
    const timer = setTimeout(() => {
      onChange?.(watchedValues);
    }, 100);
    return () => clearTimeout(timer);
  }, [JSON.stringify(watchedValues), onChange]);

  useEffect(() => {
    onLogoChange?.(logoPreview);
  }, [logoPreview, onLogoChange]);

  const presets = [
    "#3b82f6", // Blue
    "#6366f1", // Indigo
    "#ec4899", // Pink
    "#f59e0b", // Amber
    "#10b981", // Emerald
    "#0f172a", // Slate
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({ title: "File too large", description: "Logo must be under 2MB", variant: "destructive" });
        return;
      }
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof brandingSchema>) => {
      const formData = new FormData();
      formData.append("brandingConfig", JSON.stringify(values));
      if (logoFile) {
        formData.append("logo", logoFile);
      }

      const response = await apiRequest("PATCH", `/teams/${teamId}/branding`, formData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team", teamId] });
      toast({ title: "Success", description: "Branding updated successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((v) => mutation.mutate(v), (errors) => {
        toast({ title: "Validation Error", description: "Please check the form for errors.", variant: "destructive" });
        console.error("Form errors:", errors);
      })} className="space-y-8">
        <div className="space-y-4">
          <FormLabel className="text-sm font-bold text-slate-400  flex items-center gap-2">
            <Upload className="w-3 h-3" /> Brand Logo
          </FormLabel>

          <div className="flex items-start gap-6">
            <div className="relative group">
              <div className="w-24 h-24 rounded-[2rem] bg-slate-50 dark:bg-slate-800/50 border-2 border-dashed border-slate-100 dark:border-slate-800 flex items-center justify-center overflow-hidden transition-all group-hover:border-primary/20">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo Preview" className="w-full h-full object-cover" />
                ) : (
                    <ImageIcon className="w-8 h-8 text-slate-200 dark:text-slate-700" />
                )}
              </div>
              <label className="absolute inset-0 cursor-pointer">
                <input type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
              </label>
              {logoFile && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLogoFile(null);
                    const url = initialValues?.logoUrl;
                    if (!url) {
                      setLogoPreview(null);
                    } else if (url.startsWith('http')) {
                      setLogoPreview(url);
                    } else {
                      setLogoPreview(baseURL + url);
                    }
                  }}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-background rounded-full shadow-md border border-slate-100 dark:border-slate-800 flex items-center justify-center hover:bg-rose-500/10 hover:text-rose-500 transition-all z-10"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        <FormField
          control={form.control}
          name="primaryColor"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-bold text-slate-400  flex items-center gap-2">
                <Palette className="w-3 h-3" /> Primary Brand Color
              </FormLabel>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <FormControl>
                    <div className="relative w-14 h-14 rounded-[1.5rem] overflow-hidden border-2 border-slate-100 dark:border-slate-800 shrink-0 shadow-sm transition-transform hover:scale-105 active:scale-95 group">
                      <Input
                        type="color"
                        className="absolute inset-[-20px] w-[200%] h-[200%] cursor-crosshair border-none outline-none p-0"
                        {...field}
                      />
                      <div className="absolute inset-0 pointer-events-none border-2 border-white/20 rounded-[1.4rem]" />
                    </div>
                  </FormControl>
                  <div className="flex-1 space-y-1.5">
                    <Input
                      placeholder="#3b82f6"
                      {...field}
                      className="h-10 rounded-xl border-slate-100 dark:border-slate-800 uppercase font-mono text-[11px] font-semibold tracking-widest bg-slate-50/50 dark:bg-slate-900/50"
                    />
                    <FormDescription className="text-sm text-slate-400 dark:text-slate-500 font-medium leading-none">Global accent color for portals</FormDescription>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {presets.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={cn(
                        "w-8 h-8 rounded-full border-2 transition-all hover:scale-110 active:scale-90",
                        field.value === color ? "border-slate-300 scale-110" : "border-white shadow-sm"
                      )}
                      style={{ backgroundColor: color }}
                      onClick={() => form.setValue("primaryColor", color)}
                    />
                  ))}
                </div>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />


        <Button
          type="submit"
          disabled={mutation.isPending}
          className="w-full h-12 rounded-2xl bg-primary font-bold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          {mutation.isPending ? "Saving configuration..." : "Save Branding Settings"}
        </Button>
      </form>
    </Form>
  );
}
