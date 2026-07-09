import type { Asset, WorkflowStatus } from "@shared/schema";
import { AssetActions } from "./asset-actions";

type AssetSidebarProps = {
  asset: Asset;
  onWorkflowStatusUpdate: (workflowStatus: WorkflowStatus) => void;
  isUpdating: boolean;
};

export function AssetSidebar({
  asset,
  onWorkflowStatusUpdate,
  isUpdating,
}: AssetSidebarProps) {
  return (
    <div className="space-y-6">
      <AssetActions
        asset={asset}
        onWorkflowStatusUpdate={onWorkflowStatusUpdate}
        isUpdating={isUpdating}
      />
    </div>
  );
}
