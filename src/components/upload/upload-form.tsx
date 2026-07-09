import { useState, useEffect, useMemo } from "react";
import React from 'react';
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { FileUpload } from "@/components/assets/file-upload";
import { UploadTypeSelector } from "./upload-type-selector";
import { LinkUpload } from "./link-upload";
import { AssetMetadataForm } from "./asset-metadata-form";
import { UploadActions } from "./upload-actions";
import type { User } from "@shared/schema";
import { API_ASSET_UPLOAD, API_ASSETS, API_ANALYTICS_STATS, API_FOLDERS } from "@/globals/constants/endpoints";
import { useCurrentFolder } from "@/hooks/use-current-folder";
import { queryClient as globalQueryClient } from "@/lib/queryClient";
import { useUploadStore } from "@/hooks/use-upload-store";
import { uploadWithProgress } from "@/lib/uploadQuery";

import { Folder } from "@shared/schema";
import { FolderIcon, Info, Settings2, Share2, Upload as UploadIcon, FileText, Database, Tag, Palette, Layers } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAnalytics } from "@/hooks/use-analytics";

interface UploadFormProps {
  // folderId?: string | null; // Removed as it will be consumed from context
}

export function UploadForm() { // Removed folderId from props
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { currentFolderId, setCurrentFolderId } = useCurrentFolder();
  const { trackUpload } = useAnalytics();
  const { addTask, updateProgress, updateStatus } = useUploadStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [uploadType, setUploadType] = useState<"file" | "link">("file");
  const [files, setFiles] = useState<File[]>([]);
  const [metadata, setMetadata] = useState({
    tags: [] as string[],
    colors: [] as string[],
    platforms: [] as string[],
    orientation: '',
    campaign: '',
  });
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dueDate: "",
    status: "in-progress",
    priority: "medium",
    url: "", // for link uploads
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: api.getUsers,
  });

  // Check for folderId in URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const folderId = params.get("folderId");
    if (folderId) {
      setCurrentFolderId(folderId);
    }
  }, [setCurrentFolderId]);

  const { data: folders = [] } = useQuery<Folder[]>({
    queryKey: [API_FOLDERS, 'all'],
    queryFn: () => api.getFolders(undefined, true),
  });

  const organizedFolders = useMemo(() => {
    const folderMap = new Map<string, Folder & { children?: Folder[] }>();
    const rootFolders: (Folder & { children?: Folder[] })[] = [];

    // First pass: create map entries
    folders.forEach(f => folderMap.set(f.id, { ...f, children: [] }));

    // Second pass: build tree
    folders.forEach(f => {
      const folder = folderMap.get(f.id)!;
      if (f.parentId && folderMap.has(f.parentId)) {
        folderMap.get(f.parentId)!.children!.push(folder);
      } else {
        rootFolders.push(folder);
      }
    });

    return rootFolders;
  }, [folders]);

  const renderFolderOptions = (folders: (Folder & { children?: Folder[] })[], level = 0) => {
    return folders.map(folder => (
      <React.Fragment key={folder.id}>
        <SelectItem value={folder.id.toString()}>
          <div className="flex items-center gap-2">
            <span style={{ width: `${level * 16}px` }} />
            <FolderIcon className="w-4 h-4 text-primary/60" />
            {folder.name}
          </div>
        </SelectItem>
        {folder.children && folder.children.length > 0 && renderFolderOptions(folder.children, level + 1)}
      </React.Fragment>
    ));
  };


  const handleBackgroundUpload = async (data: FormData, fileName: string, type: 'file' | 'link') => {
    const uploadId = Date.now().toString() + Math.random().toString(36).slice(2, 6);
    addTask({
      id: uploadId,
      fileName,
      type
    });

    try {
      await uploadWithProgress(API_ASSET_UPLOAD, data, (progress) => {
        updateProgress(uploadId, progress);
      });
      updateStatus(uploadId, "success");

      toast({
        title: "Success",
        description: "Asset uploaded successfully!",
      });

      const file = files[0];
      if (file) {
        trackUpload(file.type, file.size);
      } else if (formData.url) {
        trackUpload('link', 0);
      }

      globalQueryClient.invalidateQueries({ queryKey: [API_ASSETS] });
      globalQueryClient.invalidateQueries({ queryKey: [API_ANALYTICS_STATS] });
    } catch (error: any) {
      updateStatus(uploadId, "error", error.message);
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title) {
      toast({
        title: "Error",
        description: "Please provide a title for the asset.",
        variant: "destructive",
      });
      return;
    }

    const data = new FormData();

    // Add form fields
    Object.entries(formData).forEach(([key, value]) => {
      if (value && value !== "none") {
        data.append(key, value);
      }
    });

    // Add currentFolderId if available from context
    if (currentFolderId) {
      data.append("folderId", currentFolderId);
    }

    // Prepare metadata payload
    const metadataPayload: any = { ...metadata };

    // Add file if it's a file upload
    if (uploadType === "file" && files[0]) {
      data.append("file", files[0]);
      metadataPayload.size = files[0].size;
      metadataPayload.type = files[0].type;
      metadataPayload.fileName = files[0].name;
    } else if (uploadType === "link" && formData.url) {
      data.append("url", formData.url);
    }

    // Append the stringified metadata object
    data.append('metadata', JSON.stringify(metadataPayload));

    setIsSubmitting(true);
    const fileName = uploadType === "file" && files[0] ? files[0].name : formData.title || "Link Asset";

    // Wait for upload to complete before navigating
    await handleBackgroundUpload(data, fileName, uploadType);

    setIsSubmitting(false);

    // Navigate after successful upload
    if (currentFolderId) {
      setLocation(`/folder/${currentFolderId}`);
    } else {
      setLocation("/");
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleMetadataChange = (field: string, value: any) => {
    setMetadata((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="w-full pb-24">
      <div className="flex flex-col gap-8">
        {/* ROW 1: UPLOAD & IDENTITY */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LEFT: UPLOAD SOURCE */}
          <Card className="group bg-card border-slate-200 dark:border-slate-800 shadow-sm rounded-[2rem] overflow-hidden flex flex-col h-full relative border">
            {/* DESIGNER FILLER (Background Layer) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full z-0">
              <div className="absolute -left-20 -top-20 w-80 h-80 bg-blue-500/20 dark:bg-blue-500/15 rounded-full blur-[80px] opacity-60 group-hover:opacity-100 transition-opacity duration-1000" />
              <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] dark:opacity-[0.06] [mask-image:linear-gradient(to_bottom,white,transparent)]">
                <svg width="100%" height="100%"><defs><pattern id="upload-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#upload-grid)" /></svg>
              </div>
              <div className="absolute -right-4 top-10 flex flex-col items-center gap-12 text-blue-500/20 dark:text-blue-400/20">
                <Share2 className="w-24 h-24 rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
                <UploadIcon className="w-16 h-16 -rotate-12 group-hover:-translate-y-4 group-hover:rotate-12 transition-all duration-1000 delay-75" />
              </div>
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Share2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-foreground tracking-tight">Upload Asset</CardTitle>
                    <CardDescription className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Step 1: Choose file</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 flex-1">
                <UploadTypeSelector
                  uploadType={uploadType}
                  onUploadTypeChange={setUploadType}
                />
                <div className="h-[320px] w-full relative">
                  {uploadType === "file" && (
                    <div className="absolute inset-0">
                      <FileUpload
                        files={files}
                        onFilesChange={setFiles}
                        maxSize={50 * 1024 * 1024}
                      />
                    </div>
                  )}
                  {uploadType === "link" && (
                    <div className="absolute inset-0">
                      <LinkUpload
                        url={formData.url}
                        onUrlChange={(value) => handleInputChange("url", value)}
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </div>
          </Card>

          {/* RIGHT: ASSET IDENTITY */}
          <Card className="group bg-card border-slate-200 dark:border-slate-800 shadow-sm rounded-[2rem] overflow-hidden flex flex-col h-full relative border">
            {/* DESIGNER FILLER (Background Layer) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full z-0">
              <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-500/20 dark:bg-blue-500/15 rounded-full blur-[80px] opacity-60 group-hover:opacity-100 transition-opacity duration-1000" />
              <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] dark:opacity-[0.06] [mask-image:linear-gradient(to_left,white,transparent)]">
                <svg width="100%" height="100%"><defs><pattern id="identity-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#identity-grid)" /></svg>
              </div>
              <div className="absolute right-8 top-1/2 -translate-y-1/2 flex items-center gap-12 text-blue-500/20 dark:text-blue-400/20">
                <FileText className="w-16 h-16 -rotate-12 group-hover:-translate-y-4 group-hover:rotate-0 transition-all duration-1000" />
                <Info className="w-24 h-24 rotate-12 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 delay-75" />
              </div>
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center shrink-0">
                    <Info className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-foreground tracking-tight">Asset Identity</CardTitle>
                    <CardDescription className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Step 2: Define & Describe</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <AssetMetadataForm
                  formData={formData}
                  tags={metadata.tags}
                  colors={metadata.colors}
                  platforms={metadata.platforms}
                  orientation={metadata.orientation}
                  campaign={metadata.campaign}
                  users={users}
                  onInputChange={handleInputChange}
                  onMetadataChange={handleMetadataChange}
                  showBasicInfo={true}
                  showTags={false}
                  showAdvancedMetadata={false}
                />
              </CardContent>
            </div>
          </Card>
        </div>

        {/* ROW 2: FOLDER & TAXONOMY */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LEFT: TARGET FOLDER */}
          <Card className="group bg-card dark:bg-card border-slate-200 dark:border-slate-800 shadow-sm rounded-[2rem] overflow-hidden flex flex-col h-full relative border">
            {/* DESIGNER FILLER (Background Layer) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full z-0">
              <div className="absolute -left-20 top-20 w-80 h-80 bg-indigo-500/20 dark:bg-indigo-500/15 rounded-full blur-[80px] opacity-60 group-hover:opacity-100 transition-opacity duration-1000" />
              <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] dark:opacity-[0.06] [mask-image:linear-gradient(to_bottom,white,transparent)]">
                <svg width="100%" height="100%"><defs><pattern id="folder-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#folder-grid)" /></svg>
              </div>
              <div className="absolute -right-4 top-16 flex flex-col items-center gap-12 text-indigo-500/20 dark:text-indigo-400/10">
                <FolderIcon className="w-24 h-24 rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
                <Database className="w-16 h-16 -rotate-12 group-hover:-translate-x-4 group-hover:rotate-12 transition-all duration-1000 delay-75" />
              </div>
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-100 flex items-center justify-center shrink-0">
                    <FolderIcon className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-foreground tracking-tight">Target Folder</CardTitle>
                    <CardDescription className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Storage Destination</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 flex-1 flex flex-col">
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-muted-foreground uppercase text-[10px] tracking-widest px-1">Library Path</Label>
                  <Select
                    value={currentFolderId || "none"}
                    onValueChange={(value) => {
                      setCurrentFolderId(value === "none" ? undefined : value);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a folder" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Root Directory</SelectItem>
                      {renderFolderOptions(organizedFolders)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="p-4 rounded-2xl bg-background border border-slate-200 dark:border-slate-800 flex items-start gap-3 mt-auto shadow-inner">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-foreground">Visibility: Internal Team</p>
                    <p className="text-[10px] text-muted-foreground font-medium">This asset will be shared with all members of the team.</p>
                  </div>
                </div>
              </CardContent>
            </div>
          </Card>

          {/* RIGHT: TAXONOMY */}
          <Card className="group bg-card border-slate-200 dark:border-slate-800 shadow-sm rounded-[2rem] overflow-hidden flex flex-col h-full relative border">
            {/* DESIGNER FILLER (Background Layer) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full z-0">
              <div className="absolute -right-20 -top-20 w-80 h-80 bg-purple-500/20 dark:bg-purple-500/15 rounded-full blur-[80px] opacity-60 group-hover:opacity-100 transition-opacity duration-1000" />
              <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] dark:opacity-[0.06] [mask-image:linear-gradient(to_left,white,transparent)]">
                <svg width="100%" height="100%"><defs><pattern id="taxonomy-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#taxonomy-grid)" /></svg>
              </div>
              <div className="absolute right-8 top-1/2 -translate-y-1/2 flex items-center gap-12 text-purple-500/20 dark:text-purple-400/20">
                <Tag className="w-16 h-16 -rotate-12 group-hover:-translate-y-4 group-hover:rotate-0 transition-all duration-1000" />
                <Settings2 className="w-24 h-24 rotate-12 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 delay-75" />
              </div>
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-100 flex items-center justify-center shrink-0">
                    <Settings2 className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-foreground tracking-tight">Taxonomy</CardTitle>
                    <CardDescription className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Search & Filtering</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <AssetMetadataForm
                  formData={formData}
                  tags={metadata.tags}
                  colors={metadata.colors}
                  platforms={metadata.platforms}
                  orientation={metadata.orientation}
                  campaign={metadata.campaign}
                  users={users}
                  onInputChange={handleInputChange}
                  onMetadataChange={handleMetadataChange}
                  showBasicInfo={false}
                  showTags={true}
                  showAdvancedMetadata={false}
                />
              </CardContent>
            </div>
          </Card>
        </div>

        {/* ROW 3: PRO SPECS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Card className="group lg:col-span-12 border-slate-100 shadow-sm rounded-[2rem] overflow-hidden border-t-4 border-t-primary/20 relative">
            {/* DESIGNER FILLER (Background Layer) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full z-0">
              <div className="absolute -left-20 -top-20 w-80 h-80 bg-emerald-500/20 dark:bg-emerald-500/15 rounded-full blur-[80px] opacity-60 group-hover:opacity-100 transition-opacity duration-1000" />
              <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] dark:opacity-[0.06] [mask-image:linear-gradient(to_bottom,white,transparent)]">
                <svg width="100%" height="100%"><defs><pattern id="advanced-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#advanced-grid)" /></svg>
              </div>
              <div className="absolute -right-4 top-10 flex flex-col items-center gap-12 text-emerald-500/20 dark:text-emerald-400/20">
                <Palette className="w-32 h-32 rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
                <Layers className="w-16 h-16 -rotate-12 group-hover:-translate-x-4 group-hover:rotate-12 transition-all duration-1000 delay-75" />
              </div>
            </div>

            <div className="relative z-10 flex flex-col h-full bg-card">
              <CardHeader className="pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
                      <Settings2 className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-bold text-foreground tracking-tight">Advanced Metadata</CardTitle>
                      <CardDescription className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pro-only categorization features</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary rounded-lg font-bold">PREMIUM SPECS</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-8">
                <AssetMetadataForm
                  formData={formData}
                  tags={metadata.tags}
                  colors={metadata.colors}
                  platforms={metadata.platforms}
                  orientation={metadata.orientation}
                  campaign={metadata.campaign}
                  users={users}
                  onInputChange={handleInputChange}
                  onMetadataChange={handleMetadataChange}
                  showBasicInfo={false}
                  showTags={false}
                  showAdvancedMetadata={true}
                />
              </CardContent>
            </div>
          </Card>
        </div>

        {/* BOTTOM ACTIONS BAR */}
        <div className="flex flex-col sm:flex-row items-center justify-between bg-card/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl sticky bottom-4 sm:bottom-8 z-50 gap-4">
          <div className="text-center sm:text-left">
            <p className="text-sm font-bold text-foreground">Finalize Upload</p>
            <p className="text-xs text-muted-foreground font-medium tracking-tight">Ensure all metadata is correct before publishing.</p>
          </div>
          <div className="w-full sm:w-[180px] flex justify-center">
            <div className="w-full">
              <UploadActions isPending={isSubmitting} />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}