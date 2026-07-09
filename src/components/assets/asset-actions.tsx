import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  MoreVertical,
  Share,
  Download,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { Asset, AssetVersion } from "@shared/schema";
import { ShareDialog } from "@/components/share/share-dialog";
import { getCompleteURL } from "@/lib/utils";

interface AssetActionsProps {
  asset: Asset;
  version?: AssetVersion;
  onDelete?: (assetId: string) => void;
  canDelete?: boolean;
  align?: "start" | "end";
}

export function AssetActions({
  asset,
  version,
  onDelete,
  canDelete,
  align = "end",
}: AssetActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align}>
        {version && (
          <ShareDialog
            assetVersionId={version.id}
            trigger={
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <Share className="mr-2 h-4 w-4" />
                <span>Share Publicly</span>
              </DropdownMenuItem>
            }
          />
        )}
        {version?.url && (
          <DropdownMenuItem asChild>
            <a
              href={getCompleteURL(version.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center"
            >
              {asset.type === "link" ? (
                <ExternalLink className="mr-2 h-4 w-4" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              <span>{asset.type === "link" ? "Open Link" : "Download"}</span>
            </a>
          </DropdownMenuItem>
        )}
        {canDelete && onDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={(e) => {
                e.preventDefault();
                onDelete(asset.id);
              }}
              className="text-red-500 focus:text-red-500 focus:bg-red-50"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              <span>Delete</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
