# Analytics Calculations in Digital Asset Manager

This document explains how analytics data is calculated and presented in the Digital Asset Manager application, covering both backend data retrieval and frontend display logic.

---

## 1. Backend Calculations (Data Retrieval from Database)

The backend, specifically the `DatabaseStorage` class (`server/src/core/storage/index.ts`), queries the PostgreSQL database using Drizzle ORM to gather raw analytics data.

### 1.1. Asset Statistics (`getAssetStats()`)

This method calculates various counts related to assets based on their `workflowStatus`.

*   **Total Assets:**
    *   **Logic:** Counts all entries in the `assets` table.
    *   **Formula (SQL):** `COUNT(*)` from the `assets` table.

*   **Assets by Workflow Status (Pending Review, Approved, Rejected, Draft, Completed):**
    *   **Logic:** For each specific status, it counts assets where the `workflow_status` column matches the corresponding `WorkflowStatus` enum value.
    *   **Formula (SQL Example for Pending Review):** `COUNT(CASE WHEN "workflow_status" = 'PendingReview' THEN 1 ELSE NULL END)`
    *   **Result:** An object containing counts for `totalAssets`, `pendingReviewAssets`, `approvedAssets`, `rejectedAssets`, `draftAssets`, and `completedAssets`.

### 1.2. Upload Trends (`getUploadTrends()`)

This method calculates the daily count of asset versions uploaded over the last 30 days.

*   **Daily Upload Count:**
    *   **Logic:** Extracts the date from the `created_at` timestamp in the `assetVersions` table and counts entries for each unique date. It only includes data from the last 30 days.
    *   **Formula (SQL):**
        ```sql
        SELECT
            DATE(created_at) AS date,
            COUNT(*) AS count
        FROM
            assetVersions
        WHERE
            created_at >= CURRENT_DATE - INTERVAL '30 days'
        GROUP BY
            DATE(created_at)
        ORDER BY
            DATE(created_at)
        ```
    *   **Result:** An array of objects, each with a `date` (e.g., "YYYY-MM-DD") and a `count` (number) of asset versions uploaded on that day.

---

## 2. Frontend Calculations and Display

The frontend components consume the data from the backend API endpoints (`/api/analytics/stats` and `/api/analytics/trends`) and perform additional calculations for display.

### 2.1. Analytics Stats Cards (`analytics-stats-cards.tsx`)

This component receives the `stats` object (from `getAssetStats`) and the `trends` array (from `getUploadTrends`).

*   **Assets This Week:**
    *   **Logic:** Sums the `count` values from the last 7 entries in the `trends` array.
    *   **Formula (JavaScript):** `trends.slice(-7).reduce((sum, day) => sum + day.count, 0)`

*   **Weekly Growth:**
    *   **Logic:** Calculates the percentage change between the upload count of the most recent day and the upload count from 8 days prior.
    *   **Formula (JavaScript):**
        ```javascript
        ((trends[trends.length - 1]?.count || 0) - (trends[trends.length - 8]?.count || 0)) /
        ((trends[trends.length - 8]?.count || 1) * 100)
        ```
        *Note: This calculates the percentage change between two specific daily counts, not the sum of two weeks.*

*   **Approval Rate:**
    *   **Logic:** Divides the number of approved assets by the total number of assets and converts to a percentage. Handles division by zero.
    *   **Formula (JavaScript):** `(stats.approvedAssets / (stats.totalAssets || 1)) * 100`

*   **Total Assets:**
    *   **Logic:** Directly displays the `totalAssets` value from the backend `stats` object.

*   **Pending Review Assets:**
    *   **Logic:** Directly displays the `pendingReviewAssets` value from the backend `stats` object.

*   **Hardcoded/Placeholder Values:**
    *   Metrics like "Approval Rate" change "from last month" and "Avg Review Time" are currently hardcoded in the component and are not dynamically calculated from the provided backend data.

### 2.2. Upload Trends Chart (`upload-trends-chart.tsx`)

This component receives the `trends` array (from `getUploadTrends`).

*   **Chart Data:**
    *   **Logic:** The `trends` array is directly used as the data source for the `LineChart`.
    *   **X-Axis:** Displays the `date` property from each trend object.
    *   **Y-Axis:** Displays the `count` property from each trend object.
    *   **Visualization:** A line chart plots the `count` values over time to show daily upload activity.

---

## 3. Proposed Enhancements (Implementation Plan)

