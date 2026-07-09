# Analytics Module

## Overview
The Analytics module provides a dashboard for tracking asset workflow performance, team productivity, and upload trends. It visualizes data using charts and tables.

## Page
- **Path**: `src/pages/analytics.tsx`
- **Component**: `Analytics`
- **Route**: `/analytics` (implied)

## Components
The module consists of the following components located in `src/components/analytics`:

### `AnalyticsHeader`
- **File**: `analytics-header.tsx`
- **Description**: Displays the title and subtitle of the analytics dashboard.

### `AnalyticsStatsCards`
- **File**: `analytics-stats-cards.tsx`
- **Description**: Displays key metrics in a grid of cards:
    - Assets This Week (with weekly growth)
    - Approval Rate (with monthly change)
    - Average Review Time
    - Total Assets (with pending count)
- **Props**:
    - `stats`: Object containing stats data.
    - `trends`: Array of trend data.

### `StatusDistributionChart`
- **File**: `status-distribution-chart.tsx`
- **Description**: A pie chart showing the distribution of assets by status (Approved, Pending, In Progress, Rejected).
- **Library**: `recharts`

### `UploadTrendsChart`
- **File**: `upload-trends-chart.tsx`
- **Description**: A line chart showing daily upload activity over the last 30 days.
- **Library**: `recharts`

### `TeamPerformanceTable`
- **File**: `team-performance-table.tsx`
- **Description**: A table listing team members and their performance metrics (Uploads, Approval Rate, Avg Review Time, Status).

## API Integration
The module fetches data using React Query:
- `api.getStats`: Fetches general statistics.
- `api.getTrends`: Fetches upload trend data.
- **Endpoints**: `API_ANALYTICS_STATS`, `API_ANALYTICS_TRENDS`.

## Dependencies
- **Libraries**: `recharts`, `lucide-react`, `@tanstack/react-query`.
- **UI Components**: `Card`, `Avatar`, `Badge`, `Progress` (from `@/components/ui`).
