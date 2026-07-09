# Assets Module

## Overview
The Assets module contains shared components for displaying, uploading, and interacting with assets. These components are used across various pages like the Dashboard, Upload Page, and Asset Detail Page.

## Components
The module consists of the following components located in `src/components/assets`:

### `AssetCard`
- **File**: `asset-card.tsx`
- **Description**: Displays a summary card for an asset.
- **Features**:
    - Asset preview (thumbnail or icon).
    - Title and description.
    - Status badge.
    - Assignee avatar.
    - Due date and comment count.
    - Tags.
- **Props**: `asset` (AssetWithRelations).

### `CommentSection`
- **File**: `comment-section.tsx`
- **Description**: A threaded comment section for a specific asset version.
- **Features**:
    - View comments and replies.
    - Post new comments.
    - Reply to existing comments.
- **Props**: `assetVersionId`.

### `FileUpload`
- **File**: `file-upload.tsx`
- **Description**: A drag-and-drop file upload zone.
- **Features**:
    - Drag and drop support.
    - File type and size validation.
    - Multiple file support.
    - Displays selected files with remove option.
- **Library**: `react-dropzone`.

### `UploadVersionDialog`
- **File**: `upload-version-dialog.tsx`
- **Description**: A dialog for uploading a new version of an asset.
- **Features**:
    - Supports File Upload or External Link.
    - Input for change description.
    - Handles form submission and mutation.

## API Integration
- **Comments**:
    - `GET /asset-versions/:id/comments`
    - `POST /asset-versions/:id/comments`
- **Version Upload**:
    - `POST /assets/:id/versions` (via `API_ASSET_VERSIONS_UPLOAD`)

## Dependencies
- **Libraries**: `react-dropzone`, `@tanstack/react-query`, `lucide-react`, `wouter`.
- **UI Components**: `Card`, `Button`, `Badge`, `Avatar`, `Dialog`, `Input`, `Textarea` (from `@/components/ui`).