To provide deeper insights and more actionable information, the following metrics and charts are proposed for implementation:

### 3.1. Dynamic "Avg Review Time" and "Approval Rate Change"

*   **Metric:** Average Review Time
    *   **Logic (Backend):** Calculate the average duration an asset spends in "Pending Review" status before transitioning to "Approved" or "Rejected". This would involve querying `assetVersions` or `assets` tables, tracking `created_at` and `updated_at` timestamps, and `workflowStatus` changes.
    *   **Formula (Conceptual):** `AVG(time_in_pending_review)`
    *   **Benefit:** Provides a real-time, accurate performance indicator for the review process.

*   **Metric:** Approval Rate Change (Month-over-Month)
    *   **Logic (Backend):** Calculate the approval rate for the current month and the previous month. Then, determine the percentage change between these two rates.
    *   **Formula (Conceptual):** `((CurrentMonthApprovalRate - PreviousMonthApprovalRate) / PreviousMonthApprovalRate) * 100`
    *   **Benefit:** Shows trends in approval efficiency over time.

### 3.2. Status Distribution Chart (Frontend - `status-distribution-chart.tsx`)

*   **Metric:** Asset Distribution by Workflow Status
    *   **Logic (Backend):** The `getAssetStats()` already provides the necessary counts for each status.
    *   **Logic (Frontend):** Utilize the `pendingReviewAssets`, `approvedAssets`, `rejectedAssets`, `draftAssets`, and `completedAssets` from the `stats` object to populate a pie chart or bar chart.
    *   **Benefit:** Offers a quick visual understanding of the overall health and bottlenecks in the asset pipeline.

### 3.3. Asset Type Distribution

*   **Metric:** Count of Assets by Type
    *   **Logic (Backend):** Add a new query to count assets based on their `type` (e.g., 'image', 'video', 'document'). This would likely involve querying the `assetVersions` table.
    *   **Formula (Conceptual SQL):** `SELECT type, COUNT(*) FROM assetVersions GROUP BY type`
    *   **Logic (Frontend):** Display this data as a pie chart or bar chart.
    *   **Benefit:** Helps understand the composition of the asset library and identify trends in content types being managed.

### 3.4. User/Team Performance Metrics

*   **Metric:** Top Uploaders
    *   **Logic (Backend):** Count assets uploaded per user (`uploaderId` in `assetVersions`).
    *   **Formula (Conceptual SQL):** `SELECT uploaderId, COUNT(*) FROM assetVersions GROUP BY uploaderId ORDER BY COUNT(*) DESC`
    *   **Logic (Frontend):** Display in a table (`team-performance-table.tsx`) or a bar chart.
    *   **Benefit:** Identifies high-contributing users.

*   **Metric:** Top Reviewers (if applicable)
    *   **Logic (Backend):** If reviewer information is tracked (e.g., `assigneeId` or a separate review log), count assets approved/rejected per reviewer.
    *   **Formula (Conceptual SQL):** `SELECT reviewerId, COUNT(CASE WHEN workflowStatus = 'Approved' THEN 1 ELSE NULL END) AS approved_count FROM assets GROUP BY reviewerId`
    *   **Logic (Frontend):** Display in a table (`team-performance-table.tsx`) or a bar chart.
    *   **Benefit:** Highlights active reviewers and their impact.

### 3.5. Asset Versioning Activity

*   **Metric:** Average Number of Versions per Asset
    *   **Logic (Backend):** Calculate the average count of `assetVersions` for each `assetId`.
    *   **Formula (Conceptual SQL):** `SELECT AVG(version_count) FROM (SELECT assetId, COUNT(*) AS version_count FROM assetVersions GROUP BY assetId) AS subquery`
    *   **Logic (Frontend):** Display as a simple statistic.
    *   **Benefit:** Helps understand the iteration process and complexity of asset development.

### 3.6. Comment Activity

*   **Metric:** Total Comments / Average Comments per Asset/Version
    *   **Logic (Backend):** Count total comments or average comments by joining `comments` with `assetVersions` or `assets`.
    *   **Formula (Conceptual SQL):** `SELECT COUNT(*) FROM comments` or `SELECT AVG(comment_count) FROM (SELECT assetVersionId, COUNT(*) AS comment_count FROM comments GROUP BY assetVersionId) AS subquery`
    *   **Logic (Frontend):** Display as a simple statistic or a bar chart of top commenters.
    *   **Benefit:** Indicates collaboration levels and engagement on assets.