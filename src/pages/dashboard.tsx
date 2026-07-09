import { PageHeader } from "@/components/common/page-header";
import { ActiveFilters } from "@/components/dashboard/active-filters";
import { AdvancedSearch } from "@/components/dashboard/advanced-search";
import { AssetGrid } from "@/components/dashboard/asset-grid";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { SubscriptionLimitBanner } from "@/components/dashboard/subscription-limit-banner";
import FolderCard from "@/components/folder-card";
import { Layout } from "@/components/layout/layout";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { API_ASSETS, API_FOLDERS } from "@/globals/constants/endpoints";
import { useAuth } from "@/hooks/use-auth";
import { useCurrentFolder } from "@/hooks/use-current-folder";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import type { AssetWithRelations, Folder } from "@shared/schema";
import { useMutation, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Plus, FolderPlus, FilePlus, Home as HomeIcon, Loader2 } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAnalytics } from "@/hooks/use-analytics";

export default function Dashboard() {
  const [location, setLocation] = useLocation();
  const { currentFolderId, setCurrentFolderId } = useCurrentFolder();
  const { user } = useAuth();
  const { toast } = useToast();
  const { trackFolderCreate, trackSearch } = useAnalytics();

  useEffect(() => {
    const getFolderIdFromPath = (path: string) => {
      const parts = path.split('/');
      const folderIndex = parts.indexOf('folder');
      if (folderIndex > -1 && parts.length > folderIndex + 1) {
        return parts[folderIndex + 1];
      }
      return undefined;
    };
    const newFolderId = getFolderIdFromPath(location);
    setCurrentFolderId(newFolderId);
  }, [location, setCurrentFolderId]);

  const [filters, setFilters] = useState({
    search: "",
    workflowStatus: "",
    type: "",
    tags: "",
    colors: "",
    platforms: "",
    orientation: "",
    campaign: "",
  });

  const limit = 20;
  const sentinelRef = useRef<HTMLDivElement>(null);

  const {
    data: assetsData,
    isLoading: isLoadingAssets,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<{ data: AssetWithRelations[]; total: number; page: number; limit: number; hasMore: boolean }>({
    queryKey: [API_ASSETS, filters, currentFolderId],
    queryFn: ({ pageParam }) => api.getAssets({ ...filters, page: pageParam, limit }, currentFolderId === undefined ? null : currentFolderId),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.hasMore ? lastPage.page + 1 : undefined,
    staleTime: 0,
  });

  const assets = assetsData?.pages.flatMap((p) => p.data) ?? [];

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) fetchNextPage(); },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const { data: folders = [], isLoading: isLoadingFolders } = useQuery<Folder[]>({
    queryKey: [API_FOLDERS, currentFolderId],
    queryFn: () => api.getFolders(currentFolderId === undefined ? null : currentFolderId),
    enabled: !!(api.getFolders),
  });

  const [newFolderName, setNewFolderName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [deletingFolderId, setDeletingFolderId] = useState<string | null>(null);
  const [deletingAssetId, setDeletingAssetId] = useState<string | null>(null);
  const [isDeleteAssetDialogOpen, setIsDeleteAssetDialogOpen] = useState(false);

  const createFolderMutation = useMutation({
    mutationFn: (name: string) => api.createFolder(name, currentFolderId === undefined ? null : currentFolderId),
    onSuccess: (_, name) => {
      queryClient.invalidateQueries({ queryKey: [API_FOLDERS] });
      trackFolderCreate(name);
      setNewFolderName("");
      setIsCreatingFolder(false);
    },
  });

  const updateFolderMutation = useMutation({
    mutationFn: (data: { id: string; name?: string; parentId?: string | null }) => api.updateFolder(data.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_FOLDERS] });
      setEditingFolder(null);
      setShowEditDialog(false);
    },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: (id: string) => api.deleteFolder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_FOLDERS] });
      setDeletingFolderId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error deleting folder",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteAssetMutation = useMutation({
    mutationFn: (id: string) => api.deleteAsset(id),
    onSuccess: () => {
      toast({
        title: "Asset Deleted",
        description: "The asset has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: [API_ASSETS] });
      setIsDeleteAssetDialogOpen(false);
      setDeletingAssetId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error deleting asset",
        description: error.message,
        variant: "destructive",
      });
      setIsDeleteAssetDialogOpen(false);
    },
  });

  const handleFilterChange = (filterName: string, value: any) => {
    setFilters((prev) => {
      const newFilters = { ...prev, [filterName]: value };
      const activeFilterCount = Object.values(newFilters).filter(v => Array.isArray(v) ? v.length > 0 : !!v).length;
      trackSearch(newFilters.search, activeFilterCount);
      return newFilters;
    });
  };

  const handleViewFolder = (folderId: string) => {
    setCurrentFolderId(folderId);
    setLocation(`/folder/${folderId}`);
  };

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      setIsCreatingFolder(true);
      createFolderMutation.mutate(newFolderName.trim());
    }
  };

  const handleRenameFolder = (folder: Folder) => {
    setEditingFolder(folder);
    setNewFolderName(folder.name);
    setShowEditDialog(true);
  };

  const handleConfirmRename = () => {
    if (editingFolder && newFolderName.trim()) {
      updateFolderMutation.mutate({ id: editingFolder.id, name: newFolderName.trim() });
    }
  };

  const handleConfirmDeleteFolder = () => {
    if (deletingFolderId) {
      deleteFolderMutation.mutate(deletingFolderId);
    }
  };

  const handleDeleteAsset = (assetId: string) => {
    setDeletingAssetId(assetId);
    setIsDeleteAssetDialogOpen(true);
  };

  const handleConfirmDeleteAsset = () => {
    if (deletingAssetId) {
      deleteAssetMutation.mutate(deletingAssetId);
    }
  };

  const { data: ancestry = [] } = useQuery<Folder[]>({
    queryKey: ['folderAncestry', currentFolderId],
    queryFn: () => api.getFolderAncestry(currentFolderId!),
    enabled: !!currentFolderId,
  });

  const breadcrumbs: { id: string | undefined; name: string }[] = ancestry.map(f => ({ id: f.id, name: f.name }));
  breadcrumbs.unshift({ id: undefined, name: "Home" });

  const hasFilters = Object.values(filters).some(value => {
    if (Array.isArray(value)) return value.length > 0;
    return !!value;
  });

  const canDeleteAsset = (asset: AssetWithRelations) => {
    if (!user) return false;
    return user.role === 'owner' || user.role === 'admin' || user.id === asset.uploaderId;
  };

  const canEdit = user?.role === 'owner' || user?.role === 'admin';

  return (
    <Layout maxWidth="full">
      <SubscriptionLimitBanner />
      <PageHeader
        title={currentFolderId ? (ancestry[ancestry.length - 1]?.name || "Folder") : "Asset Library"}
        description={currentFolderId ? "Manage assets and folders in this workspace." : "Organize, review, and share your brand assets."}
        breadcrumbs={currentFolderId && (
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={crumb.id || 'home'}>
                  <BreadcrumbItem>
                    {index === breadcrumbs.length - 1 ? (
                      <BreadcrumbPage className="font-bold flex items-center gap-1.5">
                        {index === 0 && <HomeIcon className="w-3.5 h-3.5" />}
                        {crumb.name}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink 
                        asChild 
                        className="cursor-pointer flex items-center gap-1.5"
                        onClick={() => {
                          if (crumb.id === undefined) {
                            setLocation('/');
                            setCurrentFolderId(undefined);
                          } else {
                            handleViewFolder(crumb.id);
                          }
                        }}
                      >
                        <span>
                          {index === 0 && <HomeIcon className="w-3.5 h-3.5" />}
                          {crumb.name}
                        </span>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        )}
        actions={
          <div className="flex items-center gap-2 sm:gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon" className="h-10 w-10 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground transition-transform hover:scale-105 active:scale-95">
                  <Plus className="h-6 w-6" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-2xl shadow-xl p-2 animate-in fade-in zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-95">
                <DropdownMenuItem onClick={() => setIsCreatingFolder(true)} className="rounded-xl py-3 px-3 cursor-pointer gap-2 font-medium">
                  <FolderPlus className="h-4 w-4 text-primary" />
                  <span>Create Folder</span>
                </DropdownMenuItem>
                <Link href={currentFolderId ? `/upload?folderId=${currentFolderId}` : "/upload"}>
                  <DropdownMenuItem className="rounded-xl py-3 px-3 cursor-pointer gap-2 font-medium w-full">
                    <FilePlus className="h-4 w-4 text-primary" />
                    <span>Add Asset</span>
                  </DropdownMenuItem>
                </Link>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        }
      />
      <DashboardStats />
      <AdvancedSearch
        filters={filters}
        onFilterChange={handleFilterChange}
      />
      <ActiveFilters
        filters={filters}
        onFilterChange={handleFilterChange}
      />


      {/* Create Folder Button */}
      <AlertDialog open={isCreatingFolder} onOpenChange={setIsCreatingFolder}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Create New Folder</AlertDialogTitle>
            <AlertDialogDescription>
              Enter the name for your new folder.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Folder Name"
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleCreateFolder}>Create</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Rename Folder Dialog */}
      <AlertDialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rename Folder</AlertDialogTitle>
            <AlertDialogDescription>
              Enter the new name for the folder "{editingFolder?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="New Folder Name"
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {
              setShowEditDialog(false);
              setEditingFolder(null);
              setNewFolderName("");
            }}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmRename}>Rename</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Folder Confirmation Dialog */}
      <AlertDialog open={deletingFolderId !== null} onOpenChange={(open) => {
        if (!open) setDeletingFolderId(null);
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the folder and all its contents.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDeleteFolder}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Asset Confirmation Dialog */}
      <AlertDialog open={isDeleteAssetDialogOpen} onOpenChange={setIsDeleteAssetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Asset Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this asset? This action cannot be undone. All versions and comments associated with this asset will also be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeleteAsset}
              disabled={deleteAssetMutation.isPending}
              variant="destructive"
              className=""
            >
              {deleteAssetMutation.isPending ? "Deleting..." : "Delete Asset"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Folder List */}
      {isLoadingFolders ? (
        <div>Loading folders...</div>
      ) : folders.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-6 mb-8">
          {folders.map((folder) => (
            <FolderCard
              key={folder.id}
              folder={folder}
              onView={handleViewFolder}
              onRename={handleRenameFolder}
              onDelete={(id) => setDeletingFolderId(id)}
              canRename={canEdit}
              canDelete={canEdit}
            />
          ))}
        </div>
      )}

      {/* Breadcrumbs moved to PageHeader */}
      
      <AssetGrid
        assets={assets}
        isLoading={isLoadingAssets}
        hasFilters={hasFilters}
        onDeleteAsset={handleDeleteAsset}
        canDeleteAsset={canDeleteAsset}
      />

      <div ref={sentinelRef} className="h-8" />
      {isFetchingNextPage && (
        <div className="flex justify-center py-4">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      )}
    </Layout>
  );
}
