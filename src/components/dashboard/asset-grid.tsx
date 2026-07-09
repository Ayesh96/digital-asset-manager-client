import { Link } from "wouter";
import { AssetCard } from "@/components/assets/asset-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Plus } from "lucide-react";
import type { AssetWithRelations } from "@shared/schema";

type AssetGridProps = {
  assets: AssetWithRelations[];
  isLoading: boolean;
  hasFilters: boolean;
  onDeleteAsset: (assetId: string) => void;
  canDeleteAsset: (asset: AssetWithRelations) => boolean;
};

export function AssetGrid({ assets, isLoading, hasFilters, onDeleteAsset, canDeleteAsset }: AssetGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <div className="h-48 bg-gray-200 rounded-t-lg"></div>
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (assets.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No assets found
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {hasFilters
              ? "Try adjusting your search or filters."
              : "Get started by uploading your first asset."}
          </p>
          <Link href="/upload">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Asset
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-6 mb-8">
      {assets.map((asset) => (
        <AssetCard
          key={asset.id}
          asset={asset}
          onDelete={onDeleteAsset}
          canDelete={canDeleteAsset(asset)}
        />
      ))}
    </div>
  );
}
