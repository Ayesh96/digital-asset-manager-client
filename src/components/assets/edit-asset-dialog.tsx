import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AssetMetadataForm } from "@/components/upload/asset-metadata-form";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { FileText, Settings, Layers, Edit } from "lucide-react";
import type { Asset, AssetVersion } from "@shared/schema";

interface EditAssetDialogProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset;
  currentVersion?: AssetVersion;
}

export function EditAssetDialog({
  isOpen,
  onClose,
  asset,
  currentVersion,
}: EditAssetDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    title: asset.title || "",
    description: asset.description || "",
    dueDate: asset.dueDate || "",
    status: asset.workflowStatus || "in-progress",
    priority: asset.priority || "medium",
  });

  const [metadata, setMetadata] = useState({
    tags: currentVersion?.metadata?.tags || [],
    colors: currentVersion?.metadata?.colors || [],
    platforms: currentVersion?.metadata?.platforms || [],
    orientation: currentVersion?.metadata?.orientation || "",
    campaign: currentVersion?.metadata?.campaign || "",
  });

  useEffect(() => {
    if (isOpen) {
      setFormData({
        title: asset.title || "",
        description: asset.description || "",
        dueDate: asset.dueDate || "",
        status: asset.workflowStatus || "in-progress",
        priority: asset.priority || "medium",
      });
      setMetadata({
        tags: currentVersion?.metadata?.tags || [],
        colors: currentVersion?.metadata?.colors || [],
        platforms: currentVersion?.metadata?.platforms || [],
        orientation: currentVersion?.metadata?.orientation || "",
        campaign: currentVersion?.metadata?.campaign || "",
      });
    }
  }, [isOpen, asset, currentVersion]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleMetadataChange = (field: string, value: any) => {
    setMetadata((prev) => ({ ...prev, [field]: value }));
  };

  const updateMutation = useMutation({
    mutationFn: async () => {
      // 1. Update Asset (title, description)
      const assetUpdate = await api.updateAsset(asset.id, {
        title: formData.title,
        description: formData.description,
      });

      // 2. Update AssetVersion Metadata if version exists
      if (currentVersion?.id) {
        await api.updateAssetVersion(currentVersion.id, {
          metadata: {
            ...currentVersion.metadata,
            tags: metadata.tags,
            colors: metadata.colors,
            platforms: metadata.platforms,
            orientation: metadata.orientation,
            campaign: metadata.campaign,
          },
        });
      }
      return assetUpdate;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Asset details updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/assets", asset.id] });
      queryClient.invalidateQueries({ queryKey: ["/assets"] });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full sm:w-full sm:max-w-[700px] p-0 overflow-hidden bg-card backdrop-blur-xl group !bottom-0 !top-[auto] !translate-y-0 !rounded-b-none !rounded-t-[2rem] sm:!bottom-[auto] sm:!top-[50%] sm:!-translate-y-1/2 sm:!rounded-[2.5rem] !mb-0 border-x-0 border-b-0 sm:border border-slate-200 dark:border-slate-800 max-h-[90dvh] sm:max-h-[85vh] !data-[state=open]:slide-in-from-bottom-full sm:!data-[state=open]:slide-in-from-top-[48%] shadow-2xl">

        {/* Mobile Grab Handle */}
        <div className="w-full flex justify-center pt-3 pb-1 sm:hidden absolute top-0 left-0 z-50">
          <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full" />
        </div>

        {/* DESIGNER FILLER BACKGROUND */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0">
          <div className="absolute -left-20 -top-20 w-80 h-80 bg-indigo-500/20 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
          <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
            <svg width="100%" height="100%"><defs><pattern id="edit-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#edit-grid)" /></svg>
          </div>
          <div className="absolute -right-4 top-20 flex flex-col items-center gap-12 text-indigo-500 opacity-30">
            <Edit className="w-24 h-24 -rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
            <Settings className="w-16 h-16 rotate-12 group-hover:-translate-y-4 group-hover:rotate-12 transition-all duration-1000 delay-75" />
          </div>
        </div>

        {/* SECURE CONTENT LAYER */}
        <div className="relative z-10 w-full h-full flex flex-col">
          <DialogHeader className="px-5 sm:px-8 pt-8 sm:pt-8 pb-4 text-left">
            <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground">
              Edit Asset Details
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
              Update the asset information and metadata.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="px-5 sm:px-8 pb-8 space-y-6 max-h-[75dvh] sm:max-h-[70vh] overflow-y-auto">
            <AssetMetadataForm
              formData={formData}
              tags={metadata.tags}
              colors={metadata.colors}
              platforms={metadata.platforms}
              orientation={metadata.orientation}
              campaign={metadata.campaign}
              users={[]}
              onInputChange={handleInputChange}
              onMetadataChange={handleMetadataChange}
              showBasicInfo={true}
              showTags={true}
              showAdvancedMetadata={true}
            />

            <DialogFooter className="pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={updateMutation.isPending}
                className="h-12 rounded-2xl font-semibold px-6"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateMutation.isPending || !formData.title}
                className="h-12 rounded-2xl font-semibold px-8 bg-primary shadow-xl shadow-primary/20"
              >
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
