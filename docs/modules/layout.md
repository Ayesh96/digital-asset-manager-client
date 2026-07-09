# Layout Module

## Overview
The Layout module provides the structural framework for the application, ensuring a consistent look and feel across all pages. It primarily handles the top navigation bar and the main content wrapper.

## Components
The module consists of the following components located in `src/components/layout`:

### `Layout`
- **File**: `layout.tsx`
- **Description**: A wrapper component that renders the `Navigation` bar and a `main` content area. It applies a consistent background color and minimum height.
- **Usage**: Wraps page content in most route components.

### `Navigation`
- **File**: `navigation.tsx`
- **Description**: The top navigation bar.
- **Features**:
    - **Logo**: Links to the Dashboard.
    - **Nav Links**: Dynamic links based on user role:
        - **Dashboard**: All roles.
        - **Upload**: All roles.
        - **Analytics**: Owner only.
        - **Team**: Owner and Admin only.
    - **User Menu**: Displays user avatar and name. Dropdown provides access to Profile and Sign Out.
- **State**: Highlights the active link based on the current route.

## Dependencies
- **Libraries**: `wouter` (for `Link` and `useLocation`), `lucide-react`.
- **UI Components**: `Button`, `Avatar`, `DropdownMenu` (from `@/components/ui`).
- **Auth**: Uses `useAuth` for user data and logout functionality.
