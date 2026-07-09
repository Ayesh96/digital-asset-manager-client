# Upload Module

## Overview
The Upload module provides the interface for creating new assets. Users can upload files directly or provide links to external resources. It collects necessary metadata such as title, description, tags, and due date.

## Page
- **Path**: `src/pages/upload.tsx`
- **Component**: `UploadPage`
- **Route**: `/upload`

## Components
The module consists of the following components located in `src/components/upload`:

### `UploadForm` (Main Component)
- **File**: `upload-form.tsx`
- **Description**: The main form component that manages the upload state (type, files, metadata) and handles submission.
- **Features**:
    - Switches between File and Link upload modes.
    - Validates required fields (Title).
    - Submits data to the server via `uploadMutation`.

### `UploadTypeSelector`
- **File**: `upload-type-selector.tsx`
- **Description**: A radio group allowing the user to choose between "File Upload" and "External Link".

### `LinkUpload`
- **File**: `link-upload.tsx`
- **Description**: An input field for entering an external URL when "External Link" is selected.

### `AssetMetadataForm`
- **File**: `asset-metadata-form.tsx`
- **Description**: Contains fields for asset metadata:
    - **Title**: Required text input.
    - **Description**: Textarea.
    - **Tags**: `TagInput` component.
    - **Due Date**: Date picker (`Calendar` in `Popover`).
    - **Initial Status**: Dropdown (Pending, In Progress, Approved).

### `UploadActions`
- **File**: `upload-actions.tsx`
- **Description**: Renders the form actions: "Cancel" (redirects to dashboard) and "Add Asset" (submit button with loading state).

## API Integration
- **Create Asset**: `uploadMutation` (POST `/api/assets` via `API_ASSET_UPLOAD`).
    - Sends `FormData` containing file/url and metadata.
- **Fetch Users**: `api.getUsers` (GET `/api/users`).

## Dependencies
- **Libraries**: `@tanstack/react-query`, `wouter`, `lucide-react`, `date-fns`.
- **UI Components**: `Button`, `Input`, `Textarea`, `Select`, `RadioGroup`, `Calendar`, `Popover` (from `@/components/ui`).
- **Shared Components**: `FileUpload` (from `../assets/file-upload`).
