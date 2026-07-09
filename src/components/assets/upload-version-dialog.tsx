import { FileUpload } from "@/components/assets/file-upload";
import { ShareDialog } from "@/components/share/share-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AssetMetadataForm } from "@/components/upload/asset-metadata-form";
import { API_ASSET_VERSIONS_UPLOAD, API_ASSETS } from "@/globals/constants/endpoints";
import { useSubscription } from "@/hooks/use-subscription";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CloudUpload, FileText, Share2, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useUploadStore } from "@/hooks/use-upload-store";
import { uploadWithProgress } from "@/lib/uploadQuery";

interface UploadVersionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  assetId: string;
  currentVersionId?: string;
  currentVersionNumber: number;
  users?: User[];
}

export function UploadVersionDialog({
  isOpen,
  onClose,
  assetId,
  currentVersionId,
  currentVersionNumber,
}: UploadVersionDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [uploadType, setUploadType] = useState<'file' | 'link'>('file');
  const [changes, setChanges] = useState('');
  const [version, setVersion] = useState((currentVersionNumber + 1).toString());
  const [metadata, setMetadata] = useState({
    title: "", // Not used but needed for form compatibility
    description: "", // Not used but needed for form compatibility
    dueDate: "",
    status: "in-progress",
    priority: "medium",
    tags: [] as string[],
    colors: [] as string[],
    platforms: [] as string[],
    orientation: '',
    campaign: '',
  });

  // Keep compatibility with AssetMetadataForm expectation
  const handleInputChange = (field: string, value: string) => {
    setMetadata(prev => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    setVersion((currentVersionNumber + 1).toString());
  }, [currentVersionNumber]);

  const { hasFeature } = useSubscription();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { addTask, updateProgress, updateStatus } = useUploadStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBackgroundUpload = async (formData: FormData, fileName: string, type: 'file' | 'link') => {
    const uploadId = Date.now().toString() + Math.random().toString(36).slice(2, 6);
    addTask({
      id: uploadId,
      fileName,
      type
    });

    try {
      await uploadWithProgress(API_ASSET_VERSIONS_UPLOAD(assetId), formData, (progress) => {
        updateProgress(uploadId, progress);
      });
      updateStatus(uploadId, "success");

      toast({
        title: 'Success',
        description: 'New asset version uploaded successfully!',
      });
      queryClient.invalidateQueries({ queryKey: [API_ASSETS, assetId] });
      queryClient.invalidateQueries({ queryKey: [API_ASSETS] });
    } catch (error: any) {
      updateStatus(uploadId, "error", error.message);
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('version', version);
    formData.append('type', uploadType);
    formData.append('changes', changes);

    if (uploadType === 'file' && file) {
      formData.append('file', file);
    } else if (uploadType === 'link' && url) {
      formData.append('url', url);
    } else {
      toast({
        title: 'Error',
        description: 'Please provide either a file or a URL.',
        variant: 'destructive',
      });
      return;
    }
    formData.append('metadata', JSON.stringify(metadata));

    setIsSubmitting(true);
    const fileName = uploadType === "file" && file ? file.name : `Version ${version}`;

    handleBackgroundUpload(formData, fileName, uploadType);

    // Close and reset immediately
    onClose();
    setFile(null);
    setUrl('');
    setUploadType('file');
    setChanges('');
    setVersion((currentVersionNumber + 1).toString());
    setIsSubmitting(false);
  };

  const handleMetadataChange = (field: string, value: any) => {
    setMetadata((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full sm:w-full sm:max-w-[600px] p-0 overflow-hidden bg-card backdrop-blur-xl group !bottom-0 !top-[auto] !translate-y-0 !rounded-b-none !rounded-t-[2rem] sm:!bottom-[auto] sm:!top-[50%] sm:!-translate-y-1/2 sm:!rounded-[2.5rem] !mb-0 border-x-0 border-b-0 sm:border border-slate-200 dark:border-slate-800 max-h-[90dvh] sm:max-h-[85vh] !data-[state=open]:slide-in-from-bottom-full sm:!data-[state=open]:slide-in-from-top-[48%] shadow-2xl">

        {/* Mobile Grab Handle */}
        <div className="w-full flex justify-center pt-3 pb-1 sm:hidden absolute top-0 left-0 z-50">
          <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full" />
        </div>

        {/* DESIGNER FILLER BACKGROUND */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0">
          <div className="absolute -left-20 -top-20 w-80 h-80 bg-blue-500/20 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
          <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
            <svg width="100%" height="100%"><defs><pattern id="version-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#version-grid)" /></svg>
          </div>
          <div className="absolute -right-4 top-20 flex flex-col items-center gap-12 text-blue-500 opacity-30">
            <CloudUpload className="w-24 h-24 -rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
            <FileText className="w-16 h-16 rotate-12 group-hover:-translate-y-4 group-hover:rotate-12 transition-all duration-1000 delay-75" />
          </div>
        </div>

        {/* SECURE CONTENT LAYER */}
        <div className="relative z-10 w-full h-full flex flex-col">
          <DialogHeader className="px-5 sm:px-8 pt-8 sm:pt-8 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground">Upload New Version</DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                  Upload a new file or provide a link for a new version of this asset.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 px-5 sm:px-8 pb-5 sm:pb-8 max-h-[75dvh] sm:max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="version" className="text-sm font-bold text-muted-foreground">Version</Label>
                <Input id="version" value={version} onChange={(e) => setVersion(e.target.value)} required className="h-12 rounded-2xl border-slate-200 dark:border-slate-800 focus:ring-primary/10 font-semibold" />
            </div>

            <div className="space-y-2">
                <Label className="text-sm font-bold text-muted-foreground">Type</Label>
              <Select value={uploadType} onValueChange={(value: 'file' | 'link') => setUploadType(value)}>
                  <SelectTrigger className="h-12 rounded-2xl border-slate-200 dark:border-slate-800"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent className="rounded-2xl border-slate-200 dark:border-slate-800">
                  <SelectItem value="file">File Upload</SelectItem>
                  <SelectItem value="link" className="hidden">Magic Link</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {uploadType === 'file' && (
            <div className="space-y-2">
                <Label className="text-sm font-bold text-muted-foreground">File</Label>
              <FileUpload
                files={file ? [file] : []}
                onFilesChange={(files) => setFile(files[0] || null)}
              />
            </div>
          )}

          {uploadType === 'link' && (
            <div className="space-y-2">
                <Label htmlFor="url" className="text-sm font-bold text-muted-foreground">URL</Label>
                <Input id="url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/asset.pdf" required className="h-12 rounded-2xl border-slate-200 dark:border-slate-800" />
            </div>
          )}

          <div className="space-y-2">
              <Label htmlFor="changes" className="text-sm font-bold text-muted-foreground">Changes in this version</Label>
              <Textarea id="changes" value={changes} onChange={(e) => setChanges(e.target.value)} placeholder="What's new in this version?" className="rounded-2xl border-slate-200 dark:border-slate-800 min-h-[100px]" />
          </div>

          {/* Metadata fields */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
            <AssetMetadataForm
              formData={metadata}
              tags={metadata.tags}
              colors={metadata.colors}
              platforms={metadata.platforms}
              orientation={metadata.orientation}
              campaign={metadata.campaign}
              users={[]}
              onInputChange={handleInputChange}
              onMetadataChange={handleMetadataChange}
              showBasicInfo={false}
            />
          </div>

          <DialogFooter className="pt-6">
            <Button type="submit" disabled={isSubmitting} className="w-full h-12 rounded-2xl font-semibold bg-primary shadow-xl shadow-primary/20 hover:opacity-90 transition-all">
              {isSubmitting ? 'Starting Upload...' : 'Publish New Version'}
            </Button>
          </DialogFooter>
        </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
