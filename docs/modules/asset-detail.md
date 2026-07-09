# Asset Detail Module

## Overview
The Asset Detail module provides a comprehensive view of a single asset. It allows users to view different versions of the asset, check metadata, update the asset's status and state (e.g., Approve, Reject), and manage version history.

## Page
- **Path**: `src/pages/asset-detail.tsx`
- **Component**: `AssetDetail`
- **Route**: `/assets/:id`

## Components
The module consists of the following components located in `src/components/asset-detail`:

### `AssetHeader`
- **File**: `asset-header.tsx`
- **Description**: Displays the asset title, status/state badges, and action buttons (Share, Download/Open Link).
- **Props**: `asset`, `version`.

### `AssetViewer`
- **File**: `asset-viewer.tsx`
- **Description**: Renders a preview of the asset based on its type:
    - **Image**: Displays the image.
    - **Video**: Displays a video player.
    - **Link**: Displays an external link card.
    - **File**: Displays a file info card with a download button.

### `AssetInfo`
- **File**: `asset-info.tsx`
- **Description**: Shows detailed metadata about the selected version, including file type, size, name, description, and tags.

### `AssetSidebar`
- **File**: `asset-sidebar.tsx`
- **Description**: A container for the sidebar actions, primarily wrapping `AssetActions`.

### `AssetActions`
- **File**: `asset-actions.tsx`
- **Description**: Provides buttons for changing the asset's state (Approve/Reject) and status (Mark In Progress, Submit for Review).
- **Access Control**: Only admins/owners can approve/reject.

### `VersionHistory`
- **File**: `version-history.tsx`
- **Description**: Lists all versions of the asset. Allows users to switch between versions and upload a new version (if authorized).

## API Integration
- **Fetch Asset**: Uses `useQuery` with `api.getAsset` (implied `apiRequest` to `/assets/:id`).
- **Update Asset**: Uses `useMutation` to `PATCH /assets/:id` for updating status or state.
- **Fetch Users**: Fetches users for the upload dialog context.

## Dependencies
- **Libraries**: `@tanstack/react-query`, `wouter`, `lucide-react`.
- **UI Components**: `Card`, `Button`, `Badge`, `Avatar`, `Progress` (from `@/components/ui`).
- **Shared Schema**: Uses `Asset`, `AssetVersion`, `User` types.
