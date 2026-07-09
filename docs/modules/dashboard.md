# Dashboard Module

## Overview
The Dashboard module serves as the main landing page for authenticated users. It provides a high-level view of the asset workflow, including key statistics, and allows users to browse, search, and filter assets.

## Page
- **Path**: `src/pages/dashboard.tsx`
- **Component**: `Dashboard`
- **Route**: `/` (Home)

## Components
The module consists of the following components located in `src/components/dashboard`:

### `DashboardHeader`
- **File**: `dashboard-header.tsx`
- **Description**: Displays the dashboard title and a primary action button to "Add Asset" (links to `/upload`).

### `DashboardStats`
- **File**: `dashboard-stats.tsx`
- **Description**: Displays a row of summary cards with key metrics:
    - Total Assets
    - Pending Review
    - Approved
    - In Progress
- **Data Source**: Fetches data via `api.getStats` (`API_ANALYTICS_STATS`).

### `AssetFilters`
- **File**: `asset-filters.tsx`
- **Description**: Provides controls for filtering the asset list.
- **Controls**:
    - Search Input (by text).
    - Status Dropdown (All, Pending, In Progress, Approved, Rejected).
    - Type Dropdown (All, Files, Links).

### `AssetGrid`
- **File**: `asset-grid.tsx`
- **Description**: Renders the list of assets as a responsive grid of `AssetCard` components.
- **Features**:
    - Loading skeletons.
    - Empty state with "Add Asset" prompt.
    - Responsive layout (1 col mobile, 2 col tablet, 3 col desktop).

## API Integration
- **Fetch Assets**: `api.getAssets` (GET `/api/assets`) with query parameters for `status`, `type`, and `search`.
- **Fetch Stats**: `api.getStats` (GET `/api/analytics/stats`).

## Dependencies
- **Libraries**: `@tanstack/react-query`, `wouter`, `lucide-react`.
- **UI Components**: `Card`, `Button`, `Input`, `Select` (from `@/components/ui`).
